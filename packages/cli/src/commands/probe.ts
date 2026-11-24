import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { Flagsmith } from "@flagsmith/nodejs";
import { type Env, isFlagsmithCloud, resolveApiUrl } from "../env.ts";
import type { CommandOutput } from "./check.ts";

export const PROBE_USAGE = `Usage: twoheads probe --env <environment key> --flag <name> --event <event> [--visitors 200] [--rate 0.3] [--api-url <url>]

Sends a labelled smoke test through a running experiment: every simulated visitor gets an exposure,
and exactly the same share converts in every arm. It proves the wiring and can never pick a winner.`;

/** Deterministic plan: within each arm, convert exactly floor(count × rate) visitors, spread evenly. */
export function probePlan(arms: string[], rate: number): { arm: string; convert: boolean }[] {
  const seen = new Map<string, number>();
  return arms.map((arm) => {
    const c = seen.get(arm) ?? 0;
    seen.set(arm, c + 1);
    return { arm, convert: Math.floor((c + 1) * rate) > Math.floor(c * rate) };
  });
}

export async function runProbeCommand(argv: string[], env: Env): Promise<CommandOutput> {
  let values: Record<string, string | boolean | undefined>;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        env: { type: "string" },
        flag: { type: "string" },
        event: { type: "string" },
        visitors: { type: "string", default: "200" },
        rate: { type: "string", default: "0.3" },
        "api-url": { type: "string" },
      },
    }));
  } catch (e) {
    return { code: 2, stdout: "", stderr: `${(e as Error).message}\n\n${PROBE_USAGE}\n` };
  }
  const { env: envKey, flag, event } = values as Record<string, string | undefined>;
  const visitors = Number(values.visitors);
  const rate = Number(values.rate);
  if (!envKey || !flag || !event || !(visitors > 0) || !(rate > 0 && rate < 1))
    return { code: 2, stdout: "", stderr: `${PROBE_USAGE}\n` };

  const apiUrl = resolveApiUrl(values["api-url"] as string | undefined, env);
  const flagsmith = new Flagsmith({
    environmentKey: envKey,
    enableEvents: true,
    ...(isFlagsmithCloud(apiUrl)
      ? {}
      : { apiUrl: `${apiUrl}/api/v1/`, eventProcessorConfig: { eventsApiUrl: `${apiUrl}/api/` } }),
  });
  const run = randomUUID().slice(0, 8);
  const served: string[] = [];
  const ids: string[] = [];
  for (let i = 0; i < visitors; i++) {
    const identifier = `twoheads-probe-${run}-${i}`;
    const f = await flagsmith.getExperimentFlag(flag, identifier, { twoheads_probe: true });
    ids.push(identifier);
    served.push(String(f.value ?? "control"));
  }
  const plan = probePlan(served, rate);
  plan.forEach((p, i) => {
    if (p.convert) flagsmith.trackEvent(event, { identifier: ids[i] as string });
  });
  await flagsmith.close(10_000);

  const arms = [...new Set(served)];
  const lines = arms.map((a) => {
    const rows = plan.filter((p) => p.arm === a);
    return `  ${a.padEnd(16)} ${String(rows.length).padStart(5)} exposed  ${String(rows.filter((p) => p.convert).length).padStart(5)} converted`;
  });
  return {
    code: 0,
    stdout: `Probe ${run}: ${visitors} simulated visitors on ${flag}, ${Math.round(rate * 100)}% conversion in every arm.\n${lines.join("\n")}\nSynthetic traffic: it proves the wiring, not a winner. Identifiers start with twoheads-probe-${run}-.\n`,
    stderr: "",
  };
}
