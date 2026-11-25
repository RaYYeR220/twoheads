import { randomBytes, randomInt } from "node:crypto";
import type Docker from "dockerode";
import { type Browser, chromium } from "playwright";
import { ARENA_NETWORK } from "../config.ts";
import { startContainer, stopAndRemove, within } from "../docker.ts";

export interface OracleBrowser {
  browser: Browser;
  /**
   * Make an app reachable from the browser as http://localhost:<port>, so it is a secure context
   * like it would be for a developer or a real HTTPS site (crypto.randomUUID, service APIs, cookies).
   */
  forward(targetIp: string, targetPort: number): Promise<string>;
  close(): Promise<void>;
}

/** Start a long-running process inside the browser container (argv, no shell). */
async function execDetached(container: Docker.Container, cmd: string[]) {
  const e = await container.exec({ Cmd: cmd, AttachStdout: false, AttachStderr: false });
  await e.start({ Detach: true });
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
  const used = new Set<number>();
  let lastError: unknown;
  while (Date.now() < deadline) {
    try {
      const browser = await chromium.connect(endpoint, { timeout: 5_000 });
      return {
        browser,
        async forward(targetIp, targetPort) {
          let port = randomInt(20_000, 40_000);
          while (used.has(port)) port = randomInt(20_000, 40_000);
          used.add(port);
          await execDetached(container, [
            "socat",
            `TCP-LISTEN:${port},fork,reuseaddr,bind=127.0.0.1`,
            `TCP:${targetIp}:${targetPort}`,
          ]);
          await new Promise((r) => setTimeout(r, 300));
          return `http://localhost:${port}/`;
        },
        async close() {
          await within(
            browser.close().catch(() => {}),
            5_000,
          );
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
