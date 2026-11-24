import { describe, expect, it } from "vitest";
import { DEMO_LIMITS, demoQueue } from "../src/daemon.ts";
import type { RunRecord } from "../src/run.ts";
import { Store } from "../src/store.ts";

function setup(cost = 0.05) {
  const store = new Store(":memory:");
  let finish: (() => void) | null = null;
  const run = (o: { runId: string; arm: "official" | "verify" }) =>
    new Promise<RunRecord>((resolve) => {
      finish = () =>
        resolve({
          runId: o.runId,
          replication: "open-model",
          task: "flaskr",
          arm: o.arm,
          startedAt: "",
          finishedAt: "",
          agent: { exitCode: 0, timedOut: false, durationMs: 1, tokens: 1, costUsd: cost, toolErrors: 0 },
          verdict: {
            trustworthy: true,
            wired: true,
            distinctArms: true,
            syntheticWinner: false,
            class: "ok",
            details: { visitsOk: 40, visitsTotal: 40, armsSeen: {}, problems: {}, visits: [] },
          },
        });
    });
  let t = 1_800_000_000_000;
  const q = demoQueue({
    store,
    adminToken: "t",
    browser: () => ({}) as never,
    now: () => t,
    run: run as never,
  });
  const done = async () => {
    finish?.();
    await new Promise((r) => setTimeout(r, 0));
  };
  return { q, store, done, advance: (ms: number) => (t += ms) };
}

describe("demo queue", () => {
  it("runs one demo at a time", async () => {
    const { q, done } = setup();
    expect(q.enqueue("verify", null, "a")).toHaveProperty("id");
    expect(q.enqueue("verify", null, "b")).toHaveProperty("refused");
    await done();
    expect(q.enqueue("official", null, "b")).toHaveProperty("id");
  });

  it("caps each visitor per hour", async () => {
    const { q, done, advance } = setup();
    for (let i = 0; i < DEMO_LIMITS.perClientPerHour; i++) {
      expect(q.enqueue("official", null, "a")).toHaveProperty("id");
      await done();
    }
    expect(q.enqueue("official", null, "a")).toHaveProperty("refused");
    advance(3_600_001);
    expect(q.enqueue("official", null, "a")).toHaveProperty("id");
  });

  it("stops at the dollar budget", async () => {
    const { q, done } = setup(DEMO_LIMITS.budgetUsd);
    expect(q.enqueue("official", null, "a")).toHaveProperty("id");
    await done();
    expect(q.enqueue("official", null, "b")).toEqual({ refused: "The demo budget is spent." });
  });
});
