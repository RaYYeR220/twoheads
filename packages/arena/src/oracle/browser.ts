import { randomBytes } from "node:crypto";
import { type Browser, chromium } from "playwright";
import { ARENA_NETWORK } from "../config.ts";
import { startContainer, stopAndRemove } from "../docker.ts";

export interface OracleBrowser {
  browser: Browser;
  close(): Promise<void>;
}

/**
 * The oracle's Chromium runs in a container on the agents network, driven over Playwright's
 * WebSocket protocol. Pages the agent wrote can reach their app, the arena's Flagsmith and the
 * internet, but nothing bound on the host.
 */
export async function launchOracleBrowser(): Promise<OracleBrowser> {
  // Agents share this network, so the server only answers on a secret path the host alone knows.
  const path = `/${randomBytes(24).toString("hex")}`;
  const { container, hostPort } = await startContainer({
    image: "twoheads/oracle-browser:latest",
    name: `th-oracle-browser-${Date.now().toString(36)}`,
    cmd: ["playwright", "run-server", "--port", "3000", "--host", "0.0.0.0", "--path", path],
    network: ARENA_NETWORK,
    publish: 3000,
    workingDir: "/",
  });
  const endpoint = `ws://127.0.0.1:${hostPort}${path}`;
  const deadline = Date.now() + 60_000;
  let lastError: unknown;
  while (Date.now() < deadline) {
    try {
      const browser = await chromium.connect(endpoint, { timeout: 5_000 });
      return {
        browser,
        async close() {
          await browser.close().catch(() => {});
          await stopAndRemove(container, 2);
        },
      };
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  await stopAndRemove(container, 2);
  throw new Error(`oracle browser did not start: ${String(lastError)}`);
}
