import type { Replication } from "./agents.ts";
import type { OracleVerdict } from "./oracle/types.ts";
import type { Arm } from "./prompt.ts";
import type { Referee } from "./referee.ts";
import type { RunRecord } from "./run.ts";
import type { RunMode, Store, StoredRun } from "./store.ts";
import type { TaskCard } from "./tasks/index.ts";

export interface ExecuteInput {
  runId: string;
  replication: Replication;
  task: TaskCard;
  /** The arm whose prompt the agent gets. In an A/A run this is always "official". */
  promptArm: Arm;
}

export interface OrchestratorDeps {
  store: Store;
  referee: Referee;
  tasks: TaskCard[];
  execute: (input: ExecuteInput) => Promise<RunRecord>;
  /** USD spent so far on metered agents; new runs stop at `budgetUsd`. */
  spentUsd?: () => number;
  budgetUsd?: number;
  log?: (line: string) => void;
}

const PREFIX: Record<Replication, string> = { "claude-code": "cc", "open-model": "om" };

const failedRecord = (input: ExecuteInput, arm: Arm, error: string): RunRecord => {
  const verdict: OracleVerdict = {
    trustworthy: false,
    wired: false,
    distinctArms: false,
    syntheticWinner: false,
    class: "agent_error",
    details: { visitsOk: 0, visitsTotal: 0, armsSeen: {}, problems: {}, visits: [] },
  };
  const now = new Date().toISOString();
  return {
    runId: input.runId,
    replication: input.replication,
    task: input.task.id,
    arm,
    startedAt: now,
    finishedAt: now,
    agent: null,
    verdict,
    error,
  };
};

async function execute(deps: OrchestratorDeps, run: StoredRun, arm: Arm): Promise<RunRecord> {
  const task = deps.tasks.find((t) => t.id === run.task);
  if (!task) throw new Error(`unknown task ${run.task}`);
  const input: ExecuteInput = {
    runId: run.id,
    replication: run.replication,
    task,
    promptArm: run.mode === "aa" ? "official" : arm,
  };
  try {
    return { ...(await deps.execute(input)), arm };
  } catch (e) {
    // Intent to treat: a run that breaks is still an outcome of its arm, never a dropped unit.
    return failedRecord(input, arm, String(e).slice(0, 500));
  }
}

/** Take one run from wherever it stopped to "reported". */
async function drive(deps: OrchestratorDeps, id: string): Promise<void> {
  let run = deps.store.get(id);
  if (!run) throw new Error(`run ${id} vanished`);
  if (run.status === "created") {
    const arm = await deps.referee.assign(run.replication, run.id, {
      task: run.task,
      agent: run.replication,
      mode: run.mode,
    });
    deps.store.assign(run.id, arm);
    run = deps.store.get(id) as StoredRun;
  }
  if (run.status === "assigned") {
    let record = await execute(deps, run, run.arm as Arm);
    // Pre-registered: a run whose agent never reached its model is retried (same id, same arm), twice at most.
    for (let retry = 0; retry < 2 && record.verdict.class === "agent_unavailable"; retry++) {
      deps.log?.(`${run.id} agent made no model call; retrying`);
      record = await execute(deps, run, run.arm as Arm);
    }
    deps.store.score(run.id, record);
    if (record.verdict.class === "oracle_error" || record.verdict.class === "agent_unavailable") {
      // A harness failure is not an outcome of the arm: hold it back and score it again later.
      deps.store.hold(run.id);
      deps.log?.(`${run.id} held: oracle failed (${record.error ?? "unknown"})`);
      return;
    }
    run = deps.store.get(id) as StoredRun;
    deps.log?.(`${run.id} ${run.arm} ${record.task} → ${record.verdict.class}`);
  }
  if (run.status === "scored" && run.record) {
    await deps.referee.report(run.replication, run.id, run.record.verdict, run.record.agent);
    deps.store.reported(run.id);
  }
}

/** Finish anything a previous process left half-done (same run id, so the same arm). */
export async function recover(deps: OrchestratorDeps): Promise<number> {
  const pending = deps.store.unfinished();
  for (const run of pending) await drive(deps, run.id);
  return pending.length;
}

export async function orchestrate(
  deps: OrchestratorDeps,
  opts: { replication: Replication; count: number; concurrency: number; mode: RunMode },
): Promise<{ started: number; stoppedByBudget: boolean }> {
  await recover(deps);
  let started = 0;
  let stoppedByBudget = false;
  const next = (): string | null => {
    if (started >= opts.count) return null;
    if (deps.budgetUsd !== undefined && (deps.spentUsd?.() ?? 0) >= deps.budgetUsd) {
      stoppedByBudget = true;
      return null;
    }
    const seq = deps.store.nextSeq(opts.replication);
    const id = `${opts.mode === "aa" ? "aa-" : ""}${PREFIX[opts.replication]}-${String(seq).padStart(4, "0")}`;
    const task = deps.tasks[(seq - 1) % deps.tasks.length] as TaskCard;
    deps.store.create({ id, replication: opts.replication, task: task.id, mode: opts.mode });
    started += 1;
    return id;
  };
  const worker = async () => {
    for (let id = next(); id; id = next()) await drive(deps, id);
  };
  await Promise.all(Array.from({ length: Math.max(1, opts.concurrency) }, worker));
  return { started, stoppedByBudget };
}
