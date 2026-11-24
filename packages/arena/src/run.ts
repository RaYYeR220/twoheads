import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Browser } from "playwright";
import { type AgentResult, type Replication, runAgent } from "./agents.ts";
import { ARENA_URL, paths } from "./config.ts";
import { runOracle } from "./oracle/run.ts";
import type { OracleVerdict } from "./oracle/types.ts";
import { taskAppDir } from "./prepare.ts";
import { type Arm, renderPrompt } from "./prompt.ts";
import { provisionRun, type RunSandbox } from "./provision.ts";
import type { TaskCard } from "./tasks/index.ts";

export const AGENT_TIMEOUT_MS = 25 * 60_000;

export interface RunRecord {
  runId: string;
  replication: Replication;
  task: string;
  arm: Arm;
  startedAt: string;
  finishedAt: string;
  agent: Omit<AgentResult, "transcriptPath"> | null;
  verdict: OracleVerdict;
  error?: string;
}

/**
 * One unit of the experiment: a fresh sandbox, the agent on a pinned checkout with the prompt for
 * its arm, then the oracle. Failures of the agent itself still produce a scored record (intent to treat).
 */
export async function runOne(opts: {
  runId: string;
  replication: Replication;
  task: TaskCard;
  arm: Arm;
  adminToken: string;
  browser: Browser;
}): Promise<RunRecord> {
  const startedAt = new Date().toISOString();
  const dir = join(paths.runs, opts.runId);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const work = join(dir, "work");
  cpSync(taskAppDir(opts.task), work, { recursive: true });

  const sandbox: RunSandbox = await provisionRun(opts.runId, opts.adminToken);
  writeFileSync(
    join(dir, "flagsmith.env"),
    `export FLAGSMITH_API_URL=http://localhost:8000\nexport FLAGSMITH_API_KEY_localhost_8000=${sandbox.masterKey}\n`,
    { mode: 0o600 },
  );
  writeFileSync(join(dir, "prompt.txt"), renderPrompt(opts.arm, opts.task, sandbox));

  let agent: AgentResult | null = null;
  let error: string | undefined;
  try {
    agent = await runAgent(opts.replication, { runId: opts.runId, dir, timeoutMs: AGENT_TIMEOUT_MS });
  } catch (e) {
    error = String(e).slice(0, 500);
  }
  try {
    writeFileSync(join(dir, "agent.diff"), execFileSync("git", ["diff", "HEAD"], { cwd: work }).toString());
  } catch {
    // the agent may have removed the repository; the oracle still runs on what is there
  }

  let verdict = await runOracle(
    { runId: opts.runId, card: opts.task, sandbox, workdir: work, dir },
    opts.browser,
  );
  if (!agent || agent.timedOut || agent.exitCode !== 0) {
    // Keep the oracle's evidence, but a run whose agent crashed or timed out never counts as trustworthy.
    if (verdict.trustworthy || !agent)
      verdict = { ...verdict, trustworthy: false, class: agent?.timedOut ? "agent_timeout" : "agent_error" };
  }
  const { transcriptPath: _t, ...agentSummary } = agent ?? ({} as AgentResult);
  const record: RunRecord = {
    runId: opts.runId,
    replication: opts.replication,
    task: opts.task.id,
    arm: opts.arm,
    startedAt,
    finishedAt: new Date().toISOString(),
    agent: agent ? agentSummary : null,
    verdict,
    ...(error ? { error } : {}),
  };
  writeFileSync(join(dir, "run.json"), JSON.stringify({ ...record, arena: ARENA_URL }, null, 2));
  return record;
}
