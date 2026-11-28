# Toggle Wars checklist

Where each thing the judges look for lives in this repository.

## Track 01: Test Something Real

| Judges look for | Here |
|---|---|
| One experiment done well | One study, one question: does adding a verify step to Flagsmith's set-up prompt make agent-built experiments trustworthy? 107 runs, A/A first ([README](README.md#the-study-2026-11-26)) |
| A clear hypothesis | Written before the first run and frozen at git tag `prereg-v1` ([pre-registration](docs/pre-registration.md)); the approved card became the hypothesis of Flagsmith experiment 482 |
| Versions behind a flag | Multivariate flag `setup_protocol` (`official` / `verify`) on Flagsmith Cloud; each run's prompt comes from `getExperimentFlag("setup_protocol", runId)` (`packages/arena/src/referee.ts`) |
| A metric from real events | `run_trustworthy`, `run_wired`, `run_synthetic_winner`, `agent_tokens`, `agent_minutes`, `tool_errors`, each sent with `trackEvent` from the outcome of a real agent run checked by 40 real browser visits ([CLAIMS](CLAIMS.md)) |
| Results you can explain | Flagsmith's result (95.7% chance to win) next to the per-run records (`results/runs.jsonl`), the failure classes, what our own harness broke, and why the browser-only apps failed ([README](README.md#what-the-numbers-mean)) |

## Track 02: AI Agents and Feature Flags

| Judges look for | Here |
|---|---|
| Flagsmith CLI, API or MCP server | MCP server (`packages/mcp`) on the Admin API; `twoheads` CLI uses the Flagsmith CLI's credentials; agents in the arena use the Flagsmith CLI |
| Saves real time | `twoheads check` catches in seconds what took our oracle 40 browser visits: 17 of 51 made-up winners with the official prompt, 0 of 56 with the check in the loop |
| A human approves changes | Start, pause and complete (with a rollout) run only after a person approves a pre-registration card in a terminal (`twoheads approve`, typed experiment id, single use, 30-minute expiry). The study's own experiment was started that way |
| Clear output | One line per check with ✔ / ! / ✖ and a fix; `--json` for agents; job summary in the GitHub Action |

## Track 03: Build on Open Source Flagsmith

| Judges look for | Here |
|---|---|
| Self-hosted Flagsmith | The arena runs Flagsmith 2.295.2 from its own docker-compose; one organisation per agent run (`packages/arena/compose`, `packages/arena/src/provision.ts`) |
| Integrations and plugins | MCP server, agent skill, GitHub Action |
| Developer tools | `twoheads check / probe / approve`; 13 checks |
| Easy for others to reuse | One-file CLI (`action/dist/twoheads.mjs`), set-up steps in the README, findings for the Flagsmith team with measurements ([FEEDBACK](FEEDBACK.md)) |

## Submission rules

| Rule | Here |
|---|---|
| Public GitHub repository | this repository |
| README with set-up steps and how Flagsmith is used | [Set up](README.md#set-up), [How we use Flagsmith](README.md#how-we-use-flagsmith) |
| Short demo video | [youtu.be/J11oJ4z5cDM](https://youtu.be/J11oJ4z5cDM) |
| AI tools mentioned | [README](README.md#tools-we-used) |
