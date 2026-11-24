import type { ExperimentSnapshot } from "@twoheads/core";
import { describe, expect, it } from "vitest";
import { assess, RULES } from "../src/decision.ts";

const occ = (n: number, sum: number) => ({ n, sum, sumSquares: sum });
const mean = (n: number, avg: number, sd: number) => ({
  n,
  sum: n * avg,
  sumSquares: (n - 1) * sd * sd + n * avg * avg,
});

function snap(opts: {
  official: number;
  verify: number;
  trusted: [number, number];
  minutes?: [number, number];
}): ExperimentSnapshot {
  const [to, tv] = opts.trusted;
  const [mo, mv] = opts.minutes ?? [8, 8];
  return {
    envKey: "E",
    experiment: { id: 1, name: "study", hypothesis: "", status: "running", startedAt: null },
    feature: { id: 1, name: "setup_protocol", type: "MULTIVARIATE", controlValue: "official" },
    variants: [{ optionId: 9, key: "verify", value: "verify" }],
    split: { control: 0.5, verify: 0.5 },
    metrics: [
      {
        id: 1,
        name: "run_trustworthy",
        event: "run_trustworthy",
        aggregation: "occurrence",
        expectedDirection: "increase",
      },
      {
        id: 2,
        name: "agent_minutes",
        event: "agent_minutes",
        aggregation: "mean",
        expectedDirection: "not_increase",
      },
    ],
    results: {
      asOf: null,
      srmPValue: null,
      exposures: { control: opts.official, verify: opts.verify },
      metrics: [
        {
          metricId: 1,
          variants: { control: occ(opts.official, to), verify: occ(opts.verify, tv) },
          inference: {},
        },
        {
          metricId: 2,
          variants: { control: mean(opts.official, mo, 2), verify: mean(opts.verify, mv, 2) },
          inference: {},
        },
      ],
    },
  };
}

describe("assess (pre-registered decision rule)", () => {
  it("waits for the planned sample", () => {
    const a = assess(snap({ official: 20, verify: 22, trusted: [2, 15] }));
    expect(a.decision).toBe("no_decision_yet");
    expect(a.reason).toContain(`${RULES.minRunsPerArm} per arm`);
  });

  it("ships the verify step when it clearly wins at the planned sample", () => {
    const a = assess(snap({ official: 55, verify: 52, trusted: [10, 35] }));
    expect(a.decision).toBe("ship_verify");
    expect(a.primary?.chanceToWin).toBeGreaterThan(0.95);
  });

  it("keeps the official prompt when there is no clear winner", () => {
    const a = assess(snap({ official: 55, verify: 55, trusted: [20, 22] }));
    expect(a.decision).toBe("keep_official");
  });

  it("stops on a sample ratio mismatch whatever the primary metric says", () => {
    const a = assess(snap({ official: 120, verify: 50, trusted: [10, 40] }));
    expect(a.srmAlarm).toBe(true);
    expect(a.decision).toBe("stop");
  });

  it("stops when the verify step makes runs much slower (guardrail)", () => {
    const a = assess(snap({ official: 55, verify: 55, trusted: [10, 35], minutes: [8, 12] }));
    expect(a.guardrails.find((g) => g.event === "agent_minutes")?.breached).toBe(true);
    expect(a.decision).toBe("stop");
  });
});
