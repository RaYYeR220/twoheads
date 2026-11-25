import { Flagsmith } from "@flagsmith/nodejs";
import { srmPValue } from "@twoheads/core";
import { PROTOCOL_FLAG, VERIFY_VALUE } from "./referee.ts";

export interface AssignmentCheck {
  identities: number;
  official: number;
  verify: number;
  srmP: number | null;
  stable: boolean;
  passed: boolean;
}

/**
 * The A/A for the study's randomisation: send N fresh identities through the same flag in an A/A
 * experiment and check Flagsmith splits them 50/50 (sample ratio) and gives each identity the same
 * arm twice. No agent runs, so it costs nothing but API calls.
 */
export async function runAssignmentCheck(opts: {
  environmentKey: string;
  identities: number;
  prefix: string;
  client?: Pick<Flagsmith, "getExperimentFlag" | "close">;
}): Promise<AssignmentCheck> {
  const client = opts.client ?? new Flagsmith({ environmentKey: opts.environmentKey, enableEvents: true });
  let official = 0;
  let verify = 0;
  let stable = true;
  try {
    for (let i = 0; i < opts.identities; i++) {
      const id = `${opts.prefix}-${i}`;
      const first = (await client.getExperimentFlag(PROTOCOL_FLAG, id)).value;
      const again = (await client.getExperimentFlag(PROTOCOL_FLAG, id)).value;
      if (first !== again) stable = false;
      if (first === VERIFY_VALUE) verify++;
      else official++;
    }
  } finally {
    await client.close();
  }
  const srmP = srmPValue([official, verify], [0.5, 0.5]);
  return {
    identities: opts.identities,
    official,
    verify,
    srmP,
    stable,
    passed: stable && srmP !== null && srmP >= 0.001,
  };
}

/** The A/A lives in its own environment of the referee project, so it never shares data with a replication. */
export async function ensureAssignmentExperiment(opts: {
  baseUrl: string;
  adminKey: string;
  projectId: number;
  featureId: number;
  verifyOptionId: number;
}): Promise<{ envKey: string; serverKey: string; experimentId: number }> {
  const { FlagsmithAdmin } = await import("@twoheads/core");
  const admin = new FlagsmithAdmin({ baseUrl: opts.baseUrl, apiKey: opts.adminKey });
  const envs = (
    await admin.request<
      { results: { name: string; api_key: string }[] } | { name: string; api_key: string }[]
    >("GET", `/environments/?project=${opts.projectId}`)
  ).data;
  const list = Array.isArray(envs) ? envs : envs.results;
  const env =
    list.find((e) => e.name === "aa-check") ?? (await admin.createEnvironment("aa-check", opts.projectId));
  const metrics = (await admin.listMetrics(env.api_key)).results as { id: number; name: string }[];
  const metric =
    metrics.find((m) => m.name === "aa_visit") ??
    (
      await admin.request<{ id: number; name: string }>(
        "POST",
        `/environments/${env.api_key}/experiment-metrics/`,
        {
          name: "aa_visit",
          aggregation: "occurrence",
          direction: "informational",
          definition: { version: 1, event: "aa_visit" },
        },
      )
    ).data;
  const existing = (await admin.listExperiments(env.api_key)).results as { id: number; status: string }[];
  const live = existing.find((e) => e.status !== "completed");
  const experimentId =
    live?.id ??
    (
      await admin.request<{ id: number }>("POST", `/environments/${env.api_key}/experiments/`, {
        feature: opts.featureId,
        name: "A/A: assignment check",
        hypothesis:
          "Same flag, no treatment: Flagsmith should split identities 50/50 and keep each identity in one arm.",
        metrics: [{ metric: metric.id, expected_direction: "increase" }],
        experiment_rollout: {
          enabled: true,
          rollout_percentage: 100,
          feature_state_value: { type: "string", value: "official" },
          multivariate_feature_state_values: [
            { multivariate_feature_option: opts.verifyOptionId, percentage_allocation: 50 },
          ],
        },
      })
    ).data.id;
  const server = await admin.createServerKey(env.api_key, "assignment check");
  return { envKey: env.api_key, serverKey: server.key, experimentId };
}
