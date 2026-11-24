#!/usr/bin/env node
import { realTerminal, runApproveCommand } from "./commands/approve.ts";
import { CHECK_USAGE, runCheckCommand } from "./commands/check.ts";
import { PROBE_USAGE, runProbeCommand } from "./commands/probe.ts";

const HELP = `twoheads — catch A/B tests that can only land one way

${CHECK_USAGE}

${PROBE_USAGE}

Usage: twoheads approve [request id]

Approve an agent's request to start, pause or complete an experiment (lists waiting requests without an id).
Needs a person at a terminal: the request is shown in full and the experiment id has to be typed back.
`;

const [command, ...rest] = process.argv.slice(2);
const out =
  command === "check"
    ? await runCheckCommand(rest, process.env)
    : command === "probe"
      ? await runProbeCommand(rest, process.env)
      : command === "approve"
        ? await runApproveCommand(rest, process.env, realTerminal())
        : { code: command && command !== "help" && command !== "--help" ? 2 : 0, stdout: HELP, stderr: "" };
process.stdout.write(out.stdout);
process.stderr.write(out.stderr);
process.exitCode = out.code;
