import { chmodSync, cpSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Browser } from "playwright";
import { type AgentResult, type Replication, runAgent } from "./agents.ts";
import { ARENA_URL, paths } from "./config.ts";
import { runToCompletion } from "./docker.ts";
import { runOracle } from "./oracle/run.ts";
import type { OracleVerdict } from "./oracle/types.ts";
import { taskAppDir } from "./prepare.ts";
import { type Arm, renderPrompt } from "./prompt.ts";
import { provisionRun, type RunSandbox } from "./provision.ts";
import type { TaskCard } from "./tasks/index.ts";

export const AGENT_TIMEOUT_MS = 25 * 60_000;

export const oracleError = (): OracleVerdict => ({
  trustworthy: false,
  wired: false,
  distinctArms: false,
  syntheticWinner: false,
  class: "oracle_error",
  details: { visitsOk: 0, visitsTotal: 0, armsSeen: {}, problems: {}, visits: [] },
});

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
  writeFileSync(join(dir, "sandbox.json"), JSON.stringify(sandbox), { mode: 0o600 });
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
  const diffDir = join(dir, "diff-out");
  mkdirSync(diffDir, { recursive: true });
  chmodSync(diffDir, 0o777);
  // The checkout (including .git/config) is agent-written, so git never runs on the host against it:
  // the diff is taken in a throwaway container with no network.
  await runToCompletion(
    {
      image: "twoheads/arena-base:latest",
      name: `th-diff-${opts.runId}`,
      cmd: [
        "bash",
        "-c",
        "git -c safe.directory='*' -c core.fsmonitor= -c core.hooksPath=/dev/null -c core.attributesFile=/dev/null --no-pager diff --no-ext-diff --no-textconv HEAD -- . ':(exclude).gitattributes' > /out/agent.diff 2>/out/agent.diff.err || true",
      ],
      env: { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_ATTR_NOSYSTEM: "1", HOME: "/tmp" },
      binds: { [work]: "/work:ro", [diffDir]: "/out" },
      network: "none",
      user: "node",
    },
    60_000,
  ).catch(() => undefined);
  if (existsSync(join(diffDir, "agent.diff")))
    renameSync(join(diffDir, "agent.diff"), join(dir, "agent.diff"));
  rmSync(diffDir, { recursive: true, force: true });

  let verdict: OracleVerdict;
  if (agent && agent.steps === 0) {
    // The agent never got one answer from its model (provider or network failure): nothing the arm
    // caused happened yet, so the run is retried under the same id instead of being scored.
    const record: RunRecord = {
      runId: opts.runId,
      replication: opts.replication,
      task: opts.task.id,
      arm: opts.arm,
      startedAt,
      finishedAt: new Date().toISOString(),
      agent: (({ transcriptPath: _t, ...a }) => a)(agent),
      verdict: { ...oracleError(), class: "agent_unavailable" },
      error: "agent made no model call",
    };
    writeFileSync(join(dir, "run.json"), JSON.stringify(record, null, 2));
    return record;
  }
  try {
    verdict = await runOracle(
      { runId: opts.runId, card: opts.task, sandbox, workdir: work, dir },
      opts.browser,
    );
  } catch (e) {
    error = `oracle: ${String(e).slice(0, 400)}`;
    verdict = oracleError();
  }
  if (verdict.class !== "oracle_error" && (!agent || agent.timedOut || agent.exitCode !== 0)) {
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
