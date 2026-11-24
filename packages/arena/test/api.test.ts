import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { clientAddress, type DemoQueue, redact, runSummary, startApi, summary } from "../src/api.ts";
import type { OracleVerdict } from "../src/oracle/types.ts";
import type { RunRecord } from "../src/run.ts";
import { Store } from "../src/store.ts";

const verdict = (cls: OracleVerdict["class"], trustworthy: boolean): OracleVerdict => ({
  trustworthy,
  wired: trustworthy,
  distinctArms: true,
  syntheticWinner: cls === "synthetic_winner",
  class: cls,
  details: { visitsOk: 40, visitsTotal: 40, armsSeen: {}, problems: {}, visits: [] },
});

function seeded() {
  const store = new Store(":memory:");
  const add = (
    id: string,
    arm: "official" | "verify",
    cls: OracleVerdict["class"],
    ok: boolean,
    status: "reported" | "held" = "reported",
  ) => {
    store.create({ id, replication: "open-model", task: "flaskr", mode: "main" });
    store.assign(id, arm);
    const rec: RunRecord = {
      runId: id,
      replication: "open-model",
      task: "flaskr",
      arm,
      startedAt: "",
      finishedAt: "",
      agent: { exitCode: 0, timedOut: false, durationMs: 90_000, tokens: 5, costUsd: 0.01, toolErrors: 0 },
      verdict: verdict(cls, ok),
    };
    store.score(id, rec);
    if (status === "held") store.hold(id);
    else store.reported(id);
  };
  add("om-0001", "official", "synthetic_winner", false);
  add("om-0002", "verify", "ok", true);
  add("om-0003", "official", "ok", true);
  add("om-0004", "verify", "oracle_error", false, "held");
  return store;
}

let close: (() => void) | null = null;
afterEach(() => close?.());

describe("api", () => {
  it("summarises per replication and arm, leaving held runs out", () => {
    expect(summary(seeded())).toEqual({
      "open-model": {
        official: { runs: 2, trustworthy: 1, classes: { synthetic_winner: 1, ok: 1 } },
        verify: { runs: 1, trustworthy: 1, classes: { ok: 1 } },
      },
    });
  });

  it("exposes outcomes, never keys", () => {
    const s = runSummary(seeded().get("om-0001") ?? (null as never));
    expect(Object.keys(s).sort()).toEqual(
      [
        "arm",
        "costUsd",
        "createdAt",
        "id",
        "minutes",
        "mode",
        "replication",
        "status",
        "task",
        "tokens",
        "trustworthy",
        "verdict",
      ].sort(),
    );
    expect(s.minutes).toBe(1.5);
  });

  it("redacts sandbox secrets an agent copied into its diff", () => {
    const key = "Abcdefghijklmnopqrstuvwxyz0123456789XYZ";
    expect(redact(`FLAGSMITH_API_KEY=${key}\nok`, [key])).toBe("FLAGSMITH_API_KEY=[redacted]\nok");
  });

  it("serves runs, rejects bad ids and bad demo requests, and only allows listed origins", async () => {
    const queued: string[] = [];
    const demo: DemoQueue = {
      enqueue(arm) {
        queued.push(arm);
        return queued.length > 1 ? { refused: "one demo run at a time" } : { id: "demo-0001" };
      },
    };
    const server = startApi({
      store: seeded(),
      demoStore: new Store(":memory:"),
      demo,
      allowedOrigins: ["https://lab.example"],
      port: 0,
    });
    close = () => server.close();
    await new Promise((r) => server.once("listening", r));
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    const runs = await fetch(`${base}/api/runs`, { headers: { origin: "https://lab.example" } });
    expect(runs.headers.get("access-control-allow-origin")).toBe("https://lab.example");
    expect((await runs.json()) as unknown[]).toHaveLength(4);
    const other = await fetch(`${base}/api/runs`, { headers: { origin: "https://evil.example" } });
    expect(other.headers.get("access-control-allow-origin")).toBeNull();

    expect((await fetch(`${base}/api/runs/..%2Fsecrets`)).status).toBe(404);
    expect((await fetch(`${base}/api/runs/om-0002`)).status).toBe(200);

    const bad = await fetch(`${base}/api/demo-runs`, {
      method: "POST",
      body: JSON.stringify({ arm: "rm -rf" }),
    });
    expect(bad.status).toBe(400);
    const ok = await fetch(`${base}/api/demo-runs`, {
      method: "POST",
      body: JSON.stringify({ arm: "verify" }),
    });
    expect(ok.status).toBe(202);
    const busy = await fetch(`${base}/api/demo-runs`, {
      method: "POST",
      body: JSON.stringify({ arm: "official" }),
    });
    expect(busy.status).toBe(429);
  });
});

describe("clientAddress", () => {
  const req = (peer: string, xff?: string) =>
    ({ socket: { remoteAddress: peer }, headers: xff ? { "x-forwarded-for": xff } : {} }) as never;
  it("trusts only the entry our own proxy appended", () => {
    expect(clientAddress(req("127.0.0.1", "6.6.6.6, 203.0.113.7"))).toBe("203.0.113.7");
  });
  it("ignores X-Forwarded-For from anyone else", () => {
    expect(clientAddress(req("198.51.100.9", "1.2.3.4"))).toBe("198.51.100.9");
  });
});
