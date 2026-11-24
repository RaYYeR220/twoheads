#!/usr/bin/env node
import { CHECK_USAGE, runCheckCommand } from "./commands/check.ts";
import { PROBE_USAGE, runProbeCommand } from "./commands/probe.ts";

const HELP = `twoheads — catch A/B tests that can only land one way

${CHECK_USAGE}

${PROBE_USAGE}
`;

const [command, ...rest] = process.argv.slice(2);
const out =
  command === "check"
    ? await runCheckCommand(rest, process.env)
    : command === "probe"
      ? await runProbeCommand(rest, process.env)
      : { code: command && command !== "help" && command !== "--help" ? 2 : 0, stdout: HELP, stderr: "" };
process.stdout.write(out.stdout);
process.stderr.write(out.stderr);
process.exitCode = out.code;
