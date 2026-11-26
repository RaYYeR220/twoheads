export type CheckStatus = "pass" | "warn" | "fail" | "skip";

export type CheckId =
  | "running"
  | "multivariate"
  | "variant-keys"
  | "metric-attached"
  | "event-in-code"
  | "exposure-in-code"
  | "identical-values"
  | "exposures-all-arms"
  | "srm"
  | "synthetic-winner"
  | "readiness"
  | "sdk-api"
  | "browser-flush"
  | "app-serves";

export interface CheckResult {
  id: CheckId;
  status: CheckStatus;
  title: string;
  detail: string;
  fix?: string;
}

export interface CheckOptions {
  /** Repository to scan for exposure / conversion calls. */
  repoDir?: string;
  /** true: all traffic so far is simulated; false: it is real; undefined: unknown. */
  synthetic?: boolean;
}
