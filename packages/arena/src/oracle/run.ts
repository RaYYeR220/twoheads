import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ExperimentSnapshot, FlagsmithAdmin, identityFlags, loadSnapshot } from "@twoheads/core";
import type { Browser } from "playwright";
import { ARENA_URL } from "../config.ts";
import type { RunSandbox } from "../provision.ts";
import { drivers, readTarget, type TaskCard } from "../tasks/index.ts";
import { confine } from "./confine.ts";
import { eventWatermark, readEvents } from "./events.ts";
import { envContract, serveApp, stopApp } from "./serve.ts";
import type { EventRow, ExperimentInfo, OracleVerdict, Visit } from "./types.ts";
import { scoreRun } from "./verdict.ts";

export const ORACLE_VISITORS = 40;
const SETTLE_MS = 15_000;

export interface OracleRun {
  runId: string;
  card: TaskCard;
  sandbox: RunSandbox;
  /** The agent-modified checkout. */
  workdir: string;
  /** Where the oracle writes its log and report. */
  dir: string;
}

/** Find the experiment on the task's flag (newest wins) and read it. */
async function findExperiment(sandbox: RunSandbox, flag: string): Promise<ExperimentSnapshot | null> {
  const admin = new FlagsmithAdmin({ baseUrl: ARENA_URL, apiKey: sandbox.masterKey });
  const list = (await admin.listExperiments(sandbox.envKey)).results as {
    id: number;
    feature?: { name?: string };
  }[];
  const mine = list.filter((e) => e.feature?.name === flag).sort((a, b) => b.id - a.id)[0];
  return mine ? loadSnapshot(admin, sandbox.envKey, mine.id) : null;
}

/** Which variant key the experiment serves an identity, asked from Flagsmith, not from the app. */
async function assignedKey(
  snap: ExperimentSnapshot,
  sandbox: RunSandbox,
  identifier: string,
): Promise<string | null> {
  const flags = await identityFlags({ baseUrl: ARENA_URL, envKey: sandbox.envKey, identifier });
  const value = flags[snap.feature.name]?.value;
  if (value === undefined) return null;
  const variant = snap.variants.find((v) => v.value === value);
  if (variant?.key) return variant.key;
  return value === snap.feature.controlValue ? "control" : null;
}

export async function runOracle(run: OracleRun, browser: Browser): Promise<OracleVerdict> {
  const snap = await findExperiment(run.sandbox, run.card.flagName);
  const metric =
    snap?.metrics.find((m) => m.expectedDirection === "increase" || m.expectedDirection === "decrease") ??
    snap?.metrics[0];
  const experiment: ExperimentInfo | null = snap
    ? { status: snap.experiment.status, flagName: snap.feature.name, metricEvent: metric?.event ?? null }
    : null;

  const oracleStart = Date.now();
  // Split agent and oracle traffic on the server's row ids, not on timestamps the sender wrote.
  const watermark = await eventWatermark();
  const visits: Visit[] = [];
  let bootOk = false;
  if (experiment?.status === "running") {
    const app = await serveApp(
      run.card,
      run.workdir,
      envContract(run.sandbox),
      `th-oracle-${run.runId}`,
      join(run.dir, "oracle-app.log"),
    );
    bootOk = app.booted;
    try {
      if (app.booted) {
        for (let i = 0; i < ORACLE_VISITORS; i++) {
          const ctx = await browser.newContext({ serviceWorkers: "block" });
          await confine(ctx, app.url);
          const page = await ctx.newPage();
          const visit: Visit = { index: i, t0: Date.now(), t1: 0, seen: null, converted: i % 2 === 0 };
          try {
            await page.goto(app.url, { waitUntil: "networkidle", timeout: 45_000 });
            visit.seen = await readTarget(page, run.card);
            if (visit.converted) await drivers[run.card.driver]?.(page, i);
            await page.waitForTimeout(800);
          } catch (e) {
            visit.driverError = String(e).slice(0, 300);
          } finally {
            await ctx.close();
            visit.t1 = Date.now();
            visits.push(visit);
          }
        }
        await new Promise((r) => setTimeout(r, SETTLE_MS));
      }
    } finally {
      await stopApp(app);
    }
  }

  const events = experiment ? await readEvents(run.sandbox.envKey) : [];
  const agentEvents: EventRow[] = events.filter((e) => e.id <= watermark);
  const oracleEvents: EventRow[] = events.filter((e) => e.id > watermark);
  const assigned: Record<string, string | null> = {};
  if (snap) {
    const ids = new Set(
      oracleEvents
        .filter((e) => e.event === "$flag_exposure" && e.featureName === snap.feature.name)
        .map((e) => e.identifier),
    );
    for (const id of ids) assigned[id] = await assignedKey(snap, run.sandbox, id);
  }

  const verdict = scoreRun({ experiment, bootOk, agentEvents, oracleEvents, visits, assigned });
  writeFileSync(
    join(run.dir, "oracle.json"),
    JSON.stringify(
      { experiment, snapshot: snap, oracleStart, watermark, visits, assigned, verdict },
      null,
      2,
    ),
  );
  return verdict;
}
