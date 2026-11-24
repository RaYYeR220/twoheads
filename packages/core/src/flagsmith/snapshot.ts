import type { FlagsmithAdmin } from "./admin.ts";
import type {
  Aggregation,
  ExpectedDirection,
  ExperimentSnapshot,
  ExperimentStatus,
  SnapshotMetric,
  SnapshotResults,
} from "./types.ts";

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const num = (v: unknown, fallback = 0): number => (typeof v === "number" ? v : fallback);
const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

function optionValue(o: Json): unknown {
  for (const k of ["string_value", "integer_value", "boolean_value"])
    if (o[k] !== null && o[k] !== undefined) return o[k];
  return null;
}

export function parseResults(raw: unknown): SnapshotResults | null {
  const r = obj(raw);
  if (!raw || !r.payload) return null;
  const payload = obj(r.payload);
  const exposures: Record<string, number> = {};
  for (const p of arr(obj(payload.exposures_timeseries).points)) {
    for (const [key, n] of Object.entries(obj(obj(p).new_identities)))
      exposures[key] = (exposures[key] ?? 0) + num(n);
  }
  return {
    asOf: str(r.as_of),
    srmPValue: typeof payload.srm_p_value === "number" ? payload.srm_p_value : null,
    exposures,
    metrics: arr(payload.metrics).map((m) => {
      const mm = obj(m);
      const variants = Object.fromEntries(
        Object.entries(obj(mm.variants)).map(([k, v]) => {
          const s = obj(v);
          return [k, { n: num(s.n), sum: num(s.sum), sumSquares: num(s.sum_squares) }];
        }),
      );
      const inference = Object.fromEntries(
        Object.entries(obj(mm.inference)).map(([k, v]) => {
          const s = obj(v);
          return [
            k,
            {
              lift: num(s.lift),
              ciLow: num(s.ci_low),
              ciHigh: num(s.ci_high),
              chanceToWin: num(s.chance_to_win),
            },
          ];
        }),
      );
      return { metricId: num(mm.metric_id), variants, inference };
    }),
  };
}

/** Read one experiment (detail, metric definitions, cached results) into a snapshot. */
export async function loadSnapshot(
  admin: FlagsmithAdmin,
  envKey: string,
  experimentId: number,
): Promise<ExperimentSnapshot> {
  const [exp, metricPage, results] = await Promise.all([
    admin.getExperiment(envKey, experimentId),
    admin.listMetrics(envKey),
    admin.getResults(envKey, experimentId),
  ]);
  const feature = obj(exp.feature);
  const variants = arr(feature.multivariate_options).map((o) => {
    const oo = obj(o);
    return { optionId: num(oo.id), key: str(oo.key), value: optionValue(oo) };
  });

  const rollout = obj(exp.experiment_rollout);
  let split: Record<string, number> | null = {};
  let allocated = 0;
  for (const v of arr(rollout.multivariate_feature_state_values)) {
    const vv = obj(v);
    const option = variants.find((x) => x.optionId === num(vv.multivariate_feature_option));
    const share = num(vv.percentage_allocation) / 100;
    if (!option?.key) {
      split = null;
      break;
    }
    split[option.key] = share;
    allocated += share;
  }
  if (split) split = { control: Math.max(0, 1 - allocated), ...split };

  const definitions = new Map<number, string | null>();
  for (const m of metricPage.results) definitions.set(num(m.id), str(obj(m.definition).event));
  const metrics: SnapshotMetric[] = arr(exp.metrics).map((m) => {
    const mm = obj(m);
    return {
      id: num(mm.metric),
      name: str(mm.metric_name) ?? "",
      event: definitions.get(num(mm.metric)) ?? null,
      aggregation: (str(mm.aggregation) ?? "occurrence") as Aggregation,
      expectedDirection: (str(mm.expected_direction) ?? "increase") as ExpectedDirection,
    };
  });

  return {
    envKey,
    experiment: {
      id: num(exp.id),
      name: str(exp.name) ?? "",
      hypothesis: str(exp.hypothesis) ?? "",
      status: (str(exp.status) ?? "created") as ExperimentStatus,
      startedAt: str(exp.started_at),
    },
    feature: {
      id: num(feature.id),
      name: str(feature.name) ?? "",
      type: str(feature.type) ?? "",
      controlValue: feature.initial_value ?? null,
    },
    variants,
    split,
    metrics,
    results: parseResults(results.results),
  };
}
