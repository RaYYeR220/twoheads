import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ApprovalStore, FlagsmithAdmin } from "@twoheads/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerTools } from "../src/tools.ts";

const fx = JSON.parse(
  readFileSync(new URL("../../core/test/fixtures/r10/snapshot.json", import.meta.url), "utf8"),
);

function flagsmithStub() {
  const calls: { method: string; path: string; body: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const path = new URL(url).pathname;
      const method = init?.method ?? "GET";
      calls.push({ method, path, body: init?.body ? JSON.parse(String(init.body)) : null });
      const body = path.endsWith("/experiments/")
        ? { results: [fx.experiment] }
        : path.endsWith("/experiments/2/") && method === "GET"
          ? fx.experiment
          : path.endsWith("/experiment-metrics/")
            ? fx.metrics
            : path.endsWith("/experiments/2/results/")
              ? fx.results
              : { ok: true };
      return new Response(JSON.stringify(body), { status: 200 });
    }),
  );
  return calls;
}

async function connect() {
  const approvals = new ApprovalStore(join(mkdtempSync(join(tmpdir(), "th-mcp-")), "approvals.json"));
  const server = new McpServer({ name: "twoheads", version: "test" });
  registerTools(server, {
    admin: new FlagsmithAdmin({ baseUrl: "http://flagsmith.test", apiKey: "k" }),
    approvals,
    approveHint: (id) => `twoheads approve ${id}`,
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "agent", version: "test" });
  await Promise.all([server.connect(a), client.connect(b)]);
  const call = async (name: string, args: Record<string, unknown>) => {
    const res = (await client.callTool({ name, arguments: args })) as {
      content: { text: string }[];
      structuredContent?: Record<string, unknown>;
    };
    return { text: res.content[0]?.text ?? "", data: res.structuredContent };
  };
  return { call, approvals, client };
}

const card = {
  hypothesis: "Changing the checkout copy raises completed purchases.",
  primaryMetric: "purchase (occurrence, increase)",
  guardrails: [],
  sampleSizePerArm: 1353,
  decisionRule: "Ship only at chance to win >= 95% after 1353 per arm.",
};

afterEach(() => vi.unstubAllGlobals());

describe("MCP tools", () => {
  it("lists exactly the tools an agent gets", async () => {
    flagsmithStub();
    const { client } = await connect();
    const names = (await client.listTools()).tools.map((t) => t.name).sort();
    expect(names).toEqual([
      "check_experiment",
      "execute_approved_change",
      "list_pending_approvals",
      "propose_lifecycle_change",
      "refresh_results",
    ]);
  });

  it("check_experiment reports the invented winner", async () => {
    flagsmithStub();
    const { call } = await connect();
    const res = await call("check_experiment", {
      env_key: "ENV_KEY",
      flag: "checkout_button_copy",
      synthetic: true,
    });
    expect(res.data?.ok).toBe(false);
    expect(res.data?.failed).toContain("synthetic-winner");
  });

  it("starts an experiment only after a person approves, once", async () => {
    const calls = flagsmithStub();
    const { call, approvals } = await connect();
    const proposed = await call("propose_lifecycle_change", {
      env_key: "ENV_KEY",
      experiment_id: 2,
      action: "start",
      card,
      memo: "twoheads check passes",
    });
    const id = String(proposed.data?.approval_id);
    expect(proposed.text).toContain("Nothing has changed yet");

    const early = await call("execute_approved_change", { approval_id: id });
    expect(early.text).toMatch(/Refused: not approved/);
    expect(calls.some((c) => c.path.endsWith("/start/"))).toBe(false);

    approvals.approve(id, "yehor (cli, tty)");
    const done = await call("execute_approved_change", { approval_id: id });
    expect(done.text).toContain("started");
    const patch = calls.find((c) => c.method === "PATCH");
    expect(String((patch?.body as { hypothesis: string }).hypothesis)).toContain(
      "approved by yehor (cli, tty)",
    );
    expect(calls.filter((c) => c.path.endsWith("/start/"))).toHaveLength(1);

    const again = await call("execute_approved_change", { approval_id: id });
    expect(again.text).toMatch(/already used/);
    expect(calls.filter((c) => c.path.endsWith("/start/"))).toHaveLength(1);
  });

  it("completes with the approved variant's option id", async () => {
    const calls = flagsmithStub();
    const { call, approvals } = await connect();
    const proposed = await call("propose_lifecycle_change", {
      env_key: "ENV_KEY",
      experiment_id: 2,
      action: "complete",
      rollout: { decision: "variant", variant_key: "buy_now" },
      card,
      memo: "decision rule met",
    });
    approvals.approve(String(proposed.data?.approval_id), "p");
    await call("execute_approved_change", { approval_id: String(proposed.data?.approval_id) });
    const complete = calls.find((c) => c.path.endsWith("/complete/"));
    expect(complete?.body).toEqual({ rollout_decision: "variant", rollout_variant: 2 });
  });
});
