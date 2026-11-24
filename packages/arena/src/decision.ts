import type { ExperimentSnapshot } from "@twoheads/core";
import { compareToControl, isDecided, srmPValue } from "@twoheads/core";
import { EVENTS, VERIFY_VALUE } from "./referee.ts";

/** Fixed before the study starts (docs/pre-registration.md); the watcher and the memo only apply them. */
export const RULES = {
  /** Runs per arm, per replication, before anyone reads the primary metric. */
  minRunsPerArm: 50,
  /** Ship the verify step if, on run_trustworthy, chance to win reaches this... */
  shipChance: 0.95,
  /** ...and no guardrail is breached. A guardrail breaches when the engine is this sure it got worse... */
  guardrailBreachChance: 0.99,
  /** ...with at least this many runs per arm. */
  guardrailMinRunsPerArm: 30,
  /** Sample ratio mismatch alarm. */
  srmAlpha: 0.001,
} as const;

export interface Assessment {
  runsPerArm: Record<string, number>;
  srmP: number | null;
  srmAlarm: boolean;
  primary: {
    lift: number;
    ciLow: number;
    ciHigh: number;
    chanceToWin: number;
    rates: Record<string, number>;
  } | null;
  guardrails: { event: string; chanceWorse: number | null; breached: boolean }[];
  decision: "ship_verify" | "keep_official" | "no_decision_yet" | "stop";
  reason: string;
}

function metricData(snap: ExperimentSnapshot, event: string) {
  const metric = snap.metrics.find((m) => m.event === event);
  return metric ? snap.results?.metrics.find((m) => m.metricId === metric.id) : undefined;
}

/** Apply the pre-registered rules to the referee's numbers. Pure: same snapshot, same answer. */
export function assess(snap: ExperimentSnapshot): Assessment {
  const exposures = snap.results?.exposures ?? {};
  const runsPerArm = { official: exposures.control ?? 0, verify: exposures[VERIFY_VALUE] ?? 0 };
  const keys = Object.keys(snap.split ?? { control: 0.5, [VERIFY_VALUE]: 0.5 });
  const shares = keys.map((k) => snap.split?.[k] ?? 0.5);
  const total = keys.reduce((s, k) => s + (exposures[k] ?? 0), 0);
  const srmP =
    total >= 100
      ? srmPValue(
          keys.map((k) => exposures[k] ?? 0),
          shares,
        )
      : null;
  const srmAlarm = srmP !== null && srmP < RULES.srmAlpha;

  const p = metricData(snap, EVENTS.trustworthy);
  const pc = p?.variants.control;
  const pv = p?.variants[VERIFY_VALUE];
  const inf = pc && pv ? (p?.inference[VERIFY_VALUE] ?? compareToControl(pc, pv)) : null;
  const primary =
    inf && pc && pv
      ? { ...inf, rates: { official: pc.n ? pc.sum / pc.n : 0, verify: pv.n ? pv.sum / pv.n : 0 } }
      : null;

  const guardrails = [EVENTS.tokens, EVENTS.minutes].map((event) => {
    const g = metricData(snap, event);
    const gc = g?.variants.control;
    const gv = g?.variants[VERIFY_VALUE];
    const gi = gc && gv ? (g?.inference[VERIFY_VALUE] ?? compareToControl(gc, gv)) : null;
    // These metrics are better lower: "worse" means the verify arm's mean went up.
    const chanceWorse = gi ? gi.chanceToWin : null;
    const enough =
      (gc?.n ?? 0) >= RULES.guardrailMinRunsPerArm && (gv?.n ?? 0) >= RULES.guardrailMinRunsPerArm;
    return {
      event,
      chanceWorse,
      breached: enough && chanceWorse !== null && chanceWorse >= RULES.guardrailBreachChance,
    };
  });

  let decision: Assessment["decision"] = "no_decision_yet";
  let reason: string;
  if (srmAlarm) {
    decision = "stop";
    reason = `Sample ratio mismatch (p = ${srmP?.toExponential(2)}): assignment is broken, no result can be read.`;
  } else if (guardrails.some((g) => g.breached)) {
    decision = "stop";
    reason = `Guardrail breached: ${guardrails
      .filter((g) => g.breached)
      .map((g) => g.event)
      .join(", ")}.`;
  } else if (runsPerArm.official < RULES.minRunsPerArm || runsPerArm.verify < RULES.minRunsPerArm) {
    reason = `Collecting: ${runsPerArm.official} official / ${runsPerArm.verify} verify runs; the rule reads the result at ${RULES.minRunsPerArm} per arm.`;
  } else if (primary && primary.chanceToWin >= RULES.shipChance) {
    decision = "ship_verify";
    reason = `Verify step wins on trustworthy runs: ${(primary.chanceToWin * 100).toFixed(1)}% chance to win, lift ${(primary.lift * 100).toFixed(1)}% (95% interval ${(primary.ciLow * 100).toFixed(1)}% to ${(primary.ciHigh * 100).toFixed(1)}%).`;
  } else if (primary && isDecided(primary) && primary.chanceToWin <= 1 - RULES.shipChance) {
    decision = "keep_official";
    reason = `Verify step loses: ${(primary.chanceToWin * 100).toFixed(1)}% chance to win.`;
  } else {
    decision = "keep_official";
    reason = primary
      ? `No clear winner at the planned sample: ${(primary.chanceToWin * 100).toFixed(1)}% chance to win; the rule keeps the official prompt.`
      : "No primary-metric results.";
  }
  return { runsPerArm, srmP, srmAlarm, primary, guardrails, decision, reason };
}
