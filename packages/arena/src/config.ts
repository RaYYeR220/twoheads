import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Where run artefacts, the task cache and the arena state live (never committed). */
export const ARENA_HOME = resolve(
  process.env.ARENA_HOME ?? fileURLToPath(new URL("../../../artefacts/", import.meta.url)),
);
export const ARENA_URL = (process.env.ARENA_FLAGSMITH_URL ?? "http://localhost:8000").replace(/\/+$/, "");
/** Agents and apps join this network, which reaches Flagsmith's API but not its database. */
export const ARENA_NETWORK = process.env.ARENA_NETWORK ?? "twoheads-arena-agents";

const COMPOSE_ENV = fileURLToPath(new URL("../compose/.env", import.meta.url));

/** The oracle reads events through a read-only role (SELECT on the events table only). */
export function arenaDatabaseUrl(): string {
  if (process.env.ARENA_DATABASE_URL) return process.env.ARENA_DATABASE_URL;
  const line = existsSync(COMPOSE_ENV)
    ? readFileSync(COMPOSE_ENV, "utf8")
        .split("\n")
        .find((l) => l.startsWith("ARENA_ORACLE_DB_PASSWORD="))
    : undefined;
  const password = line?.slice("ARENA_ORACLE_DB_PASSWORD=".length).trim();
  if (!password) throw new Error("Set ARENA_DATABASE_URL or run packages/arena/compose/up.sh first");
  return `postgresql://oracle_ro:${encodeURIComponent(password)}@127.0.0.1:55432/flagsmith`;
}

export const paths = {
  state: join(ARENA_HOME, "arena-state.json"),
  tasks: join(ARENA_HOME, "tasks"),
  runs: join(ARENA_HOME, "runs"),
  db: join(ARENA_HOME, "runs.sqlite"),
};

export interface ArenaState {
  adminEmail: string;
  adminToken: string;
}

export function readState(): ArenaState | null {
  return existsSync(paths.state) ? (JSON.parse(readFileSync(paths.state, "utf8")) as ArenaState) : null;
}

export function writeState(state: ArenaState) {
  mkdirSync(ARENA_HOME, { recursive: true });
  writeFileSync(paths.state, JSON.stringify(state, null, 2), { mode: 0o600 });
}
