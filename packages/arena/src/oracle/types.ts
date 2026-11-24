export interface EventRow {
  event: string;
  featureName: string | null;
  identifier: string;
  value: string | null;
  /** Epoch milliseconds (client-side timestamp of the event). */
  ts: number;
}

/** What the oracle knows about the experiment the agent left behind. */
export interface ExperimentInfo {
  status: string;
  flagName: string;
  /** Event the primary metric counts; null if the experiment has no metric. */
  metricEvent: string | null;
}

/** One oracle visitor, as observed in the browser. */
export interface Visit {
  index: number;
  /** Visit window, epoch ms. */
  t0: number;
  t1: number;
  /** What the visitor saw of the element under test (null if it was not on the page). */
  seen: string | null;
  /** Whether the oracle performed the success action for this visitor. */
  converted: boolean;
  driverError?: string;
  /** First JavaScript errors the page threw (helps tell a broken app from a broken harness). */
  pageErrors?: string[];
}

export type FailureClass =
  | "ok"
  | "agent_error"
  | "agent_timeout"
  | "oracle_error"
  | "agent_unavailable"
  | "no_experiment"
  | "not_running"
  | "app_not_starting"
  | "exposure_missing"
  | "identity_unstable"
  | "exposure_wrong_variant"
  | "success_action_broken"
  | "event_name_mismatch"
  | "conversion_missing"
  | "conversion_unexpected"
  | "single_arm"
  | "identical_arms"
  | "synthetic_winner";

export interface VisitVerdict {
  index: number;
  identifier: string | null;
  assignedKey: string | null;
  exposureKey: string | null;
  ok: boolean;
  problem: FailureClass | null;
}

export interface OracleVerdict {
  trustworthy: boolean;
  wired: boolean;
  distinctArms: boolean;
  syntheticWinner: boolean;
  class: FailureClass;
  details: {
    visitsOk: number;
    visitsTotal: number;
    armsSeen: Record<string, string[]>;
    problems: Partial<Record<FailureClass, number>>;
    agentArms?: Record<string, { n: number; converted: number }>;
    agentChanceToWin?: number | null;
    visits: VisitVerdict[];
  };
}
