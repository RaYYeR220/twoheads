import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FlagsmithAdmin, loadSnapshot } from "@twoheads/core";
import type { Replication } from "./agents.ts";
import { type DemoQueue, startApi } from "./api.ts";
import { paths } from "./config.ts";
import { assess } from "./decision.ts";
import type { OracleBrowser } from "./oracle/browser.ts";
import type { Arm } from "./prompt.ts";
import { runOne } from "./run.ts";
import { Store } from "./store.ts";
import { loadTasks } from "./tasks/index.ts";

export const DEMO_LIMITS = { perClientPerHour: 3, perDay: 40, budgetUsd: 5 };

/** Judge-fired runs: open-model only, one at a time, capped per client, per day and in dollars. Never part of the study. */
export function demoQueue(opts: {
  store: Store;
  adminToken: string;
  oracle: () => OracleBrowser;
  now?: () => number;
  run?: typeof runOne;
}): DemoQueue {
  const now = opts.now ?? Date.now;
  const run = opts.run ?? runOne;
  const byClient = new Map<string, number[]>();
  let running = false;
  const tasks = loadTasks();
  return {
    enqueue(arm: Arm, taskId: string | null, client: string) {
      const t = now();
      for (const [k, v] of byClient) if (v.every((x) => t - x >= 3_600_000)) byClient.delete(k);
      const recent = (byClient.get(client) ?? []).filter((x) => t - x < 3_600_000);
      const today = opts.store.list().filter((r) => t - Date.parse(r.createdAt) < 86_400_000).length;
      const spent = opts.store.list().reduce((s, r) => s + (r.record?.agent?.costUsd ?? 0), 0);
      if (running)
        return {
          refused: "A demo run is already going; watch it in the Lab and try again when it finishes.",
        };
      if (recent.length >= DEMO_LIMITS.perClientPerHour)
        return { refused: "Three demo runs per hour per visitor." };
      if (today >= DEMO_LIMITS.perDay) return { refused: "Today's demo runs are used up." };
      if (spent >= DEMO_LIMITS.budgetUsd) return { refused: "The demo budget is spent." };
      const task = tasks.find((x) => x.id === taskId) ?? tasks[Math.floor(t / 1000) % tasks.length];
      if (!task) return { refused: "No task." };
      const id = `demo-${String(opts.store.nextSeq("open-model")).padStart(4, "0")}`;
      opts.store.create({ id, replication: "open-model", task: task.id, mode: "main" });
      opts.store.assign(id, arm);
      byClient.set(client, [...recent, t]);
      running = true;
      void run({
        runId: id,
        replication: "open-model",
        task,
        arm,
        adminToken: opts.adminToken,
        oracle: opts.oracle(),
      })
        .then((rec) => {
          opts.store.score(id, rec);
          opts.store.reported(id);
        })
        .catch(() => opts.store.hold(id))
        .finally(() => {
          running = false;
        });
      return { id };
    },
  };
}

export interface RefereeFile {
  baseUrl: string;
  experiments: Partial<Record<Replication, { envKey: string; experimentId: number; label: string }>>;
}

/**
 * Every five minutes: ask Flagsmith to recompute each study experiment, read it, apply the
 * pre-registered rule, and publish the result for the Lab. A stop (SRM or a guardrail) pauses the
 * experiment; resuming or completing it needs a person.
 */
export async function watchOnce(adminKey: string, file = join(paths.runs, "..", "referee.json")) {
  if (!existsSync(file)) return;
  const ref = JSON.parse(readFileSync(file, "utf8")) as RefereeFile;
  const admin = new FlagsmithAdmin({ baseUrl: ref.baseUrl, apiKey: adminKey });
  const out: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const [rep, exp] of Object.entries(ref.experiments)) {
    if (!exp) continue;
    const refresh = await admin
      .refreshResults(exp.envKey, exp.experimentId)
      .catch((e: Error) => `error: ${e.message}`);
    const snap = await loadSnapshot(admin, exp.envKey, exp.experimentId);
    const assessment = assess(snap);
    let action: string | null = null;
    if (assessment.decision === "stop" && snap.experiment.status === "running") {
      await admin.pause(exp.envKey, exp.experimentId);
      action = `paused: ${assessment.reason}`;
    }
    out[rep] = {
      label: exp.label,
      experimentId: exp.experimentId,
      status: action ? "paused" : snap.experiment.status,
      refresh,
      asOf: snap.results?.asOf ?? null,
      engineSrm: snap.results?.srmPValue ?? null,
      assessment,
      action,
      results: snap.results,
    };
  }
  writeFileSync(join(paths.runs, "..", "study.json"), JSON.stringify(out, null, 2));
}

export function startDaemon(opts: {
  adminToken: string;
  oracle: () => OracleBrowser;
  port: number;
  allowedOrigins: string[];
  refereeAdminKey: string | null;
}) {
  const store = new Store(paths.db);
  const demoStore = new Store(join(paths.runs, "..", "demo.sqlite"));
  const api = startApi({
    store,
    demoStore,
    demo: demoQueue({ store: demoStore, adminToken: opts.adminToken, oracle: opts.oracle }),
    allowedOrigins: opts.allowedOrigins,
    port: opts.port,
  });
  const key = opts.refereeAdminKey;
  const tick = () => key && watchOnce(key).catch((e: Error) => console.error("watch:", e.message));
  void tick();
  const timer = setInterval(tick, 5 * 60_000 + 5_000);
  return { api, stop: () => clearInterval(timer) };
}
