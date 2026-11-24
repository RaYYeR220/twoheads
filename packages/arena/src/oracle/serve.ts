import type Docker from "dockerode";
import { ARENA_NETWORK } from "../config.ts";
import { startContainer, stopAndRemove } from "../docker.ts";
import type { TaskCard } from "../tasks/index.ts";

/** Runtime contract every run's app gets, told to the agent up front (same for both arms). */
export function envContract(sandbox: { envKey: string; serverKey: string }): Record<string, string> {
  return {
    FLAGSMITH_ENVIRONMENT_KEY: sandbox.envKey,
    FLAGSMITH_SERVER_SIDE_ENVIRONMENT_KEY: sandbox.serverKey,
    FLAGSMITH_API_URL: "http://localhost:8000/api/v1/",
    FLAGSMITH_EVENTS_URL: "http://localhost:8000/api/",
  };
}

export interface ServedApp {
  container: Docker.Container;
  /** Address on the agents network (the oracle browser reaches it through a localhost forward). */
  ip: string | null;
  port: number;
  booted: boolean;
}

async function waitForHttp(url: string, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.status < 500) return true;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

/** Install and start the (agent-modified) app exactly as its task card says, then wait for HTTP. */
export async function serveApp(
  card: TaskCard,
  workdir: string,
  env: Record<string, string>,
  name: string,
  logPath: string,
): Promise<ServedApp> {
  const { container, hostPort } = await startContainer(
    {
      image: "twoheads/arena-base:latest",
      name,
      cmd: [
        "bash",
        "-lc",
        'set -a; [ -f .env ] && . ./.env; set +a; eval "$ARENA_INSTALL" && eval "$ARENA_START"',
      ],
      env: { ...env, ARENA_INSTALL: card.install, ARENA_START: card.start },
      binds: { [workdir]: "/work" },
      network: ARENA_NETWORK,
      publish: card.port,
    },
    logPath,
  );
  // The host only health-checks through the published port; the oracle's browser (on the agents
  // network) visits the app by its address on that network.
  // Health-check a path the app doesn't serve: any HTTP answer means it is up, and no page render
  // means no exposure is recorded for the checker itself.
  const healthUrl = `http://127.0.0.1:${hostPort}/__twoheads_health_${Date.now().toString(36)}`;
  const booted = hostPort !== null && (await waitForHttp(healthUrl, card.bootTimeoutSec * 1000));
  const info = await container.inspect();
  const ip = info.NetworkSettings.Networks[ARENA_NETWORK]?.IPAddress;
  return { container, ip: ip ?? null, port: card.port, booted };
}

export async function stopApp(app: ServedApp) {
  await stopAndRemove(app.container, 10);
}
