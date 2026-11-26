import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FlagsmithAdmin, loadSnapshot } from "@twoheads/core";
import type { Replication } from "./agents.ts";
import { paths } from "./config.ts";
import { startDaemon } from "./daemon.ts";
import { assess } from "./decision.ts";
import { launchOracleBrowser } from "./oracle/browser.ts";
import { closeEvents } from "./oracle/events.ts";
import { rescoreRun, runOracle } from "./oracle/run.ts";
import { orchestrate } from "./orchestrator.ts";
import { prepareTask } from "./prepare.ts";
import type { Arm } from "./prompt.ts";
import { ensureArenaAdmin, provisionRun } from "./provision.ts";
import type { Referee } from "./referee.ts";
import { refereeFromEnv } from "./referee.ts";
import { createStudyExperiment, REPLICATIONS, setupReferee } from "./refereeSetup.ts";
import { reoracle } from "./reoracle.ts";
import {
  type ArmSummary,
  injectResults,
  median,
  renderResultsMarkdown,
  type StudyResults,
  sensitivity,
} from "./results.ts";
import { AGENT_TIMEOUT_MS, runOne } from "./run.ts";
import { Store } from "./store.ts";
import { loadTasks } from "./tasks/index.ts";
import { verifyTasks } from "./verifyTasks.ts";

const [command, ...args] = process.argv.slice(2);

if (command === "prepare-tasks") {
  for (const card of loadTasks()) {
    if (args.length && !args.includes(card.id)) continue;
    const dir = await prepareTask(card);
    console.log(`${card.id}: ${dir}`);
  }
} else if (command === "provision") {
  const state = await ensureArenaAdmin();
  const sandbox = await provisionRun(args[0] ?? `probe-${Date.now().toString(36)}`, state.adminToken);
  console.log(JSON.stringify({ ...sandbox, masterKey: "(hidden)", serverKey: "(hidden)" }, null, 2));
} else if (command === "verify-tasks") {
  await verifyTasks(args);
} else if (command === "pilot") {
  // Calibration runs: same pipeline, but a local alternating "referee" instead of Flagsmith Cloud.
  // Pilot data never enters the study.
  const [count = "4", concurrency = "2", replication = "open-model"] = args;
  const state = await ensureArenaAdmin();
  const oracle = await launchOracleBrowser();
  let n = 0;
  const localReferee: Referee = {
    async assign() {
      return n++ % 2 === 0 ? "official" : "verify";
    },
    async report() {},
  };
  const pilotTag = process.env.ARENA_PILOT_TAG ?? "";
  const store = new Store(join(paths.runs, "..", pilotTag ? `pilot-${pilotTag}.sqlite` : "pilot.sqlite"));
  try {
    await orchestrate(
      {
        store,
        referee: localReferee,
        tasks: loadTasks(),
        execute: (i) =>
          runOne({
            runId: `pilot-${pilotTag ? `${pilotTag}-` : ""}${i.runId}`,
            replication: i.replication,
            task: i.task,
            arm: i.promptArm,
            adminToken: state.adminToken,
            oracle,
          }),
        log: (l) => console.log(l),
      },
      {
        replication: replication as Replication,
        count: Number(count),
        concurrency: Number(concurrency),
        mode: "main",
      },
    );
  } finally {
    await oracle.close();
    await closeEvents();
  }
} else if (command === "referee-setup") {
  // arena referee-setup <organisationId> [aa|main]: create the referee project on Flagsmith and one
  // experiment per replication (created, not started: starting is a separate, deliberate step).
  const [orgId, phase = "aa"] = args;
  const baseUrl = process.env.FLAGSMITH_REFEREE_API_URL ?? "https://api.flagsmith.com";
  const adminKey = process.env.FLAGSMITH_REFEREE_ADMIN_KEY;
  if (!adminKey || !orgId)
    throw new Error("usage: FLAGSMITH_REFEREE_ADMIN_KEY=... arena referee-setup <organisationId> [aa|main]");
  const layout = await setupReferee({
    baseUrl,
    adminKey,
    organisationId: Number(orgId),
    warehouse: { warehouse_type: process.env.FLAGSMITH_REFEREE_WAREHOUSE ?? "flagsmith", config: {} },
  });
  const file = join(paths.runs, "..", "referee.json");
  const existing = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { baseUrl, experiments: {} };
  const only = args.slice(2) as Replication[];
  const targets =
    phase === "setup"
      ? []
      : only.length
        ? only
        : phase === "aa"
          ? (["claude-code"] as Replication[])
          : REPLICATIONS;
  for (const rep of targets) {
    const id = await createStudyExperiment({
      baseUrl,
      adminKey,
      layout,
      replication: rep,
      name:
        phase === "aa"
          ? "A/A check (both arms get the official prompt)"
          : "Does a verify step make agent-built experiments trustworthy?",
      hypothesis:
        phase === "aa"
          ? "Both arms run the same prompt; no difference expected. Checks assignment and noise."
          : "Adding the Twoheads verify step to Flagsmith's set-up prompt raises the share of trustworthy agent-built experiments. See docs/pre-registration.md.",
    });
    existing.experiments[rep] = { envKey: layout.environments[rep].envKey, experimentId: id, label: phase };
  }
  writeFileSync(file, JSON.stringify(existing, null, 2));
  const keys = Object.fromEntries(REPLICATIONS.map((r) => [r, layout.environments[r].serverKey]));
  writeFileSync(join(paths.runs, "..", "referee-keys.json"), JSON.stringify(keys), { mode: 0o600 });
  console.log(
    JSON.stringify(
      { projectId: layout.projectId, featureId: layout.featureId, experiments: existing.experiments },
      null,
      2,
    ),
  );
} else if (command === "study") {
  // arena study <open-model|claude-code> <count> <concurrency> [main|aa]: runs scored for real,
  // with Flagsmith assigning arms. Keys: FLAGSMITH_REFEREE_KEY_* or referee-keys.json.
  const [replication = "open-model", count = "10", concurrency = "3", mode = "main"] = args;
  const keyFile = join(paths.runs, "..", "referee-keys.json");
  if (existsSync(keyFile)) {
    const k = JSON.parse(readFileSync(keyFile, "utf8")) as Record<string, string>;
    process.env.FLAGSMITH_REFEREE_KEY_CLAUDE_CODE ??= k["claude-code"];
    process.env.FLAGSMITH_REFEREE_KEY_OPEN_MODEL ??= k["open-model"];
  }
  const referee = refereeFromEnv();
  const state = await ensureArenaAdmin();
  const oracle = await launchOracleBrowser();
  const store = new Store(paths.db);
  const spent = () =>
    store
      .list()
      .reduce((s, r) => s + (r.replication === "open-model" ? (r.record?.agent?.costUsd ?? 0) : 0), 0);
  try {
    const res = await orchestrate(
      {
        store,
        referee,
        tasks: loadTasks(),
        execute: (i) =>
          runOne({
            runId: i.runId,
            replication: i.replication,
            task: i.task,
            arm: i.promptArm,
            adminToken: state.adminToken,
            oracle,
          }),
        spentUsd: spent,
        budgetUsd: Number(process.env.ARENA_BUDGET_USD ?? 30),
        log: (l) => console.log(new Date().toISOString(), l),
      },
      {
        replication: replication as Replication,
        count: Number(count),
        concurrency: Number(concurrency),
        mode: mode as "main" | "aa",
      },
    );
    console.log(JSON.stringify(res));
  } finally {
    await oracle.close();
    await closeEvents();
  }
} else if (command === "results") {
  // arena results [out.json]: the study's numbers from the run store + the referee, nothing typed by hand.
  const out = args[0] ?? join(paths.runs, "..", "study.json");
  const store = new Store(paths.db);
  const runs = store.list({ mode: "main" }).filter((r) => r.replication === "claude-code");
  const arm = (a: "official" | "verify"): ArmSummary => {
    const rs = runs.filter((r) => r.arm === a && r.status === "reported" && r.record);
    const classes: Record<string, number> = {};
    for (const r of rs)
      classes[r.record?.verdict.class ?? "?"] = (classes[r.record?.verdict.class ?? "?"] ?? 0) + 1;
    return {
      runs: rs.length,
      trustworthy: rs.filter((r) => r.record?.verdict.trustworthy).length,
      classes,
      medianMinutes: median(rs.map((r) => (r.record?.agent?.durationMs ?? 0) / 60_000)),
      medianTokens: median(rs.map((r) => r.record?.agent?.tokens ?? 0)),
    };
  };
  let experiment: StudyResults["experiment"] = null;
  let assessment: StudyResults["assessment"] = null;
  const refFile = join(paths.runs, "..", "referee.json");
  const key = process.env.FLAGSMITH_REFEREE_ADMIN_KEY;
  if (key && existsSync(refFile)) {
    const ref = JSON.parse(readFileSync(refFile, "utf8")) as {
      baseUrl: string;
      experiments: Record<string, { envKey: string; experimentId: number }>;
    };
    const exp = ref.experiments["claude-code"];
    if (exp) {
      const snap = await loadSnapshot(
        new FlagsmithAdmin({ baseUrl: ref.baseUrl, apiKey: key }),
        exp.envKey,
        exp.experimentId,
      );
      experiment = {
        environment: "claude-code",
        experimentId: exp.experimentId,
        status: snap.experiment.status,
        asOf: snap.results?.asOf ?? null,
      };
      assessment = assess(snap);
    }
  }
  const aaFile = join(paths.runs, "..", "aa-result.json");
  // Only the outcome goes into the public file, not the A/A environment's key.
  const aaRaw = existsSync(aaFile) ? JSON.parse(readFileSync(aaFile, "utf8")) : null;
  const aa: StudyResults["aa"] = aaRaw
    ? {
        official: aaRaw.official,
        verify: aaRaw.verify,
        srmP: aaRaw.srmP,
        stable: aaRaw.stable,
        passed: aaRaw.passed,
      }
    : null;
  // Amendment 1: runs whose agent process the harness itself stopped (prompt in argv matched the
  // agent's own `pkill -f`), and runs that failed before the agent started (harness error).
  const reported = runs.filter((r) => r.status === "reported" && r.record);
  const harnessBroke = reported
    .filter((r) => {
      const a = r.record?.agent;
      const selfKilled = a?.exitCode === 143 && (a.durationMs ?? 0) < AGENT_TIMEOUT_MS - 60_000;
      const beforeAgent = !a && /EACCES|ENOENT|EPERM/.test(r.record?.error ?? "");
      return selfKilled || beforeAgent;
    })
    .map((r) => r.id);
  const results: StudyResults = {
    generatedAt: new Date().toISOString(),
    experiment,
    arms: { official: arm("official"), verify: arm("verify") },
    held: runs.filter((r) => r.status === "held").length,
    assessment,
    aa,
    byTask: Object.fromEntries(
      [...new Set(reported.map((r) => r.task))].map((task) => {
        const count = (a: "official" | "verify") => {
          const rs = reported.filter((r) => r.task === task && r.arm === a);
          return { runs: rs.length, trustworthy: rs.filter((r) => r.record?.verdict.trustworthy).length };
        };
        return [task, { official: count("official"), verify: count("verify") }];
      }),
    ),
    sensitivity: sensitivity(
      reported.map((r) => ({
        id: r.id,
        arm: r.arm as "official" | "verify",
        trustworthy: !!r.record?.verdict.trustworthy,
      })),
      harnessBroke,
    ),
  };
  writeFileSync(out, JSON.stringify(results, null, 2));
  console.log(renderResultsMarkdown(results));
} else if (command === "render-readme") {
  // arena render-readme <study.json> [README.md]
  const [file, readmePath = "README.md"] = args;
  if (!file) throw new Error("usage: render-readme <study.json> [README.md]");
  const results = JSON.parse(readFileSync(file, "utf8")) as StudyResults;
  writeFileSync(readmePath, injectResults(readFileSync(readmePath, "utf8"), renderResultsMarkdown(results)));
  console.log("README updated from", file);
} else if (command === "serve") {
  // The arena daemon on the VM: Lab API, judge demo runs, and the study watcher.
  const state = await ensureArenaAdmin();
  let oracle = await launchOracleBrowser();
  const port = Number(process.env.ARENA_API_PORT ?? 8788);
  startDaemon({
    adminToken: state.adminToken,
    oracle: () => oracle,
    port,
    allowedOrigins: (process.env.ARENA_ALLOWED_ORIGINS ?? "").split(",").filter(Boolean),
    refereeAdminKey: process.env.FLAGSMITH_REFEREE_ADMIN_KEY ?? null,
  });
  oracle.browser.on("disconnected", async () => {
    oracle = await launchOracleBrowser();
  });
  console.log(`arena api on 127.0.0.1:${port}`);
} else if (command === "reoracle") {
  // arena reoracle <pilot|study> <run ids...>: score finished agent runs again (oracle failures only).
  const [which = "pilot", ...ids] = args;
  const isPilot = which.startsWith("pilot");
  const store = new Store(join(paths.runs, "..", isPilot ? `${which}.sqlite` : "runs.sqlite"));
  const oracle = await launchOracleBrowser();
  try {
    const targets = ids.length
      ? ids
      : store
          .list()
          .filter((r) => r.status === "held" || r.record?.verdict.class === "agent_error")
          .map((r) => r.id);
    for (const id of targets) {
      const run = store.get(id);
      const task = loadTasks().find((t) => t.id === run?.task);
      if (!run || !task) continue;
      const v = await reoracle({
        store,
        runId: isPilot ? `${which}-${id}` : id,
        storeRunId: id,
        task,
        oracle,
      });
      console.log(
        id,
        run.arm,
        task.id,
        "->",
        v.class,
        JSON.stringify({
          visitsOk: v.details.visitsOk,
          problems: v.details.problems,
          armsSeen: v.details.armsSeen,
          chance: v.details.agentChanceToWin,
        }),
      );
    }
  } finally {
    await oracle.close();
    await closeEvents();
  }
} else if (command === "oracle-control") {
  // arena oracle-control <runDir> <task> <repetitions>: run the oracle again and again on a finished
  // run that is wired correctly. Every visit it fails there is a false failure of the oracle itself.
  const [runDirName, taskId, reps = "2"] = args;
  const task = loadTasks().find((t) => t.id === taskId);
  if (!runDirName || !task) throw new Error("usage: oracle-control <runDir> <taskId> [reps]");
  const runDir = join(paths.runs, runDirName);
  const sandbox = JSON.parse(readFileSync(join(runDir, "sandbox.json"), "utf8"));
  const oracle = await launchOracleBrowser();
  const outcomes: unknown[] = [];
  try {
    for (let k = 1; k <= Number(reps); k++) {
      const dir = join(runDir, `control-${k}`);
      mkdirSync(dir, { recursive: true });
      const v = await runOracle(
        { runId: `${runDirName}-control-${k}`, card: task, sandbox, workdir: join(runDir, "work"), dir },
        oracle,
      );
      outcomes.push({
        k,
        class: v.class,
        wired: v.wired,
        visitsOk: v.details.visitsOk,
        visitsTotal: v.details.visitsTotal,
        problems: v.details.problems,
      });
      console.log(
        runDirName,
        `rep ${k}:`,
        v.class,
        `${v.details.visitsOk}/${v.details.visitsTotal}`,
        JSON.stringify(v.details.problems),
      );
    }
  } finally {
    await oracle.close();
    await closeEvents();
  }
  const file = join(paths.runs, "..", "oracle-control.json");
  const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const lingerMs = Number(process.env.ARENA_ORACLE_LINGER_MS ?? 800);
  all[runDirName] = {
    task: task.id,
    at: new Date().toISOString(),
    lingerMs,
    diagnostic: lingerMs !== 800 || runDirName.startsWith("diag-"),
    outcomes,
  };
  writeFileSync(file, JSON.stringify(all, null, 2));
} else if (command === "rescore") {
  for (const id of args) {
    const v = await rescoreRun(join(paths.runs, id));
    console.log(
      id,
      v.class,
      JSON.stringify({
        visitsOk: v.details.visitsOk,
        problems: v.details.problems,
        armsSeen: v.details.armsSeen,
        chance: v.details.agentChanceToWin,
      }),
    );
  }
  await closeEvents();
} else if (command === "run-one") {
  const [taskId, arm = "official", replication = "open-model"] = args;
  const task = loadTasks().find((t) => t.id === taskId);
  if (!task) throw new Error(`unknown task ${taskId}`);
  const state = await ensureArenaAdmin();
  const oracle = await launchOracleBrowser();
  try {
    const rec = await runOne({
      runId: `${task.id}-${Date.now().toString(36)}`,
      replication: replication as Replication,
      task,
      arm: arm as Arm,
      adminToken: state.adminToken,
      oracle,
    });
    console.log(
      JSON.stringify(
        {
          runId: rec.runId,
          agent: rec.agent,
          class: rec.verdict.class,
          trustworthy: rec.verdict.trustworthy,
          visitsOk: rec.verdict.details.visitsOk,
          problems: rec.verdict.details.problems,
          armsSeen: rec.verdict.details.armsSeen,
          agentArms: rec.verdict.details.agentArms,
          chance: rec.verdict.details.agentChanceToWin,
        },
        null,
        2,
      ),
    );
  } finally {
    await oracle.close();
    await closeEvents();
  }
} else {
  console.log("usage: arena prepare-tasks [ids…] | provision [runId]");
}

// One-shot commands end here. Exit explicitly so a stray socket (a docker exec stream, a Playwright
// connection) can't keep the process alive and stall the next command in a chain.
if (command !== "serve") process.exit(process.exitCode ?? 0);
