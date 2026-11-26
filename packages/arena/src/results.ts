import { compareToControl, type Inference } from "@twoheads/core";
import type { Assessment } from "./decision.ts";

export interface ArmSummary {
  runs: number;
  trustworthy: number;
  classes: Record<string, number>;
  medianMinutes: number | null;
  medianTokens: number | null;
}

export interface StudyResults {
  generatedAt: string;
  experiment: { environment: string; experimentId: number; status: string; asOf: string | null } | null;
  arms: { official: ArmSummary; verify: ArmSummary };
  held: number;
  assessment: Assessment | null;
  aa: { official: number; verify: number; srmP: number | null; stable: boolean; passed: boolean } | null;
  /** The same comparison without runs the harness broke (pre-registration, amendment 1). */
  sensitivity?: Sensitivity;
  /** Exploratory, not pre-registered: trustworthy runs per app and arm. */
  byTask?: Record<string, { official: ArmCount; verify: ArmCount }>;
}

export interface ArmCount {
  runs: number;
  trustworthy: number;
}

export interface Sensitivity {
  excluded: string[];
  official: { runs: number; trustworthy: number };
  verify: { runs: number; trustworthy: number };
  inference: Inference | null;
}

/** Trustworthy share per arm and Flagsmith's comparison (our re-implementation) without `excluded`. */
export function sensitivity(
  rows: { id: string; arm: "official" | "verify"; trustworthy: boolean }[],
  excluded: string[],
): Sensitivity {
  const keep = rows.filter((r) => !excluded.includes(r.id));
  const arm = (a: "official" | "verify") => {
    const rs = keep.filter((r) => r.arm === a);
    return { runs: rs.length, trustworthy: rs.filter((r) => r.trustworthy).length };
  };
  const o = arm("official");
  const v = arm("verify");
  const stats = (x: { runs: number; trustworthy: number }) => ({
    n: x.runs,
    sum: x.trustworthy,
    sumSquares: x.trustworthy,
  });
  return { excluded, official: o, verify: v, inference: compareToControl(stats(o), stats(v)) };
}

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–");
const LABEL: Record<string, string> = {
  ok: "trustworthy",
  synthetic_winner: "winner from simulated traffic",
  identical_arms: "identical arms",
  exposure_missing: "exposures missing",
  identity_unstable: "identity changes mid-visit",
  exposure_wrong_variant: "recorded in the wrong arm",
  success_action_broken: "success action broken",
  event_name_mismatch: "event name mismatch",
  conversion_missing: "conversions lost",
  conversion_unexpected: "conversions from nowhere",
  single_arm: "only one arm served",
  not_running: "experiment never started",
  no_experiment: "no experiment",
  app_not_starting: "app doesn't start",
  agent_error: "agent failed",
  agent_timeout: "agent timed out",
};

/** The README section, written only from results/study.json. */
export function renderResultsMarkdown(r: StudyResults): string {
  const { official: o, verify: v } = r.arms;
  const lines: string[] = [];
  lines.push(`### The study, ${r.generatedAt.slice(0, 10)}`);
  lines.push("");
  if (r.aa)
    lines.push(
      `A/A first: ${r.aa.official + r.aa.verify} identities split ${r.aa.official} / ${r.aa.verify} (sample-ratio p = ${r.aa.srmP?.toFixed(3)}), every identity kept its arm — ${r.aa.passed ? "passed" : "failed"}.`,
      "",
    );
  lines.push("| | Official prompt | Official prompt + Twoheads |", "|---|---|---|");
  lines.push(`| Runs | ${o.runs} | ${v.runs} |`);
  lines.push(
    `| Trustworthy experiments | ${o.trustworthy} (${pct(o.trustworthy, o.runs)}) | ${v.trustworthy} (${pct(v.trustworthy, v.runs)}) |`,
  );
  const classes = [...new Set([...Object.keys(o.classes), ...Object.keys(v.classes)])].filter(
    (c) => c !== "ok",
  );
  classes.sort(
    (a, b) => (v.classes[b] ?? 0) + (o.classes[b] ?? 0) - (v.classes[a] ?? 0) - (o.classes[a] ?? 0),
  );
  for (const c of classes) lines.push(`| ↳ ${LABEL[c] ?? c} | ${o.classes[c] ?? 0} | ${v.classes[c] ?? 0} |`);
  lines.push(`| Median minutes per run | ${o.medianMinutes ?? "–"} | ${v.medianMinutes ?? "–"} |`);
  lines.push("");
  const a = r.assessment;
  if (a?.primary)
    lines.push(
      `Flagsmith's result on \`run_trustworthy\`: lift ${(a.primary.lift * 100).toFixed(1)}%, 95% interval ${(a.primary.ciLow * 100).toFixed(1)}% to ${(a.primary.ciHigh * 100).toFixed(1)}%, chance to win ${(a.primary.chanceToWin * 100).toFixed(1)}%.`,
      "",
    );
  if (a) lines.push(`Pre-registered decision: **${a.decision.replaceAll("_", " ")}**. ${a.reason}`, "");
  const s = r.sensitivity;
  if (s?.excluded.length) {
    const inf = s.inference
      ? ` Lift ${(s.inference.lift * 100).toFixed(1)}%, chance to win ${(s.inference.chanceToWin * 100).toFixed(1)}%.`
      : "";
    lines.push(
      `Without the ${s.excluded.length} runs the harness broke (amendment 1: ${s.excluded.join(", ")}): official ${s.official.trustworthy} of ${s.official.runs} (${pct(s.official.trustworthy, s.official.runs)}), verify ${s.verify.trustworthy} of ${s.verify.runs} (${pct(s.verify.trustworthy, s.verify.runs)}).${inf}`,
      "",
    );
  }
  if (r.byTask && Object.keys(r.byTask).length) {
    lines.push("By app (exploratory, not part of the pre-registered analysis):", "");
    lines.push("| App | Official prompt | Official prompt + Twoheads |", "|---|---|---|");
    for (const [task, a] of Object.entries(r.byTask).sort(([x], [y]) => x.localeCompare(y)))
      lines.push(
        `| ${task} | ${a.official.trustworthy} of ${a.official.runs} | ${a.verify.trustworthy} of ${a.verify.runs} |`,
      );
    lines.push("");
  }
  if (r.held)
    lines.push(
      `${r.held} run(s) are held for re-scoring after a harness failure and are not counted above.`,
      "",
    );
  lines.push("Every number above is generated from `results/study.json` by `arena results`.");
  return lines.join("\n");
}

export function injectResults(readme: string, section: string): string {
  const start = "<!-- results:start -->";
  const end = "<!-- results:end -->";
  const i = readme.indexOf(start);
  const j = readme.indexOf(end);
  if (i < 0 || j < i) throw new Error("README has no results markers");
  return `${readme.slice(0, i + start.length)}\n${section}\n${readme.slice(j)}`;
}

export function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  const v = s.length % 2 ? (s[m] as number) : ((s[m - 1] as number) + (s[m] as number)) / 2;
  return Math.round(v * 10) / 10;
}
