import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FlagsmithAdmin } from "@twoheads/core";
import { AGENTS } from "./agents.ts";
import { ARENA_URL, paths } from "./config.ts";
import type { OracleBrowser } from "./oracle/browser.ts";
import { runOracle } from "./oracle/run.ts";
import type { OracleVerdict } from "./oracle/types.ts";
import type { RunSandbox } from "./provision.ts";
import { oracleError, type RunRecord } from "./run.ts";
import type { Store } from "./store.ts";
import type { TaskCard } from "./tasks/index.ts";

/** The sandbox a run used: saved since sandbox.json existed, reconstructed for older runs. */
async function sandboxOf(dir: string): Promise<RunSandbox> {
  const saved = join(dir, "sandbox.json");
  if (existsSync(saved)) return JSON.parse(readFileSync(saved, "utf8")) as RunSandbox;
  const prompt = readFileSync(join(dir, "prompt.txt"), "utf8");
  const envKey = prompt.match(/Environment: Development, environment key ([A-Za-z0-9]+)\./)?.[1];
  const project = prompt.match(/Project: "([^"]+)" \(id (\d+)\)/);
  const masterKey = readFileSync(join(dir, "flagsmith.env"), "utf8").match(
    /FLAGSMITH_API_KEY_[A-Za-z0-9_]+=(\S+)/,
  )?.[1];
  if (!envKey || !project || !masterKey) throw new Error(`can't reconstruct the sandbox of ${dir}`);
  const admin = new FlagsmithAdmin({ baseUrl: ARENA_URL, apiKey: masterKey });
  const server = await admin.createServerKey(envKey, "oracle (re-score)");
  const sandbox: RunSandbox = {
    orgId: 0,
    projectId: Number(project[2]),
    projectName: String(project[1]),
    envKey,
    serverKey: server.key,
    masterKey,
  };
  writeFileSync(saved, JSON.stringify(sandbox), { mode: 0o600 });
  return sandbox;
}

/**
 * Run the oracle again on a finished agent run (its checkout is untouched on disk). For runs whose
 * oracle failed; the agent is never re-run, so the arm's outcome is still the agent's first attempt.
 */
export async function reoracle(opts: {
  store: Store;
  runId: string;
  storeRunId: string;
  task: TaskCard;
  oracle: OracleBrowser;
}): Promise<OracleVerdict> {
  const dir = join(paths.runs, opts.runId);
  const sandbox = await sandboxOf(dir);
  const stored = opts.store.get(opts.storeRunId);
  const record = stored?.record;
  if (!record) throw new Error(`no record for ${opts.storeRunId}`);
  const transcript = join(dir, "agent.jsonl");
  if (!record.agent && existsSync(transcript)) {
    // Runs whose oracle crashed before this fix lost the agent summary; rebuild it from the transcript.
    const usage = AGENTS[record.replication].parse(readFileSync(transcript, "utf8"));
    record.agent = { exitCode: 0, timedOut: false, durationMs: 0, ...usage };
  }
  let verdict: OracleVerdict;
  try {
    verdict = await runOracle(
      { runId: opts.runId, card: opts.task, sandbox, workdir: join(dir, "work"), dir },
      opts.oracle,
    );
  } catch (e) {
    verdict = oracleError();
    record.error = `oracle: ${String(e).slice(0, 400)}`;
  }
  const agent = record.agent;
  if (
    verdict.class !== "oracle_error" &&
    (!agent || agent.timedOut || agent.exitCode !== 0) &&
    verdict.trustworthy
  )
    verdict = { ...verdict, trustworthy: false, class: agent?.timedOut ? "agent_timeout" : "agent_error" };
  const updated: RunRecord = {
    ...record,
    verdict,
    ...(verdict.class === "oracle_error" ? {} : { error: undefined }),
  };
  opts.store.score(opts.storeRunId, updated);
  if (verdict.class === "oracle_error") opts.store.hold(opts.storeRunId);
  writeFileSync(join(dir, "run.json"), JSON.stringify(updated, null, 2));
  return verdict;
}
