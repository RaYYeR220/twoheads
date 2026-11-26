import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { type CheckResult, runChecks, scanCode, summarize } from "../src/checks/index.ts";
import type { ExperimentSnapshot } from "../src/flagsmith/types.ts";

const repo = (name: string) => fileURLToPath(new URL(`./fixtures/repos/${name}`, import.meta.url));
const byId = (results: CheckResult[], id: string) => results.find((r) => r.id === id);

function snap(overrides: Partial<ExperimentSnapshot> = {}): ExperimentSnapshot {
  return {
    envKey: "ENV_KEY",
    experiment: {
      id: 1,
      name: "Checkout button copy",
      hypothesis: "h",
      status: "running",
      startedAt: "2026-11-23T23:41:54Z",
    },
    feature: { id: 2, name: "checkout_button_copy", type: "MULTIVARIATE", controlValue: "control" },
    variants: [{ optionId: 1, key: "buy_now", value: "buy_now" }],
    split: { control: 0.5, buy_now: 0.5 },
    metrics: [
      {
        id: 1,
        name: "Completed purchases",
        event: "purchase",
        aggregation: "occurrence",
        expectedDirection: "increase",
      },
    ],
    results: {
      asOf: "2026-11-23T23:42:20Z",
      srmPValue: null,
      exposures: { control: 159, buy_now: 141 },
      metrics: [
        {
          metricId: 1,
          variants: {
            control: { n: 159, sum: 44, sumSquares: 44 },
            buy_now: { n: 141, sum: 63, sumSquares: 63 },
          },
          inference: { buy_now: { lift: 0.6146, ciLow: 0.1104, ciHigh: 1.1188, chanceToWin: 0.99156 } },
        },
      ],
    },
    ...overrides,
  };
}

describe("scanCode", () => {
  it("finds exposure and conversion calls across stacks and skips node_modules", () => {
    const dir = mkdtempSync(join(tmpdir(), "th-scan-"));
    cpSync(repo("wired"), dir, { recursive: true });
    mkdirSync(join(dir, "node_modules", "x"), { recursive: true });
    writeFileSync(join(dir, "node_modules", "x", "index.js"), 'flagsmith.trackEvent("ignored")');
    expect(scanCode(dir)).toEqual({ events: ["purchase"], exposures: ["checkout_button_copy"] });
    expect(scanCode(repo("python"))).toEqual({ events: ["purchase"], exposures: ["checkout_button_copy"] });
    expect(scanCode(repo("mismatch"))).toEqual({ events: ["Purchase"], exposures: ["checkout_button_copy"] });
  });
});

describe("runChecks", () => {
  it("passes the wiring of a run whose traffic script invented the winner — but flags the winner as synthetic", () => {
    const results = runChecks(snap(), { repoDir: repo("wired"), synthetic: true });
    expect(byId(results, "running")?.status).toBe("pass");
    expect(byId(results, "variant-keys")?.status).toBe("pass");
    expect(byId(results, "event-in-code")?.status).toBe("pass");
    expect(byId(results, "exposure-in-code")?.status).toBe("pass");
    expect(byId(results, "exposures-all-arms")?.status).toBe("pass");
    const srm = byId(results, "srm");
    expect(srm?.status).toBe("pass");
    expect(srm?.detail).toMatch(/0\.29/);
    const winner = byId(results, "synthetic-winner");
    expect(winner?.status).toBe("fail");
    expect(winner?.detail).toMatch(/99\.2%/);
    expect(summarize(results)).toEqual({ ok: false, failed: ["synthetic-winner"] });
  });

  it("only warns about a decided result when it does not know the traffic is synthetic", () => {
    expect(byId(runChecks(snap()), "synthetic-winner")?.status).toBe("warn");
  });

  it("fails an experiment that was never started, with the fix", () => {
    const r = byId(runChecks(snap({ experiment: { ...snap().experiment, status: "created" } })), "running");
    expect(r?.status).toBe("fail");
    expect(r?.fix).toContain("/experiments/1/start/");
  });

  it("fails a variant without a key", () => {
    const r = byId(
      runChecks(snap({ variants: [{ optionId: 1, key: null, value: "b" }], split: null })),
      "variant-keys",
    );
    expect(r?.status).toBe("fail");
  });

  it("fails a case mismatch between the metric event and the code", () => {
    const r = byId(runChecks(snap(), { repoDir: repo("mismatch") }), "event-in-code");
    expect(r?.status).toBe("fail");
    expect(r?.detail).toContain('"Purchase"');
    expect(r?.detail).toContain('"purchase"');
  });

  it("warns when a variant value is already the default text on the page", () => {
    const s = snap({ variants: [{ optionId: 2, key: "buy_now", value: "Buy now" }] });
    expect(byId(runChecks(s, { repoDir: repo("identical") }), "identical-values")?.status).toBe("warn");
  });

  it("fails variants that carry the same value as control", () => {
    const s = snap({ variants: [{ optionId: 2, key: "b", value: "control" }] });
    expect(byId(runChecks(s), "identical-values")?.status).toBe("fail");
  });

  it("fails a broken split with our own SRM even though the engine reports none", () => {
    const base = snap();
    const results = base.results ? { ...base.results, exposures: { control: 600, buy_now: 400 } } : null;
    const r = byId(runChecks(snap({ results })), "srm");
    expect(r?.status).toBe("fail");
  });

  it("fails when an arm has no exposures", () => {
    const base = snap();
    const results = base.results ? { ...base.results, exposures: { control: 300 } } : null;
    expect(byId(runChecks(snap({ results })), "exposures-all-arms")?.status).toBe("fail");
  });

  it("skips data checks before the first results", () => {
    const results = runChecks(snap({ results: null }));
    for (const id of ["exposures-all-arms", "srm", "synthetic-winner", "readiness"]) {
      expect(byId(results, id)?.status).toBe("skip");
    }
    expect(byId(results, "event-in-code")?.status).toBe("skip");
  });

  it("returns every check exactly once", () => {
    const ids = runChecks(snap()).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(13);
  });
});

it("fixture files are present", () => {
  expect(readFileSync(join(repo("python"), "app", "views.py"), "utf8")).toContain("get_experiment_flag");
});
