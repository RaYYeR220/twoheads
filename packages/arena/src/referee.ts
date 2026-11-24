import { Flagsmith } from "@flagsmith/nodejs";
import type { AgentResult, Replication } from "./agents.ts";
import type { OracleVerdict } from "./oracle/types.ts";
import type { Arm } from "./prompt.ts";

/** The flag whose experiment decides each run's arm, in the Flagsmith project that referees the study. */
export const PROTOCOL_FLAG = "setup_protocol";
export const VERIFY_VALUE = "verify";

/** Outcome events, one per run (the run id is the identity). Names match the metrics in the referee project. */
export const EVENTS = {
  trustworthy: "run_trustworthy",
  wired: "run_wired",
  syntheticWinner: "run_synthetic_winner",
  tokens: "agent_tokens",
  minutes: "agent_minutes",
  toolErrors: "tool_errors",
} as const;

export interface RefereeClient {
  getExperimentFlag(
    feature: string,
    identifier: string,
    traits?: Record<string, string>,
  ): Promise<{ value: unknown }>;
  trackEvent(event: string, opts: { identifier: string; value?: number }): void;
  flushEvents(): Promise<void>;
}

export interface Referee {
  assign(replication: Replication, runId: string, traits: Record<string, string>): Promise<Arm>;
  report(
    replication: Replication,
    runId: string,
    verdict: OracleVerdict,
    agent: Pick<AgentResult, "tokens" | "durationMs" | "toolErrors"> | null,
  ): Promise<void>;
}

/** Flagsmith Cloud as the referee: it assigns every run's arm and computes the result; we only send outcomes. */
export function createReferee(clients: Record<Replication, RefereeClient>): Referee {
  return {
    async assign(replication, runId, traits) {
      const flag = await clients[replication].getExperimentFlag(PROTOCOL_FLAG, runId, traits);
      return flag.value === VERIFY_VALUE ? "verify" : "official";
    },
    async report(replication, runId, verdict, agent) {
      const c = clients[replication];
      const track = (event: string, value?: number) =>
        c.trackEvent(event, value === undefined ? { identifier: runId } : { identifier: runId, value });
      if (verdict.trustworthy) track(EVENTS.trustworthy);
      if (verdict.wired) track(EVENTS.wired);
      if (verdict.syntheticWinner) track(EVENTS.syntheticWinner);
      track(EVENTS.tokens, agent?.tokens ?? 0);
      track(EVENTS.minutes, Math.round(((agent?.durationMs ?? 0) / 60_000) * 100) / 100);
      track(EVENTS.toolErrors, agent?.toolErrors ?? 0);
      await c.flushEvents();
    },
  };
}

/** Real clients: one server-side key per replication environment (env FLAGSMITH_REFEREE_KEY_CLAUDE_CODE / _OPEN_MODEL). */
export function refereeFromEnv(env = process.env): Referee {
  const make = (name: string): RefereeClient => {
    const key = env[name];
    if (!key) throw new Error(`${name} is not set`);
    return new Flagsmith({ environmentKey: key, enableEvents: true }) as unknown as RefereeClient;
  };
  return createReferee({
    "claude-code": make("FLAGSMITH_REFEREE_KEY_CLAUDE_CODE"),
    "open-model": make("FLAGSMITH_REFEREE_KEY_OPEN_MODEL"),
  });
}
