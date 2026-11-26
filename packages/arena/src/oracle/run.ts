import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ExperimentSnapshot, FlagsmithAdmin, identityFlags, loadSnapshot } from "@twoheads/core";
import { ARENA_URL } from "../config.ts";
import type { RunSandbox } from "../provision.ts";
import { drivers, readTarget, type TaskCard } from "../tasks/index.ts";
import type { OracleBrowser } from "./browser.ts";
import { confine } from "./confine.ts";
import { eventWatermark, readEvents } from "./events.ts";
import { envContract, serveApp, stopApp } from "./serve.ts";
import type { EventRow, ExperimentInfo, OracleVerdict, Visit } from "./types.ts";
import { scoreRun } from "./verdict.ts";

export const ORACLE_VISITORS = 40;
const SETTLE_MS = 15_000;
/** Quiet time between visitors, so each visit's events sit clearly inside its own window. */
const VISIT_GAP_MS = 1_500;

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
  sandbox: Pick<RunSandbox, "envKey">,
  identifier: string,
): Promise<string | null> {
  const flags = await identityFlags({ baseUrl: ARENA_URL, envKey: sandbox.envKey, identifier });
  const value = flags[snap.feature.name]?.value;
  if (value === undefined) return null;
  const variant = snap.variants.find((v) => v.value === value);
  if (variant?.key) return variant.key;
  return value === snap.feature.controlValue ? "control" : null;
}

export async function runOracle(run: OracleRun, oracle: OracleBrowser): Promise<OracleVerdict> {
  const { browser } = oracle;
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
      if (app.booted && app.ip) {
        const appUrl = await oracle.forward(app.ip, app.port);
        for (let i = 0; i < ORACLE_VISITORS; i++) {
          const ctx = await browser.newContext({ serviceWorkers: "block" });
          await confine(ctx, appUrl);
          const page = await ctx.newPage();
          const visit: Visit = { index: i, t0: Date.now(), t1: 0, seen: null, converted: i % 2 === 0 };
          const pageErrors: string[] = [];
          page.on(
            "pageerror",
            (e) => pageErrors.length < 3 && pageErrors.push(String(e.message).slice(0, 200)),
          );
          page.on("console", (m) => {
            if (m.type() === "error" && pageErrors.length < 3) pageErrors.push(m.text().slice(0, 200));
          });
          try {
            await page.goto(appUrl, { waitUntil: "networkidle", timeout: 45_000 });
            visit.seen = await readTarget(page, run.card);
            // Evidence: what the first visitors saw (the Lab shows both arms side by side).
            if (i < 4)
              await page.screenshot({ path: join(run.dir, `visit-${i}.png`) }).catch(() => undefined);
            if (visit.converted) await drivers[run.card.driver]?.(page, i);
            // 800 ms is the pre-registered visit; ARENA_ORACLE_LINGER_MS exists only for diagnostics
            // (oracle-control), never for scoring study runs.
            await page.waitForTimeout(Number(process.env.ARENA_ORACLE_LINGER_MS ?? 800));
          } catch (e) {
            visit.driverError = String(e).slice(0, 300);
            await page.screenshot({ path: join(run.dir, `visit-${i}-error.png`) }).catch(() => undefined);
          } finally {
            if (pageErrors.length) visit.pageErrors = pageErrors;
            await ctx.close();
            visit.t1 = Date.now();
            visits.push(visit);
          }
          await new Promise((r) => setTimeout(r, VISIT_GAP_MS));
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
      { experiment, snapshot: snap, oracleStart, watermark, bootOk, visits, assigned, verdict },
      null,
      2,
    ),
  );
  return verdict;
}

/** Score a finished run again from its saved visits and the events table (e.g. after an oracle fix). */
export async function rescoreRun(dir: string): Promise<OracleVerdict> {
  const saved = JSON.parse(readFileSync(join(dir, "oracle.json"), "utf8")) as {
    experiment: ExperimentInfo | null;
    snapshot: ExperimentSnapshot | null;
    watermark?: number;
    oracleStart?: number;
    visits: Visit[];
    bootOk?: boolean;
  };
  const envKey = saved.snapshot?.envKey;
  const events = saved.experiment && envKey ? await readEvents(envKey) : [];
  // Runs scored before row-id watermarks existed fall back to the oracle's start time.
  const isAgent = (e: EventRow & { id: number }) =>
    saved.watermark !== undefined ? e.id <= saved.watermark : e.ts < (saved.oracleStart ?? 0);
  const agentEvents: EventRow[] = events.filter(isAgent);
  const oracleEvents: EventRow[] = events.filter((e) => !isAgent(e));
  const assigned: Record<string, string | null> = {};
  const snap = saved.snapshot;
  if (snap) {
    for (const e of oracleEvents)
      if (e.event === "$flag_exposure" && e.featureName === snap.feature.name && !(e.identifier in assigned))
        assigned[e.identifier] = await assignedKey(snap, { envKey: snap.envKey }, e.identifier);
  }
  const verdict = scoreRun({
    experiment: saved.experiment,
    bootOk: saved.bootOk ?? saved.visits.length > 0,
    agentEvents,
    oracleEvents,
    visits: saved.visits,
    assigned,
  });
  writeFileSync(join(dir, "oracle.rescored.json"), JSON.stringify({ assigned, verdict }, null, 2));
  return verdict;
}
