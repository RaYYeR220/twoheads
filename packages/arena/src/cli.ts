import { join } from "node:path";
import type { Replication } from "./agents.ts";
import { paths } from "./config.ts";
import { startDaemon } from "./daemon.ts";
import { launchOracleBrowser } from "./oracle/browser.ts";
import { closeEvents } from "./oracle/events.ts";
import { rescoreRun } from "./oracle/run.ts";
import { orchestrate } from "./orchestrator.ts";
import { prepareTask } from "./prepare.ts";
import type { Arm } from "./prompt.ts";
import { ensureArenaAdmin, provisionRun } from "./provision.ts";
import type { Referee } from "./referee.ts";
import { reoracle } from "./reoracle.ts";
import { runOne } from "./run.ts";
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
  const store = new Store(join(paths.runs, "..", "pilot.sqlite"));
  try {
    await orchestrate(
      {
        store,
        referee: localReferee,
        tasks: loadTasks(),
        execute: (i) =>
          runOne({
            runId: `pilot-${i.runId}`,
            replication: i.replication,
            task: i.task,
            arm: i.promptArm,
            adminToken: state.adminToken,
            browser: oracle.browser,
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
} else if (command === "serve") {
  // The arena daemon on the VM: Lab API, judge demo runs, and the study watcher.
  const state = await ensureArenaAdmin();
  let oracle = await launchOracleBrowser();
  const port = Number(process.env.ARENA_API_PORT ?? 8788);
  startDaemon({
    adminToken: state.adminToken,
    browser: () => oracle.browser,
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
  const store = new Store(join(paths.runs, "..", which === "pilot" ? "pilot.sqlite" : "runs.sqlite"));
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
        runId: which === "pilot" ? `pilot-${id}` : id,
        storeRunId: id,
        task,
        browser: oracle.browser,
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
  const browser = oracle.browser;
  try {
    const rec = await runOne({
      runId: `${task.id}-${Date.now().toString(36)}`,
      replication: replication as Replication,
      task,
      arm: arm as Arm,
      adminToken: state.adminToken,
      browser,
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
