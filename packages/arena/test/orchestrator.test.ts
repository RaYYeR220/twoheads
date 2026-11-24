import { describe, expect, it } from "vitest";
import type { OracleVerdict } from "../src/oracle/types.ts";
import { type ExecuteInput, orchestrate, recover } from "../src/orchestrator.ts";
import type { Arm } from "../src/prompt.ts";
import { createReferee, EVENTS, type RefereeClient } from "../src/referee.ts";
import type { RunRecord } from "../src/run.ts";
import { Store } from "../src/store.ts";
import { loadTasks } from "../src/tasks/index.ts";

const tasks = loadTasks();

function fakeFlagsmith(armFor: (id: string) => Arm) {
  const events: { event: string; identifier: string; value?: number }[] = [];
  const assigned = new Map<string, Arm>();
  const client: RefereeClient = {
    async getExperimentFlag(_f, id) {
      if (!assigned.has(id)) assigned.set(id, armFor(id));
      return { value: assigned.get(id) === "verify" ? "verify" : "official" };
    },
    trackEvent(event, opts) {
      events.push({ event, ...opts });
    },
    async flushEvents() {},
  };
  return { client, events, assigned };
}

const verdict = (over: Partial<OracleVerdict> = {}): OracleVerdict => ({
  trustworthy: true,
  wired: true,
  distinctArms: true,
  syntheticWinner: false,
  class: "ok",
  details: { visitsOk: 40, visitsTotal: 40, armsSeen: {}, problems: {}, visits: [] },
  ...over,
});

const record = (input: ExecuteInput, v = verdict()): RunRecord => ({
  runId: input.runId,
  replication: input.replication,
  task: input.task.id,
  arm: input.promptArm,
  startedAt: "",
  finishedAt: "",
  agent: { exitCode: 0, timedOut: false, durationMs: 120_000, tokens: 1000, costUsd: 0.01, toolErrors: 0 },
  verdict: v,
});

function setup(armFor: (id: string) => Arm = (id) => (Number(id.slice(-1)) % 2 ? "verify" : "official")) {
  const fs = fakeFlagsmith(armFor);
  const store = new Store(":memory:");
  const referee = createReferee({ "claude-code": fs.client, "open-model": fs.client });
  return { fs, store, referee };
}

describe("orchestrate", () => {
  it("records every run before assignment and reports each exactly once", async () => {
    const { fs, store, referee } = setup();
    const prompts: Arm[] = [];
    await orchestrate(
      { store, referee, tasks, execute: async (i) => (prompts.push(i.promptArm), record(i)) },
      { replication: "open-model", count: 6, concurrency: 2, mode: "main" },
    );
    const runs = store.list();
    expect(runs).toHaveLength(6);
    expect(runs.every((r) => r.status === "reported")).toBe(true);
    expect(new Set(runs.map((r) => r.task)).size).toBe(Math.min(6, tasks.length));
    expect(fs.events.filter((e) => e.event === EVENTS.trustworthy)).toHaveLength(6);
    expect(fs.events.filter((e) => e.event === EVENTS.minutes).every((e) => e.value === 2)).toBe(true);
    expect(prompts.filter((p) => p === "verify").length).toBe(runs.filter((r) => r.arm === "verify").length);
  });

  it("finishes a run that crashed between assignment and report with the same arm, reported once", async () => {
    const { fs, store, referee } = setup(() => "verify");
    let crash = true;
    const execute = async (i: ExecuteInput) => {
      if (crash) {
        crash = false;
        throw new Error("host rebooted");
      }
      return record(i);
    };
    // First process: the agent blows up; intent to treat still scores and reports it.
    await orchestrate(
      { store, referee, tasks, execute },
      { replication: "open-model", count: 1, concurrency: 1, mode: "main" },
    );
    const first = store.list()[0];
    expect(first?.status).toBe("reported");
    expect(first?.record?.verdict.class).toBe("agent_error");
    expect(first?.arm).toBe("verify");

    // A run left "assigned" by a killed process resumes under the same id and arm.
    store.create({ id: "om-9999", replication: "open-model", task: tasks[0]?.id ?? "", mode: "main" });
    store.assign("om-9999", "verify");
    await recover({ store, referee, tasks, execute });
    expect(store.get("om-9999")?.status).toBe("reported");
    expect(fs.events.filter((e) => e.identifier === "om-9999" && e.event === EVENTS.tokens)).toHaveLength(1);
  });

  it("never counts a timed-out agent as trustworthy", async () => {
    const { fs, store, referee } = setup();
    await orchestrate(
      {
        store,
        referee,
        tasks,
        execute: async (i) => record(i, verdict({ trustworthy: false, class: "agent_timeout" })),
      },
      { replication: "open-model", count: 2, concurrency: 1, mode: "main" },
    );
    expect(fs.events.filter((e) => e.event === EVENTS.trustworthy)).toHaveLength(0);
    expect(store.list().map((r) => r.record?.verdict.class)).toEqual(["agent_timeout", "agent_timeout"]);
  });

  it("retries a run whose agent never reached its model, in the same arm, and holds it after three tries", async () => {
    const { fs, store, referee } = setup(() => "verify");
    let calls = 0;
    const flaky = async (i: ExecuteInput) => {
      calls += 1;
      return record(i, verdict(calls < 2 ? { trustworthy: false, class: "agent_unavailable" } : {}));
    };
    await orchestrate(
      { store, referee, tasks, execute: flaky },
      { replication: "open-model", count: 1, concurrency: 1, mode: "main" },
    );
    expect(calls).toBe(2);
    expect(store.list()[0]?.record?.verdict.class).toBe("ok");
    expect(store.list()[0]?.arm).toBe("verify");

    const { store: s2, referee: r2, fs: fs2 } = setup();
    const dead = async (i: ExecuteInput) =>
      record(i, verdict({ trustworthy: false, class: "agent_unavailable" }));
    await orchestrate(
      { store: s2, referee: r2, tasks, execute: dead },
      { replication: "open-model", count: 1, concurrency: 1, mode: "main" },
    );
    expect(s2.list()[0]?.status).toBe("held");
    expect(fs2.events).toHaveLength(0);
    expect(fs.events.length).toBeGreaterThan(0);
  });

  it("stops starting runs once the budget is spent", async () => {
    const { store, referee } = setup();
    let spent = 0;
    const res = await orchestrate(
      {
        store,
        referee,
        tasks,
        execute: async (i) => ((spent += 10), record(i)),
        spentUsd: () => spent,
        budgetUsd: 30,
      },
      { replication: "open-model", count: 10, concurrency: 1, mode: "main" },
    );
    expect(res).toEqual({ started: 3, stoppedByBudget: true });
  });

  it("gives both arms the official prompt in an A/A run but keeps the assigned arm", async () => {
    const { store, referee } = setup();
    const prompts: Arm[] = [];
    await orchestrate(
      { store, referee, tasks, execute: async (i) => (prompts.push(i.promptArm), record(i)) },
      { replication: "open-model", count: 4, concurrency: 1, mode: "aa" },
    );
    expect(prompts.every((p) => p === "official")).toBe(true);
    expect(new Set(store.list().map((r) => r.arm))).toEqual(new Set(["official", "verify"]));
    expect(store.list().every((r) => r.id.startsWith("aa-om-"))).toBe(true);
  });
});
