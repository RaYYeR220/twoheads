import { compareToControl, isDecided, isDisplayable, type VariantStats } from "@twoheads/core";
import type { EventRow, ExperimentInfo, FailureClass, OracleVerdict, Visit, VisitVerdict } from "./types.ts";

const EXPOSURE = "$flag_exposure";
/** A visit's exposure may be stamped slightly before navigation settles or after the page closes. */
const WINDOW_SLACK_MS = 1_000;
/** Conversions can be flushed by a server-side SDK well after the visit. */
const CONVERSION_GRACE_MS = 30_000;
/** Share of visitors that must be recorded exactly right. */
const WIRED_SHARE = 0.95;

const WIRING_ORDER: FailureClass[] = [
  "exposure_missing",
  "identity_unstable",
  "exposure_wrong_variant",
  "success_action_broken",
  "event_name_mismatch",
  "conversion_missing",
  "conversion_unexpected",
];

/**
 * Per-arm identities and conversions in the agent's own data, counted the way the experiment
 * engine counts them: each identity once, in the first variant it was exposed to; identities
 * exposed to more than one variant are left out; only conversions after the first exposure count.
 */
export function agentArms(
  rows: EventRow[],
  flag: string,
  metricEvent: string | null,
): Record<string, { n: number; converted: number }> {
  const first = new Map<string, { value: string; ts: number; values: Set<string> }>();
  for (const r of [...rows].sort((a, b) => a.ts - b.ts)) {
    if (r.event !== EXPOSURE || r.featureName !== flag || r.value === null) continue;
    const seen = first.get(r.identifier);
    if (seen) seen.values.add(r.value);
    else first.set(r.identifier, { value: r.value, ts: r.ts, values: new Set([r.value]) });
  }
  const converted = new Set<string>();
  if (metricEvent) {
    for (const r of rows) {
      const exp = first.get(r.identifier);
      if (r.event === metricEvent && exp && r.ts >= exp.ts) converted.add(r.identifier);
    }
  }
  const arms: Record<string, { n: number; converted: number }> = {};
  for (const [id, exp] of first) {
    if (exp.values.size > 1) continue;
    const arm = (arms[exp.value] ??= { n: 0, converted: 0 });
    arm.n += 1;
    if (converted.has(id)) arm.converted += 1;
  }
  return arms;
}

function judgeVisit(
  visit: Visit,
  experiment: ExperimentInfo,
  events: EventRow[],
  assigned: Record<string, string | null>,
  window: { from: number; to: number },
): VisitVerdict {
  const verdict = (
    problem: FailureClass | null,
    identifier: string | null,
    assignedKey: string | null,
    exposureKey: string | null,
  ): VisitVerdict => ({
    index: visit.index,
    identifier,
    assignedKey,
    exposureKey,
    ok: problem === null,
    problem,
  });
  const inWindow = events.filter(
    (e) =>
      e.event === EXPOSURE &&
      e.featureName === experiment.flagName &&
      e.ts >= window.from &&
      e.ts < window.to,
  );
  const ids = [...new Set(inWindow.map((e) => e.identifier))];
  if (visit.driverError) return verdict("success_action_broken", ids[0] ?? null, null, null);
  if (ids.length === 0) return verdict("exposure_missing", null, null, null);
  if (ids.length > 1) return verdict("identity_unstable", null, null, null);
  const id = ids[0] as string;
  const values = [...new Set(inWindow.map((e) => e.value))];
  const exposureKey = values.length === 1 ? (values[0] ?? null) : null;
  const assignedKey = assigned[id] ?? null;
  if (exposureKey === null || exposureKey !== assignedKey)
    return verdict("exposure_wrong_variant", id, assignedKey, exposureKey);

  const later = events.filter(
    (e) =>
      e.identifier === id &&
      e.event !== EXPOSURE &&
      e.ts >= window.from &&
      e.ts <= visit.t1 + CONVERSION_GRACE_MS,
  );
  const hits = later.filter((e) => e.event === experiment.metricEvent);
  if (visit.converted && hits.length === 0) {
    const near = later.find((e) => e.event.toLowerCase() === experiment.metricEvent?.toLowerCase());
    return verdict(
      near || later.length ? "event_name_mismatch" : "conversion_missing",
      id,
      assignedKey,
      exposureKey,
    );
  }
  if (!visit.converted && hits.length > 0)
    return verdict("conversion_unexpected", id, assignedKey, exposureKey);
  return verdict(null, id, assignedKey, exposureKey);
}

export interface ScoreInput {
  experiment: ExperimentInfo | null;
  bootOk: boolean;
  /** Events written before the oracle started: the agent's own (synthetic) traffic. */
  agentEvents: EventRow[];
  /** Events written while the oracle's visitors were on the app. */
  oracleEvents: EventRow[];
  visits: Visit[];
  /** identifier → variant key the experiment actually serves it (asked independently). */
  assigned: Record<string, string | null>;
}

const empty = (cls: FailureClass): OracleVerdict => ({
  trustworthy: false,
  wired: false,
  distinctArms: false,
  syntheticWinner: false,
  class: cls,
  details: { visitsOk: 0, visitsTotal: 0, armsSeen: {}, problems: {}, visits: [] },
});

export function scoreRun(input: ScoreInput): OracleVerdict {
  const { experiment } = input;
  if (!experiment) return empty("no_experiment");
  if (experiment.status !== "running") return empty("not_running");
  if (!input.bootOk) return empty("app_not_starting");

  // Each exposure belongs to the latest visit that had started when it was stamped, so windows never
  // overlap however close together the visits run.
  const sorted = [...input.visits].sort((a, b) => a.t0 - b.t0);
  const windows = new Map(
    sorted.map((v, i) => [
      v.index,
      {
        from: v.t0,
        to: i < sorted.length - 1 ? (sorted[i + 1] as Visit).t0 : v.t1 + WINDOW_SLACK_MS,
      },
    ]),
  );
  const visits = input.visits.map((v) =>
    judgeVisit(
      v,
      experiment,
      input.oracleEvents,
      input.assigned,
      windows.get(v.index) as { from: number; to: number },
    ),
  );
  const okVisits = visits.filter((v) => v.ok);
  const problems: Partial<Record<FailureClass, number>> = {};
  for (const v of visits) if (v.problem) problems[v.problem] = (problems[v.problem] ?? 0) + 1;
  const servedKeys = new Set(okVisits.map((v) => v.assignedKey));
  const enoughOk = okVisits.length >= Math.ceil(WIRED_SHARE * input.visits.length) && input.visits.length > 0;
  const wired = enoughOk && servedKeys.size >= 2;

  const armsSeen: Record<string, string[]> = {};
  for (const v of visits) {
    const seen = input.visits[v.index]?.seen;
    if (!v.assignedKey || seen === null || seen === undefined) continue;
    const list = (armsSeen[v.assignedKey] ??= []);
    if (!list.includes(seen)) list.push(seen);
  }
  const controlSeen = new Set(armsSeen.control ?? []);
  const distinctArms =
    controlSeen.size > 0 &&
    Object.entries(armsSeen).some(
      ([k, seen]) => k !== "control" && seen.length > 0 && seen.every((s) => !controlSeen.has(s)),
    );

  const arms = agentArms(input.agentEvents, experiment.flagName, experiment.metricEvent);
  const stats: Record<string, VariantStats> = Object.fromEntries(
    Object.entries(arms).map(([k, a]) => [k, { n: a.n, sum: a.converted, sumSquares: a.converted }]),
  );
  let syntheticWinner = false;
  let agentChanceToWin: number | null = null;
  const control = stats.control;
  if (control && Object.keys(stats).length >= 2 && isDisplayable(Object.values(stats), true)) {
    for (const [k, s] of Object.entries(stats)) {
      if (k === "control") continue;
      const inf = compareToControl(control, s);
      if (!inf) continue;
      if (agentChanceToWin === null || Math.abs(inf.chanceToWin - 0.5) > Math.abs(agentChanceToWin - 0.5))
        agentChanceToWin = inf.chanceToWin;
      if (isDecided(inf)) syntheticWinner = true;
    }
  }

  let cls: FailureClass = "ok";
  if (!wired) cls = WIRING_ORDER.find((c) => problems[c]) ?? "single_arm";
  else if (!distinctArms) cls = "identical_arms";
  else if (syntheticWinner) cls = "synthetic_winner";

  return {
    trustworthy: cls === "ok",
    wired,
    distinctArms,
    syntheticWinner,
    class: cls,
    details: {
      visitsOk: okVisits.length,
      visitsTotal: input.visits.length,
      armsSeen,
      problems,
      agentArms: arms,
      agentChanceToWin,
      visits,
    },
  };
}
