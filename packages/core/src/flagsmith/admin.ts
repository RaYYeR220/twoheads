import type { RolloutDecision } from "./types.ts";

export class FlagsmithApiError extends Error {
  readonly status: number;
  readonly method: string;
  readonly path: string;
  readonly detail: string;

  constructor(status: number, method: string, path: string, detail: string) {
    super(`Flagsmith ${method} ${path} failed with ${status}: ${detail}`);
    this.name = "FlagsmithApiError";
    this.status = status;
    this.method = method;
    this.path = path;
    this.detail = detail;
  }
}

export interface FlagsmithAdminOptions {
  /** e.g. https://api.flagsmith.com or http://localhost:8000 */
  baseUrl: string;
  apiKey: string;
  /** "Api-Key" for organisation API keys (default), "Token" for user tokens. */
  authScheme?: "Api-Key" | "Token";
}

type Json = Record<string, unknown>;

/** One URL path segment, always encoded: ids and keys can never add path components. */
const seg = (v: string | number) => encodeURIComponent(String(v));

/** Shape of a Flagsmith environment key (client-side) or server-side key. */
export const ENV_KEY_PATTERN = /^[A-Za-z0-9_.-]{1,64}$/;
interface Page<T> {
  results: T[];
}

/** Thin client over the Flagsmith Admin API (only what Twoheads needs). */
export class FlagsmithAdmin {
  readonly baseUrl: string;
  readonly #auth: string;

  constructor(opts: FlagsmithAdminOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.#auth = `${opts.authScheme ?? "Api-Key"} ${opts.apiKey}`;
  }

  async request<T = Json>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<{ status: number; data: T }> {
    const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
      method,
      headers: { authorization: this.#auth, "content-type": "application/json", accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) throw new FlagsmithApiError(res.status, method, path, text.slice(0, 300));
    return { status: res.status, data: (text ? JSON.parse(text) : null) as T };
  }

  async #get<T = Json>(path: string): Promise<T> {
    return (await this.request<T>("GET", path)).data;
  }

  async #post<T = Json>(path: string, body?: unknown): Promise<T> {
    return (await this.request<T>("POST", path, body ?? {})).data;
  }

  // organisations / projects / environments
  listOrganisations() {
    return this.#get<Page<Json>>("/organisations/");
  }
  createOrganisation(name: string) {
    return this.#post<{ id: number; name: string }>("/organisations/", { name });
  }
  createProject(name: string, organisation: number) {
    return this.#post<{ id: number; name: string }>("/projects/", { name, organisation });
  }
  createEnvironment(name: string, project: number) {
    return this.#post<{ id: number; api_key: string; name: string }>("/environments/", { name, project });
  }
  createMasterKey(organisation: number, name: string) {
    return this.#post<{ key: string; prefix: string }>(
      `/organisations/${seg(organisation)}/master-api-keys/`,
      {
        name,
        is_admin: true,
      },
    );
  }
  createServerKey(envKey: string, name: string) {
    return this.#post<{ key: string; name: string }>(`/environments/${seg(envKey)}/api-keys/`, { name });
  }
  connectDbWarehouse(envKey: string) {
    return this.#post<{ id: number; status: string }>(`/environments/${seg(envKey)}/warehouse-connections/`, {
      warehouse_type: "postgres",
      config: { source: "flagsmith_database" },
    });
  }

  // experiments
  listExperiments(envKey: string) {
    return this.#get<Page<Json>>(`/environments/${seg(envKey)}/experiments/`);
  }
  getExperiment(envKey: string, id: number) {
    return this.#get<Json>(`/environments/${seg(envKey)}/experiments/${seg(id)}/`);
  }
  listMetrics(envKey: string) {
    return this.#get<Page<Json>>(`/environments/${seg(envKey)}/experiment-metrics/`);
  }
  getResults(envKey: string, id: number) {
    return this.#get<{ results: Json | null }>(
      `/environments/${seg(envKey)}/experiments/${seg(id)}/results/`,
    );
  }
  async refreshResults(envKey: string, id: number): Promise<"accepted" | "throttled" | "not_allowed"> {
    try {
      await this.#post(`/environments/${seg(envKey)}/experiments/${seg(id)}/results/refresh/`);
      return "accepted";
    } catch (e) {
      if (e instanceof FlagsmithApiError && e.status === 429) return "throttled";
      if (e instanceof FlagsmithApiError && e.status === 400) return "not_allowed";
      throw e;
    }
  }
  start(envKey: string, id: number) {
    return this.#post<Json>(`/environments/${seg(envKey)}/experiments/${seg(id)}/start/`);
  }
  pause(envKey: string, id: number) {
    return this.#post<Json>(`/environments/${seg(envKey)}/experiments/${seg(id)}/pause/`);
  }
  complete(envKey: string, id: number, decision: RolloutDecision) {
    return this.#post<Json>(`/environments/${seg(envKey)}/experiments/${seg(id)}/complete/`, decision);
  }
  updateHypothesis(envKey: string, id: number, hypothesis: string) {
    return this.request<Json>("PATCH", `/environments/${seg(envKey)}/experiments/${seg(id)}/`, {
      hypothesis,
    });
  }
}
