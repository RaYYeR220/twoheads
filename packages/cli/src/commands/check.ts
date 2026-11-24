import { parseArgs } from "node:util";
import {
  checkAppServes,
  FlagsmithAdmin,
  FlagsmithApiError,
  loadSnapshot,
  runChecks,
  summarize,
} from "@twoheads/core";
import { type Env, resolveApiKey, resolveApiUrl, scopedKeyName } from "../env.ts";
import { clean, renderHuman } from "../render.ts";

export interface CommandOutput {
  code: 0 | 1 | 2;
  stdout: string;
  stderr: string;
}

export const CHECK_USAGE = `Usage: twoheads check --env <environment key> [--experiment <id> | --flag <name>] [--repo <dir>] [--url <running app>] [--synthetic | --real] [--json] [--api-url <url>]

Reads one Flagsmith experiment and tells you whether it can actually pick a winner.
Auth: FLAGSMITH_API_KEY, or the host-scoped FLAGSMITH_API_KEY_<host>_<port> the Flagsmith CLI uses.
Exit codes: 0 no failing checks, 1 failing checks, 2 usage or network error.`;

const usageError = (msg: string): CommandOutput => ({
  code: 2,
  stdout: "",
  stderr: `${msg}\n\n${CHECK_USAGE}\n`,
});

async function pickExperiment(
  admin: FlagsmithAdmin,
  envKey: string,
  id?: string,
  flag?: string,
): Promise<number | string> {
  if (id) return Number(id);
  const list = (await admin.listExperiments(envKey)).results as {
    id: number;
    status: string;
    feature: { name: string };
  }[];
  const candidates = flag ? list.filter((e) => e.feature?.name === flag) : list;
  if (!candidates.length)
    return flag ? `No experiment on flag "${flag}".` : "No experiments in this environment.";
  const live = candidates.filter((e) => e.status !== "completed");
  const pool = live.length ? live : candidates;
  if (!flag && pool.length > 1)
    return `Several experiments (${pool.map((e) => `#${e.id} ${e.feature?.name}`).join(", ")}); pass --experiment or --flag.`;
  return Math.max(...pool.map((e) => e.id));
}

export async function runCheckCommand(argv: string[], env: Env): Promise<CommandOutput> {
  let values: Record<string, string | boolean | undefined>;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        env: { type: "string" },
        experiment: { type: "string" },
        flag: { type: "string" },
        repo: { type: "string" },
        synthetic: { type: "boolean" },
        real: { type: "boolean" },
        json: { type: "boolean" },
        "api-url": { type: "string" },
        url: { type: "string" },
      },
    }));
  } catch (e) {
    return usageError((e as Error).message);
  }
  const envKey = values.env as string | undefined;
  if (!envKey) return usageError("Missing --env <environment key>.");
  if (values.synthetic && values.real) return usageError("Pass --synthetic or --real, not both.");
  const apiUrl = resolveApiUrl(values["api-url"] as string | undefined, env);
  const apiKey = resolveApiKey(apiUrl, env);
  if (!apiKey) return usageError(`No API key: set ${scopedKeyName(apiUrl)} or FLAGSMITH_API_KEY.`);

  const admin = new FlagsmithAdmin({ baseUrl: apiUrl, apiKey });
  try {
    const picked = await pickExperiment(
      admin,
      envKey,
      values.experiment as string | undefined,
      values.flag as string | undefined,
    );
    if (typeof picked === "string") return usageError(picked);
    const snap = await loadSnapshot(admin, envKey, picked);
    const synthetic = values.synthetic ? true : values.real ? false : undefined;
    const checks = runChecks(snap, {
      ...(values.repo ? { repoDir: values.repo as string } : {}),
      ...(synthetic === undefined ? {} : { synthetic }),
    });
    if (values.url) checks.push(await checkAppServes(values.url as string));
    const summary = summarize(checks);
    const stdout = values.json
      ? `${JSON.stringify(
          {
            ...summary,
            experiment: {
              id: snap.experiment.id,
              name: snap.experiment.name,
              flag: snap.feature.name,
              status: snap.experiment.status,
            },
            checks,
          },
          null,
          2,
        )}\n`
      : renderHuman(snap, checks);
    return { code: summary.ok ? 0 : 1, stdout, stderr: "" };
  } catch (e) {
    const msg = e instanceof FlagsmithApiError ? e.message : `Request failed: ${(e as Error).message}`;
    return { code: 2, stdout: "", stderr: `${clean(msg)}\n` };
  }
}
