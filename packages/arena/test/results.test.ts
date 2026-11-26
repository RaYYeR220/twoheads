import { describe, expect, it } from "vitest";
import {
  injectResults,
  median,
  renderResultsMarkdown,
  type StudyResults,
  sensitivity,
} from "../src/results.ts";

const results: StudyResults = {
  generatedAt: "2026-11-28T10:00:00Z",
  experiment: { environment: "claude-code", experimentId: 1, status: "running", asOf: null },
  arms: {
    official: {
      runs: 50,
      trustworthy: 12,
      classes: { ok: 12, synthetic_winner: 20, exposure_missing: 18 },
      medianMinutes: 9.5,
      medianTokens: 2_000_000,
    },
    verify: {
      runs: 51,
      trustworthy: 30,
      classes: { ok: 30, synthetic_winner: 4, exposure_missing: 17 },
      medianMinutes: 11,
      medianTokens: 2_400_000,
    },
  },
  held: 1,
  assessment: null,
  aa: { official: 219, verify: 181, srmP: 0.0574, stable: true, passed: true },
};

describe("results rendering", () => {
  it("writes the table only from the results file", () => {
    const md = renderResultsMarkdown(results);
    expect(md).toContain("| Trustworthy experiments | 12 (24%) | 30 (59%) |");
    expect(md).toContain("| ↳ winner from simulated traffic | 20 | 4 |");
    expect(md).toContain("split 219 / 181 (sample-ratio p = 0.057)");
    expect(md).toContain("1 run(s) are held");
  });

  it("replaces only the marked section", () => {
    const readme = "intro\n<!-- results:start -->\nold\n<!-- results:end -->\nrest";
    expect(injectResults(readme, "new")).toBe(
      "intro\n<!-- results:start -->\nnew\n<!-- results:end -->\nrest",
    );
    expect(() => injectResults("no markers", "x")).toThrow();
  });

  it("takes medians", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBeNull();
  });

  it("recomputes the comparison without the runs the harness broke", () => {
    const rows = [
      { id: "a", arm: "official" as const, trustworthy: true },
      { id: "b", arm: "official" as const, trustworthy: false },
      { id: "c", arm: "verify" as const, trustworthy: true },
      { id: "d", arm: "verify" as const, trustworthy: false },
      { id: "e", arm: "verify" as const, trustworthy: true },
    ];
    const s = sensitivity(rows, ["d"]);
    expect(s.official).toEqual({ runs: 2, trustworthy: 1 });
    expect(s.verify).toEqual({ runs: 2, trustworthy: 2 });
    const md = renderResultsMarkdown({ ...results, sensitivity: s });
    expect(md).toContain("Without the 1 runs the harness broke (amendment 1: d)");
  });

  it("adds the exploratory per-app table", () => {
    const md = renderResultsMarkdown({
      ...results,
      byTask: { flaskr: { official: { runs: 10, trustworthy: 3 }, verify: { runs: 11, trustworthy: 6 } } },
    });
    expect(md).toContain("| flaskr | 3 of 10 | 6 of 11 |");
  });
});
