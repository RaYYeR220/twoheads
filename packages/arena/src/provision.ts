import { randomBytes } from "node:crypto";
import { FlagsmithAdmin } from "@twoheads/core";
import { ARENA_URL, type ArenaState, readState, writeState } from "./config.ts";

export interface RunSandbox {
  orgId: number;
  projectId: number;
  projectName: string;
  /** Client-side environment key (also used by the oracle to ask what an identity is served). */
  envKey: string;
  serverKey: string;
  /** Admin key scoped to this run's organisation only. */
  masterKey: string;
}

/** Create the arena's first user (only possible while the instance has none) or reuse the saved token. */
export async function ensureArenaAdmin(baseUrl = ARENA_URL): Promise<ArenaState> {
  const saved = readState();
  if (saved) return saved;
  const version = (await (await fetch(`${baseUrl}/version/`)).json()) as {
    self_hosted_data?: { has_users?: boolean };
    experimentation_enabled?: boolean;
  };
  if (version.self_hosted_data?.has_users)
    throw new Error("Arena already has users but no saved state; reset it.");
  if (!version.experimentation_enabled) throw new Error("Arena has experimentation disabled.");
  const password = randomBytes(18).toString("base64url");
  const email = "arena-admin@twoheads.local";
  const res = await fetch(`${baseUrl}/api/v1/auth/users/`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      re_password: password,
      first_name: "Arena",
      last_name: "Admin",
      superuser: true,
    }),
  });
  if (!res.ok) throw new Error(`Creating the arena admin failed with ${res.status}`);
  const state = { adminEmail: email, adminToken: ((await res.json()) as { key: string }).key };
  writeState(state);
  return state;
}

/**
 * One organisation per run: the open-source edition allows one project per organisation, and an
 * organisation-scoped key keeps each agent away from every other run.
 */
export async function provisionRun(
  runId: string,
  adminToken: string,
  baseUrl = ARENA_URL,
): Promise<RunSandbox> {
  const admin = new FlagsmithAdmin({ baseUrl, apiKey: adminToken, authScheme: "Token" });
  const projectName = `run-${runId}`;
  const org = await admin.createOrganisation(`org-${runId}`);
  const project = await admin.createProject(projectName, org.id);
  const env = await admin.createEnvironment("Development", project.id);
  const warehouse = await admin.connectDbWarehouse(env.api_key);
  if (warehouse.status !== "connected") throw new Error(`Warehouse for ${runId} is ${warehouse.status}`);
  const server = await admin.createServerKey(env.api_key, "server");
  const master = await admin.createMasterKey(org.id, "Flagsmith CLI");
  return {
    orgId: org.id,
    projectId: project.id,
    projectName,
    envKey: env.api_key,
    serverKey: server.key,
    masterKey: master.key,
  };
}
