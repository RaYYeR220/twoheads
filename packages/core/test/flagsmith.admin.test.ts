import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FlagsmithAdmin, FlagsmithApiError, identityFlags, loadSnapshot } from "../src/flagsmith/index.ts";

const fixture = (run: string) =>
  JSON.parse(readFileSync(new URL(`./fixtures/${run}/snapshot.json`, import.meta.url), "utf8"));

const SECRET = "ser.super-secret-admin-key";

function serve(routes: Record<string, { status?: number; body: unknown }>) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      const path = new URL(url).pathname;
      const route = routes[`${init?.method ?? "GET"} ${path}`];
      if (!route) return new Response(JSON.stringify({ detail: "Not found." }), { status: 404 });
      return new Response(route.body === undefined ? null : JSON.stringify(route.body), {
        status: route.status ?? 200,
        headers: { "content-type": "application/json" },
      });
    }),
  );
  return calls;
}

function snapshotRoutes(run: string) {
  const f = fixture(run);
  const id = f.experiment.id;
  return {
    [`GET /api/v1/environments/ENV_KEY/experiments/${id}/`]: { body: f.experiment },
    "GET /api/v1/environments/ENV_KEY/experiment-metrics/": { body: f.metrics },
    [`GET /api/v1/environments/ENV_KEY/experiments/${id}/results/`]: { body: f.results },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("loadSnapshot", () => {
  it("builds a snapshot from a real run with an invented winner", async () => {
    serve(snapshotRoutes("r8"));
    const admin = new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: SECRET });
    const snap = await loadSnapshot(admin, "ENV_KEY", 1);
    expect(snap.experiment.status).toBe("running");
    expect(snap.feature).toMatchObject({
      name: "checkout_button_copy",
      type: "MULTIVARIATE",
      controlValue: "control",
    });
    expect(snap.variants).toEqual([{ optionId: 1, key: "buy_now", value: "buy_now" }]);
    expect(snap.split).toEqual({ control: 0.5, buy_now: 0.5 });
    expect(snap.metrics).toEqual([
      {
        id: 1,
        name: "Completed purchases",
        event: "purchase",
        aggregation: "occurrence",
        expectedDirection: "increase",
      },
    ]);
    expect(snap.results?.srmPValue).toBeNull();
    expect(snap.results?.exposures).toEqual({ control: 159, buy_now: 141 });
    expect(snap.results?.metrics[0]?.variants.buy_now).toEqual({ n: 141, sum: 63, sumSquares: 63 });
    expect(snap.results?.metrics[0]?.inference.buy_now?.chanceToWin).toBeCloseTo(0.99156, 4);
  });

  it("returns results null before the first refresh", async () => {
    const routes = snapshotRoutes("r10");
    routes["GET /api/v1/environments/ENV_KEY/experiments/2/results/"] = { body: { results: null } };
    serve(routes);
    const admin = new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: SECRET });
    const snap = await loadSnapshot(admin, "ENV_KEY", 2);
    expect(snap.results).toBeNull();
  });
});

describe("FlagsmithAdmin", () => {
  it("authenticates with an Api-Key header by default and a Token header on request", async () => {
    const calls = serve({ "GET /api/v1/organisations/": { body: { results: [] } } });
    await new FlagsmithAdmin({ baseUrl: "http://flagsmith.test/", apiKey: SECRET }).listOrganisations();
    await new FlagsmithAdmin({
      baseUrl: "http://flagsmith.test",
      apiKey: "tok",
      authScheme: "Token",
    }).listOrganisations();
    expect(new Headers(calls[0]?.init?.headers).get("authorization")).toBe(`Api-Key ${SECRET}`);
    expect(new Headers(calls[1]?.init?.headers).get("authorization")).toBe("Token tok");
    expect(calls[0]?.url).toBe("http://flagsmith.test/api/v1/organisations/");
  });

  it("maps the refresh responses", async () => {
    const base = "/api/v1/environments/ENV_KEY/experiments/1/results/refresh/";
    const admin = new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: SECRET });
    serve({ [`POST ${base}`]: { status: 202, body: {} } });
    expect(await admin.refreshResults("ENV_KEY", 1)).toBe("accepted");
    serve({ [`POST ${base}`]: { status: 429, body: { detail: "Request was throttled." } } });
    expect(await admin.refreshResults("ENV_KEY", 1)).toBe("throttled");
    serve({ [`POST ${base}`]: { status: 400, body: { detail: "Not running." } } });
    expect(await admin.refreshResults("ENV_KEY", 1)).toBe("not_allowed");
  });

  it("never puts the key in an error", async () => {
    serve({});
    const admin = new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: SECRET });
    const err = await admin.getExperiment("ENV_KEY", 99).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(FlagsmithApiError);
    expect((err as FlagsmithApiError).status).toBe(404);
    expect(String(err)).not.toContain(SECRET);
    expect(JSON.stringify(err)).not.toContain(SECRET);
  });

  it("sends the rollout decision when completing", async () => {
    const calls = serve({
      "POST /api/v1/environments/ENV_KEY/experiments/1/complete/": { body: { status: "completed" } },
    });
    const admin = new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: SECRET });
    await admin.complete("ENV_KEY", 1, { rollout_decision: "variant", rollout_variant: 7 });
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({
      rollout_decision: "variant",
      rollout_variant: 7,
    });
  });
});

describe("identityFlags", () => {
  it("returns the flags an identity is served", async () => {
    const calls = serve({
      "POST /api/v1/identities/": {
        body: {
          flags: [
            { feature: { name: "checkout_button_copy" }, enabled: true, feature_state_value: "buy_now" },
            { feature: { name: "other" }, enabled: false, feature_state_value: null },
          ],
        },
      },
    });
    const flags = await identityFlags({
      baseUrl: "http://flagsmith.test",
      envKey: "client-key",
      identifier: "v-1",
    });
    expect(flags.checkout_button_copy).toEqual({ enabled: true, value: "buy_now" });
    expect(flags.other).toEqual({ enabled: false, value: null });
    expect(new Headers(calls[0]?.init?.headers).get("x-environment-key")).toBe("client-key");
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({ identifier: "v-1", traits: [] });
  });
});
