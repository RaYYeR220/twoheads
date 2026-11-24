import { FlagsmithAdmin } from "@twoheads/core";
import type { Replication } from "./agents.ts";
import { EVENTS, PROTOCOL_FLAG, VERIFY_VALUE } from "./referee.ts";

/** The metrics the study reports on, created in each replication environment. */
export const STUDY_METRICS = [
  {
    key: "trustworthy",
    event: EVENTS.trustworthy,
    aggregation: "occurrence",
    direction: "up",
    expected: "increase",
  },
  { key: "tokens", event: EVENTS.tokens, aggregation: "mean", direction: "down", expected: "not_increase" },
  { key: "minutes", event: EVENTS.minutes, aggregation: "mean", direction: "down", expected: "not_increase" },
  { key: "wired", event: EVENTS.wired, aggregation: "occurrence", direction: "up", expected: null },
  {
    key: "syntheticWinner",
    event: EVENTS.syntheticWinner,
    aggregation: "occurrence",
    direction: "down",
    expected: null,
  },
  { key: "toolErrors", event: EVENTS.toolErrors, aggregation: "mean", direction: "down", expected: null },
] as const;

export const REPLICATIONS: Replication[] = ["claude-code", "open-model"];

export interface RefereeLayout {
  projectId: number;
  featureId: number;
  verifyOptionId: number;
  environments: Record<Replication, { envKey: string; serverKey: string; metricIds: Record<string, number> }>;
}

type Json = Record<string, unknown>;

/**
 * Create (idempotently, by name) the referee project: the `setup_protocol` multivariate flag with
 * control value "official" and one keyed variant "verify", one environment per replication, the
 * study metrics, a server-side key per environment, and a warehouse connection.
 */
export async function setupReferee(opts: {
  baseUrl: string;
  adminKey: string;
  organisationId: number;
  warehouse: { warehouse_type: string; config: Record<string, unknown> };
}): Promise<RefereeLayout> {
  const admin = new FlagsmithAdmin({ baseUrl: opts.baseUrl, apiKey: opts.adminKey });
  const get = async <T>(path: string) => (await admin.request<T>("GET", path)).data;
  const post = async <T>(path: string, body: unknown) => (await admin.request<T>("POST", path, body)).data;

  const projects = await get<Json[] | { results: Json[] }>(`/projects/?organisation=${opts.organisationId}`);
  const list = Array.isArray(projects) ? projects : projects.results;
  const project =
    (list.find((p) => p.name === "Twoheads") as { id: number } | undefined) ??
    (await post<{ id: number }>("/projects/", { name: "Twoheads", organisation: opts.organisationId }));

  const features = (
    await get<{ results: Json[] }>(`/projects/${project.id}/features/?search=${PROTOCOL_FLAG}`)
  ).results;
  const feature =
    (features.find((f) => f.name === PROTOCOL_FLAG) as { id: number } | undefined) ??
    (await post<{ id: number }>(`/projects/${project.id}/features/`, {
      name: PROTOCOL_FLAG,
      type: "MULTIVARIATE",
      initial_value: "official",
      default_enabled: true,
      description:
        "Which set-up prompt a coding-agent run gets: Flagsmith's official prompt, or the same plus the Twoheads verify step.",
    }));
  const options = await get<Json[] | { results: Json[] }>(
    `/projects/${project.id}/features/${feature.id}/mv-options/`,
  );
  const optList = Array.isArray(options) ? options : options.results;
  const verify =
    (optList.find((o) => o.key === VERIFY_VALUE) as { id: number } | undefined) ??
    (await post<{ id: number }>(`/projects/${project.id}/features/${feature.id}/mv-options/`, {
      feature: feature.id,
      type: "unicode",
      string_value: VERIFY_VALUE,
      key: VERIFY_VALUE,
      default_percentage_allocation: 0,
    }));

  const envs = await get<Json[] | { results: Json[] }>(`/environments/?project=${project.id}`);
  const envList = Array.isArray(envs) ? envs : envs.results;
  const environments = {} as RefereeLayout["environments"];
  for (const rep of REPLICATIONS) {
    const env =
      (envList.find((e) => e.name === rep) as { api_key: string } | undefined) ??
      (await post<{ api_key: string }>("/environments/", { name: rep, project: project.id }));
    const conns = await get<Json[] | { results: Json[] }>(
      `/environments/${env.api_key}/warehouse-connections/`,
    );
    if (!(Array.isArray(conns) ? conns : conns.results).length)
      await post(`/environments/${env.api_key}/warehouse-connections/`, opts.warehouse);
    const existing = (await admin.listMetrics(env.api_key)).results;
    const metricIds: Record<string, number> = {};
    for (const m of STUDY_METRICS) {
      const found = existing.find((x) => x.name === m.event) as { id: number } | undefined;
      metricIds[m.key] =
        found?.id ??
        (
          await post<{ id: number }>(`/environments/${env.api_key}/experiment-metrics/`, {
            name: m.event,
            aggregation: m.aggregation,
            direction: m.direction,
            definition: { version: 1, event: m.event },
          })
        ).id;
    }
    const server = await post<{ key: string }>(`/environments/${env.api_key}/api-keys/`, {
      name: "arena orchestrator",
    });
    environments[rep] = { envKey: env.api_key, serverKey: server.key, metricIds };
  }
  return { projectId: project.id, featureId: feature.id, verifyOptionId: verify.id, environments };
}

/** Create (not start) one experiment on setup_protocol in an environment: 50/50, the study metrics attached. */
export async function createStudyExperiment(opts: {
  baseUrl: string;
  adminKey: string;
  layout: RefereeLayout;
  replication: Replication;
  name: string;
  hypothesis: string;
}): Promise<number> {
  const admin = new FlagsmithAdmin({ baseUrl: opts.baseUrl, apiKey: opts.adminKey });
  const env = opts.layout.environments[opts.replication];
  const res = await admin.request<{ id: number }>("POST", `/environments/${env.envKey}/experiments/`, {
    feature: opts.layout.featureId,
    name: opts.name,
    hypothesis: opts.hypothesis,
    metrics: STUDY_METRICS.filter((m) => m.expected).map((m) => ({
      metric: env.metricIds[m.key],
      expected_direction: m.expected,
    })),
    experiment_rollout: {
      enabled: true,
      rollout_percentage: 100,
      feature_state_value: { type: "string", value: "official" },
      multivariate_feature_state_values: [
        { multivariate_feature_option: opts.layout.verifyOptionId, percentage_allocation: 50 },
      ],
    },
  });
  return res.data.id;
}
