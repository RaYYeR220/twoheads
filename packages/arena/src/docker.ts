import { createWriteStream } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import Docker from "dockerode";

export const docker = new Docker();

export interface ContainerSpec {
  image: string;
  name: string;
  cmd: string[];
  env?: Record<string, string>;
  /** host path → container path (append ":ro" to the container path for read-only). */
  binds?: Record<string, string>;
  network?: string;
  /** Container port to publish on a random 127.0.0.1 port. */
  publish?: number;
  workingDir?: string;
  /** Run as this user instead of the image default. */
  user?: string;
}

export interface StartedContainer {
  container: Docker.Container;
  /** Host port the published container port is reachable on, if `publish` was set. */
  hostPort: number | null;
}

export async function startContainer(spec: ContainerSpec, logPath?: string): Promise<StartedContainer> {
  const container = await docker.createContainer({
    Image: spec.image,
    name: spec.name,
    Cmd: spec.cmd,
    Env: Object.entries(spec.env ?? {}).map(([k, v]) => `${k}=${v}`),
    WorkingDir: spec.workingDir ?? "/work",
    User: spec.user,
    ExposedPorts: spec.publish ? { [`${spec.publish}/tcp`]: {} } : undefined,
    HostConfig: {
      Init: true,
      Binds: Object.entries(spec.binds ?? {}).map(([host, inside]) => `${host}:${inside}`),
      NetworkMode: spec.network,
      PortBindings: spec.publish
        ? { [`${spec.publish}/tcp`]: [{ HostIp: "127.0.0.1", HostPort: "" }] }
        : undefined,
    },
  });
  if (logPath) {
    const stream = await container.attach({ stream: true, stdout: true, stderr: true });
    const out = createWriteStream(logPath, { flags: "a" });
    container.modem.demuxStream(stream, out, out);
  }
  await container.start();
  let hostPort: number | null = null;
  if (spec.publish) {
    const info = await container.inspect();
    const binding = info.NetworkSettings.Ports[`${spec.publish}/tcp`]?.[0];
    hostPort = binding ? Number(binding.HostPort) : null;
  }
  return { container, hostPort };
}

/** Wait for exit, killing the container after `timeoutMs`. Always removes it. */
export async function waitAndRemove(
  container: Docker.Container,
  timeoutMs: number,
): Promise<{ exitCode: number; timedOut: boolean }> {
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    container.kill().catch(() => {});
  }, timeoutMs);
  try {
    const res = (await container.wait()) as { StatusCode: number };
    return { exitCode: res.StatusCode, timedOut };
  } finally {
    clearTimeout(timer);
    await container.remove({ force: true }).catch(() => {});
  }
}

export async function runToCompletion(spec: ContainerSpec, timeoutMs: number, logPath?: string) {
  const { container } = await startContainer(spec, logPath);
  return waitAndRemove(container, timeoutMs);
}

/** Graceful stop (SIGTERM, then SIGKILL after `graceSec`) and removal. */
/** Wait for `p`, but never longer than `ms`: cleanup must not hang a run. */
export function within<T>(p: Promise<T>, ms: number): Promise<T | undefined> {
  return Promise.race([p, delay(ms, undefined, { ref: false })]);
}

export async function stopAndRemove(container: Docker.Container, graceSec = 10) {
  await within(
    container.stop({ t: graceSec }).catch(() => {}),
    (graceSec + 10) * 1000,
  );
  await within(
    container.remove({ force: true }).catch(() => {}),
    15_000,
  );
}
