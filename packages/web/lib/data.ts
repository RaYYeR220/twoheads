import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The study's own records, copied from results/ at build time. Nothing here is typed by hand. */

export type Arm = "official" | "verify";
export type Tone = "trustworthy" | "synthetic_winner" | "identical_arms" | "broken" | "not_running";

export interface Run {
  id: string;
  n: number;
  arm: Arm;
  task: string;
  cls: string;
  tone: Tone;
  trustworthy: boolean;
  minutes: number | null;
  tokens: number | null;
  steps: number | null;
  harnessBroke: boolean;
  /** One letter per oracle visitor: o ok · m exposure missing · w wrong variant · c conversion lost · i identity changed · u unexpected conversion · e wrong event name · x other. */
  visits: string;
  seen: string[];
  converted: string;
  flag: string | null;
  metricEvent: string | null;
  shots: number;
}

export interface ArmSummary {
  runs: number;
  trustworthy: number;
  classes: Record<string, number>;
  medianMinutes: number | null;
  medianTokens: number | null;
}

export interface Study {
  generatedAt: string;
  experiment: { environment: string; experimentId: number; status: string; asOf: string | null } | null;
  arms: { official: ArmSummary; verify: ArmSummary };
  held: number;
  assessment: {
    runsPerArm: Record<Arm, number>;
    srmP: number | null;
    primary: { lift: number; ciLow: number; ciHigh: number; chanceToWin: number } | null;
    guardrails: { event: string; chanceWorse: number | null; breached: boolean }[];
    decision: string;
    reason: string;
  } | null;
  aa: { official: number; verify: number; srmP: number | null; stable: boolean; passed: boolean } | null;
  sensitivity?: {
    excluded: string[];
    official: { runs: number; trustworthy: number };
    verify: { runs: number; trustworthy: number };
    inference: { lift: number; chanceToWin: number } | null;
  };
  byTask?: Record<string, Record<Arm, { runs: number; trustworthy: number }>>;
}

const dir = join(process.cwd(), "data");

export const CLASS_LABEL: Record<string, string> = {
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

export const TONE_LABEL: Record<Tone, string> = {
  trustworthy: "trustworthy",
  synthetic_winner: "made-up winner",
  identical_arms: "identical arms",
  broken: "wiring or agent broke",
  not_running: "never started",
};

export const VISIT_LABEL: Record<string, string> = {
  o: "recorded in the variant it saw",
  m: "no exposure recorded",
  w: "recorded in the other arm",
  c: "conversion lost",
  i: "identity changed mid-visit",
  u: "conversion it never made",
  e: "conversion under another event name",
  x: "other problem",
};

export const TASK_LABEL: Record<string, string> = {
  "express-todos": "Express to-do app",
  flaskr: "Flaskr (Flask tutorial)",
  "next-turso": "Next.js + Turso",
  "react-landing": "React + Vite landing page",
  "vue-todomvc": "Vue TodoMVC",
};

function tone(cls: string): Tone {
  if (cls === "ok") return "trustworthy";
  if (cls === "synthetic_winner") return "synthetic_winner";
  if (cls === "identical_arms") return "identical_arms";
  if (cls === "not_running" || cls === "no_experiment") return "not_running";
  return "broken";
}

interface RawRun {
  id: string;
  arm: Arm;
  task: string;
  class: string;
  trustworthy: boolean;
  agentMinutes: number | null;
  agentTokens: number | null;
  agentSteps: number | null;
  harnessBroke: boolean;
}

interface RawVisits {
  visits: string;
  seen: string[];
  converted: string;
  flag?: string | null;
  metricEvent?: string | null;
  shots: number;
}

let cache: Run[] | null = null;

export function getRuns(): Run[] {
  if (cache) return cache;
  const visits = JSON.parse(readFileSync(join(dir, "visits.json"), "utf8")) as Record<string, RawVisits>;
  cache = readFileSync(join(dir, "runs.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const r = JSON.parse(line) as RawRun;
      const v = visits[r.id];
      return {
        id: r.id,
        n: Number(r.id.replace(/\D/g, "")),
        arm: r.arm,
        task: r.task,
        cls: r.class,
        tone: tone(r.class),
        trustworthy: r.trustworthy,
        minutes: r.agentMinutes === null ? null : Math.round(r.agentMinutes * 10) / 10,
        tokens: r.agentTokens,
        steps: r.agentSteps,
        harnessBroke: r.harnessBroke,
        visits: v?.visits ?? "",
        seen: v?.seen ?? [],
        converted: v?.converted ?? "",
        flag: v?.flag ?? null,
        metricEvent: v?.metricEvent ?? null,
        shots: v?.shots ?? 0,
      };
    })
    .sort((a, b) => a.n - b.n);
  return cache;
}

export const getRun = (id: string) => getRuns().find((r) => r.id === id) ?? null;

export function getStudy(): Study {
  return JSON.parse(readFileSync(join(dir, "study.json"), "utf8")) as Study;
}

export const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "–");
export const REPO = "https://github.com/RaYYeR220/twoheads";
