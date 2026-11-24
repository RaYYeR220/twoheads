import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { paths } from "./config.ts";
import { launchOracleBrowser } from "./oracle/browser.ts";
import { serveApp, stopApp } from "./oracle/serve.ts";
import { taskAppDir } from "./prepare.ts";
import { drivers, loadTasks, readTarget } from "./tasks/index.ts";

/**
 * Boot every UNMODIFIED task app the way the oracle will, and run its driver for two fresh
 * visitors. Proves the oracle can see the element under test and perform the success action
 * before any agent touches the code.
 */
export async function verifyTasks(only: string[] = []) {
  const oracle = await launchOracleBrowser();
  const browser = oracle.browser;
  const report: Record<string, unknown> = {};
  try {
    for (const card of loadTasks()) {
      if (only.length && !only.includes(card.id)) continue;
      const dir = join(paths.runs, `verify-${card.id}`);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      const work = join(dir, "work");
      cpSync(taskAppDir(card), work, { recursive: true });
      const started = Date.now();
      const app = await serveApp(card, work, {}, `th-verify-${card.id}-${Date.now()}`, join(dir, "app.log"));
      const visits: unknown[] = [];
      try {
        if (app.booted && app.ip) {
          const appUrl = await oracle.forward(app.ip, app.port);
          for (let n = 0; n < 2; n++) {
            const ctx = await browser.newContext();
            const page = await ctx.newPage();
            try {
              await page.goto(appUrl, { waitUntil: "networkidle", timeout: 60_000 });
              const seen = await readTarget(page, card);
              await drivers[card.driver]?.(page, n);
              visits.push({ n, seen, converted: true });
            } catch (e) {
              visits.push({ n, error: String(e).slice(0, 300) });
            } finally {
              await ctx.close();
            }
          }
        }
      } finally {
        await stopApp(app);
      }
      report[card.id] = {
        booted: app.booted,
        bootSeconds: Math.round((Date.now() - started) / 1000),
        visits,
      };
      console.log(card.id, JSON.stringify(report[card.id]));
    }
  } finally {
    await oracle.close();
  }
  writeFileSync(join(paths.runs, "verify-tasks.json"), JSON.stringify(report, null, 2));
  return report;
}
