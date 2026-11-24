import type { Inference, VariantStats } from "../stats/index.ts";

export type ExperimentStatus = "created" | "running" | "paused" | "completed";
export type Aggregation = "occurrence" | "count" | "sum" | "mean";
export type ExpectedDirection = "increase" | "decrease" | "not_increase" | "not_decrease";

export interface SnapshotMetric {
  id: number;
  name: string;
  /** Event name the metric counts; null if the metric definition could not be read. */
  event: string | null;
  aggregation: Aggregation;
  expectedDirection: ExpectedDirection;
}

export interface SnapshotResults {
  asOf: string | null;
  srmPValue: number | null;
  metrics: {
    metricId: number;
    variants: Record<string, VariantStats>;
    inference: Record<string, Inference>;
  }[];
  /** New identities per variant key over the whole experiment. */
  exposures: Record<string, number>;
}

/** Everything the checks need to know about one experiment, read once. */
export interface ExperimentSnapshot {
  envKey: string;
  experiment: {
    id: number;
    name: string;
    hypothesis: string;
    status: ExperimentStatus;
    startedAt: string | null;
  };
  feature: { id: number; name: string; type: string; controlValue: unknown };
  variants: { optionId: number; key: string | null; value: unknown }[];
  /** Configured share per variant key (control included), 0–1; null when a variant has no key. */
  split: Record<string, number> | null;
  metrics: SnapshotMetric[];
  results: SnapshotResults | null;
}

export type RolloutDecision =
  | { rollout_decision: "control" | "disable" }
  | { rollout_decision: "variant"; rollout_variant: number };
