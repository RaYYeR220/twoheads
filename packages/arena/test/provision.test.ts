import { afterEach, describe, expect, it, vi } from "vitest";
import { provisionRun } from "../src/provision.ts";

afterEach(() => vi.unstubAllGlobals());

describe("provisionRun", () => {
  it("creates an organisation, project, environment, warehouse and scoped keys for one run", async () => {
    const calls: { method: string; path: string; body: unknown; auth: string | null }[] = [];
    const reply: Record<string, unknown> = {
      "POST /api/v1/organisations/": { id: 7, name: "org-abc" },
      "POST /api/v1/projects/": { id: 9, name: "run-abc" },
      "POST /api/v1/environments/": { id: 3, api_key: "ClientKey123", name: "Development" },
      "POST /api/v1/environments/ClientKey123/warehouse-connections/": { id: 1, status: "connected" },
      "POST /api/v1/environments/ClientKey123/api-keys/": { key: "ser.ServerKey", name: "server" },
      "POST /api/v1/organisations/7/master-api-keys/": { key: "master.Key", prefix: "master" },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        const path = new URL(url).pathname;
        const key = `${init?.method} ${path}`;
        calls.push({
          method: String(init?.method),
          path,
          body: init?.body ? JSON.parse(String(init.body)) : null,
          auth: new Headers(init?.headers).get("authorization"),
        });
        return new Response(JSON.stringify(reply[key] ?? {}), { status: reply[key] ? 201 : 404 });
      }),
    );
    const sandbox = await provisionRun("abc", "admintoken", "http://arena.test");
    expect(sandbox).toEqual({
      orgId: 7,
      projectId: 9,
      projectName: "run-abc",
      envKey: "ClientKey123",
      serverKey: "ser.ServerKey",
      masterKey: "master.Key",
    });
    expect(calls.every((c) => c.auth === "Token admintoken")).toBe(true);
    expect(calls.find((c) => c.path.endsWith("/warehouse-connections/"))?.body).toEqual({
      warehouse_type: "postgres",
      config: { source: "flagsmith_database" },
    });
  });

  it("refuses a run whose warehouse did not connect", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const path = new URL(url).pathname;
        const body = path.endsWith("/warehouse-connections/")
          ? { id: 1, status: "errored" }
          : { id: 1, api_key: "K", name: "x" };
        return new Response(JSON.stringify(body), { status: 201 });
      }),
    );
    await expect(provisionRun("x", "t", "http://arena.test")).rejects.toThrow(/errored/);
  });
});
