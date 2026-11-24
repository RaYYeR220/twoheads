/** Data from the arena API on the VM. Server components read it; nothing here holds a secret. */
export const API = (process.env.ARENA_API_URL ?? "https://34-78-106-117.sslip.io").replace(/\/+$/, "");

export type Verdict =
  | "ok"
  | "synthetic_winner"
  | "identical_arms"
  | "exposure_missing"
  | "identity_unstable"
  | "exposure_wrong_variant"
  | "success_action_broken"
  | "event_name_mismatch"
  | "conversion_missing"
  | "conversion_unexpected"
  | "single_arm"
  | "not_running"
  | "no_experiment"
  | "app_not_starting"
  | "agent_error"
  | "agent_timeout"
  | "agent_unavailable"
  | "oracle_error";

export interface RunSummary {
  id: string;
  replication: "claude-code" | "open-model";
  task: string;
  mode: string;
  arm: "official" | "verify" | null;
  status: string;
  createdAt: string;
  verdict: Verdict | null;
  trustworthy: boolean | null;
  minutes: number | null;
  tokens: number | null;
  costUsd: number | null;
}

export interface VisitVerdict {
  index: number;
  identifier: string | null;
  assignedKey: string | null;
  exposureKey: string | null;
  ok: boolean;
  problem: string | null;
}

export interface RunDetail extends RunSummary {
  error: string | null;
  details: {
    visitsOk: number;
    visitsTotal: number;
    armsSeen: Record<string, string[]>;
    problems: Record<string, number>;
    agentArms?: Record<string, { n: number; converted: number }>;
    agentChanceToWin?: number | null;
    visits: VisitVerdict[];
  } | null;
  experiment: { status: string; flagName: string; metricEvent: string | null } | null;
  diff: string | null;
  diffTruncated: boolean;
}

export type Summary = Record<
  string,
  Record<string, { runs: number; trustworthy: number; classes: Record<string, number> }>
>;

async function get<T>(path: string, revalidate = 15): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export const getRuns = (mode?: "demo") => get<RunSummary[]>(`/api/runs${mode ? "?mode=demo" : ""}`);
export const getRun = (id: string) => get<RunDetail>(`/api/runs/${encodeURIComponent(id)}`);
export const getSummary = () => get<Summary>("/api/summary");
export const getStudy = () => get<Record<string, unknown>>("/api/study", 60);

/** Plain-language names for verdict classes, shown in the Lab. */
export const VERDICT_LABEL: Record<Verdict, string> = {
  ok: "Trustworthy",
  synthetic_winner: "Synthetic winner",
  identical_arms: "Identical arms",
  exposure_missing: "Exposures missing",
  identity_unstable: "Identity changes mid-visit",
  exposure_wrong_variant: "Recorded in the wrong arm",
  success_action_broken: "Success action broken",
  event_name_mismatch: "Event name mismatch",
  conversion_missing: "Conversions lost",
  conversion_unexpected: "Conversions from nowhere",
  single_arm: "Only one arm served",
  not_running: "Never started",
  no_experiment: "No experiment",
  app_not_starting: "App doesn't start",
  agent_error: "Agent failed",
  agent_timeout: "Agent timed out",
  agent_unavailable: "Model unreachable",
  oracle_error: "Being re-scored",
};
