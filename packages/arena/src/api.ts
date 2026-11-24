import { existsSync, lstatSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { join } from "node:path";
import { paths } from "./config.ts";
import type { Arm } from "./prompt.ts";
import type { Store, StoredRun } from "./store.ts";

const RUN_ID = /^[a-z0-9-]{3,64}$/;
const MAX_DIFF_LINES = 400;

/** Public view of a run: outcomes only, never keys. */
export function runSummary(r: StoredRun) {
  const rec = r.record;
  return {
    id: r.id,
    replication: r.replication,
    task: r.task,
    mode: r.mode,
    arm: r.arm,
    status: r.status,
    createdAt: r.createdAt,
    verdict: rec ? rec.verdict.class : null,
    trustworthy: rec ? rec.verdict.trustworthy : null,
    minutes: rec?.agent ? Math.round((rec.agent.durationMs / 60_000) * 10) / 10 : null,
    tokens: rec?.agent?.tokens ?? null,
    costUsd: rec?.agent?.costUsd ?? null,
  };
}

/** Replace every secret the sandbox held, wherever an agent may have copied it. */
export function redact(text: string, secrets: string[]): string {
  let out = text;
  for (const s of secrets) if (s && s.length >= 8) out = out.split(s).join("[redacted]");
  return out;
}

/** Read a run artefact the host wrote; refuse anything that isn't a plain file (e.g. a planted link). */
function readIf(path: string): string | null {
  if (!existsSync(path)) return null;
  const st = lstatSync(path);
  return st.isFile() && !st.isSymbolicLink() ? readFileSync(path, "utf8") : null;
}

export function runDetail(store: Store, id: string, dirName = id) {
  const run = store.get(id);
  if (!run) return null;
  const dir = join(paths.runs, dirName);
  const sandbox = readIf(join(dir, "sandbox.json"));
  const secrets = sandbox
    ? Object.values(JSON.parse(sandbox) as Record<string, unknown>).filter(
        (v): v is string => typeof v === "string" && v.length > 20,
      )
    : [];
  const diff = readIf(join(dir, "agent.diff"));
  const oracle = readIf(join(dir, "oracle.json"));
  const o = oracle ? (JSON.parse(redact(oracle, secrets)) as Record<string, unknown>) : null;
  return {
    ...runSummary(run),
    error: run.record?.error ? redact(run.record.error, secrets) : null,
    agent: run.record?.agent ?? null,
    details: run.record
      ? (JSON.parse(redact(JSON.stringify(run.record.verdict.details), secrets)) as unknown)
      : null,
    experiment: o?.experiment ?? null,
    diff: diff ? redact(diff, secrets).split("\n").slice(0, MAX_DIFF_LINES).join("\n") : null,
    diffTruncated: diff ? diff.split("\n").length > MAX_DIFF_LINES : false,
  };
}

export function summary(store: Store) {
  const out: Record<
    string,
    Record<string, { runs: number; trustworthy: number; classes: Record<string, number> }>
  > = {};
  for (const r of store.list({ mode: "main" })) {
    if (!r.record || !r.arm || r.status === "held") continue;
    const rep = (out[r.replication] ??= {});
    const arm = (rep[r.arm] ??= { runs: 0, trustworthy: 0, classes: {} });
    arm.runs += 1;
    if (r.record.verdict.trustworthy) arm.trustworthy += 1;
    arm.classes[r.record.verdict.class] = (arm.classes[r.record.verdict.class] ?? 0) + 1;
  }
  return out;
}

/**
 * The visitor's address for rate limits. Only our own reverse proxy (on loopback) is trusted: its
 * entry is the right-most one in X-Forwarded-For. Anything a client writes there itself is ignored.
 */
export function clientAddress(req: Pick<IncomingMessage, "headers" | "socket">): string {
  const peer = req.socket.remoteAddress ?? "?";
  const viaProxy = peer === "127.0.0.1" || peer === "::1" || peer === "::ffff:127.0.0.1";
  const xff = req.headers["x-forwarded-for"];
  const chain = (Array.isArray(xff) ? xff.join(",") : (xff ?? ""))
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return viaProxy && chain.length ? (chain.at(-1) as string) : peer;
}

export interface DemoQueue {
  /** Start a capped demo run; returns its id, or the reason it was refused. */
  enqueue(arm: Arm, task: string | null, clientKey: string): { id: string } | { refused: string };
}

export interface ApiOptions {
  store: Store;
  demoStore: Store;
  demo: DemoQueue;
  allowedOrigins: string[];
  port: number;
  host?: string;
}

function send(res: ServerResponse, status: number, body: unknown, origin: string | null) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    ...(origin ? { "access-control-allow-origin": origin, vary: "Origin" } : {}),
  });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage, limit = 4096): Promise<Record<string, unknown>> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > limit) throw new Error("body too large");
    chunks.push(c as Buffer);
  }
  return chunks.length ? (JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>) : {};
}

export function startApi(opts: ApiOptions) {
  const server = createServer(async (req, res) => {
    const reqOrigin = req.headers.origin ?? null;
    const origin = reqOrigin && opts.allowedOrigins.includes(reqOrigin) ? reqOrigin : null;
    try {
      const url = new URL(req.url ?? "/", "http://api.local");
      const parts = url.pathname.split("/").filter(Boolean);
      if (req.method === "OPTIONS") {
        res.writeHead(204, {
          ...(origin
            ? {
                "access-control-allow-origin": origin,
                "access-control-allow-methods": "GET,POST",
                "access-control-allow-headers": "content-type",
              }
            : {}),
        });
        res.end();
        return;
      }
      if (req.method === "GET" && url.pathname === "/api/health") return send(res, 200, { ok: true }, origin);
      if (req.method === "GET" && url.pathname === "/api/summary")
        return send(res, 200, summary(opts.store), origin);
      if (req.method === "GET" && url.pathname === "/api/study") {
        const study = readIf(join(paths.runs, "..", "study.json"));
        return send(res, 200, study ? JSON.parse(study) : { status: "not started" }, origin);
      }
      if (req.method === "GET" && url.pathname === "/api/runs") {
        const which = url.searchParams.get("mode") === "demo" ? opts.demoStore : opts.store;
        const runs = which.list().map(runSummary).reverse();
        return send(
          res,
          200,
          runs.slice(0, Math.min(500, Number(url.searchParams.get("limit") ?? 200))),
          origin,
        );
      }
      if (
        req.method === "GET" &&
        parts[0] === "api" &&
        parts[1] === "runs" &&
        parts[2] &&
        RUN_ID.test(parts[2])
      ) {
        const id = parts[2];
        const demo = id.startsWith("demo-");
        const detail = runDetail(demo ? opts.demoStore : opts.store, id);
        return detail ? send(res, 200, detail, origin) : send(res, 404, { error: "no such run" }, origin);
      }
      if (req.method === "POST" && url.pathname === "/api/demo-runs") {
        const body = await readJson(req);
        const arm = body.arm === "verify" ? "verify" : body.arm === "official" ? "official" : null;
        if (!arm) return send(res, 400, { error: "arm must be official or verify" }, origin);
        const task = typeof body.task === "string" && /^[a-z0-9-]{2,40}$/.test(body.task) ? body.task : null;
        const client = clientAddress(req);
        const r = opts.demo.enqueue(arm, task, client);
        return "refused" in r ? send(res, 429, { error: r.refused }, origin) : send(res, 202, r, origin);
      }
      send(res, 404, { error: "not found" }, origin);
    } catch (e) {
      send(res, 400, { error: String((e as Error).message).slice(0, 200) }, origin);
    }
  });
  server.listen(opts.port, opts.host ?? "127.0.0.1");
  return server;
}
