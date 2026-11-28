# Twoheads

**Your A/B test has a winner. Your agent wrote it.**

Flagsmith's docs hand you a prompt that lets a coding agent set up an A/B test in minutes. We gave
that prompt to Claude Code 107 times on five real open-source apps. Then we checked every experiment it
built by sending 40 browser visitors through it.

- With Flagsmith's prompt alone, **9 of 51** experiments could be trusted. **17 of 51** left a winner
  on the Flagsmith dashboard that the agent's own test script had made up.
- With the Twoheads step added, **24 of 56** could be trusted, and **none** left a made-up winner.

The arm of every run was assigned by a Flagsmith experiment, and Flagsmith computed the result: a
95.7% chance that the Twoheads step wins. The plan was fixed in advance, and by that plan the step
ships. The details, including what went wrong in our own harness, are below.

![Flagsmith Cloud, experiment 482 after it was completed: verify wins with 96% probability, +142.9%, rolled out to everyone](docs/img/flagsmith-experiment-482.png)

**Demo video (2 min):** [youtu.be/J11oJ4z5cDM](https://youtu.be/J11oJ4z5cDM)

**Live:** [twoheads-lab.vercel.app](https://twoheads-lab.vercel.app): every run on one wall, each with its 40 visitors and
what they saw, and a button that starts a new run.

Twoheads is the check that runs before you believe that dashboard:

- **`twoheads check`** reads a live Flagsmith experiment and your code, and fails when the experiment
  can't pick a winner: never started, variants without keys, a conversion event the metric doesn't
  count, exposures in one arm only, a broken traffic split (Flagsmith's own sample-ratio value is
  always empty; we compute it), a winner on simulated traffic, the server SDK called like the browser
  one, a page whose bundle doesn't load, and browser events that are lost when a visitor leaves within
  10 seconds.
- **`twoheads probe`** sends a labelled smoke test with the same conversion rate in every arm, so the
  wiring is proven and no winner can appear.
- **An MCP server** with the experiment lifecycle Flagsmith's own server leaves out (start, pause,
  complete with a rollout), and only after a person approves a pre-registration card.
- **An agent skill** that puts those steps into any coding agent's set-up.
- **A GitHub Action** that runs the check on every pull request.

And a study that uses Flagsmith Experimentation itself as the referee: does adding the Twoheads step
to Flagsmith's prompt make agent-built experiments trustworthy?

<!-- results:start -->
### The study, 2026-11-26

A/A first: 400 identities split 219 / 181 (sample-ratio p = 0.057), every identity kept its arm — passed.

| | Official prompt | Official prompt + Twoheads |
|---|---|---|
| Runs | 51 | 56 |
| Trustworthy experiments | 9 (18%) | 24 (43%) |
| ↳ exposures missing | 23 | 25 |
| ↳ winner from simulated traffic | 17 | 0 |
| ↳ agent failed | 1 | 4 |
| ↳ identical arms | 1 | 1 |
| ↳ experiment never started | 0 | 1 |
| ↳ no experiment | 0 | 1 |
| Median minutes per run | 3.3 | 3.5 |

Flagsmith's result on `run_trustworthy`: lift 142.9%, 95% interval -20.4% to 306.1%, chance to win 95.7%.

Pre-registered decision: **ship verify**. Verify step wins on trustworthy runs: 95.7% chance to win, lift 142.9% (95% interval -20.4% to 306.1%).

Without the 9 runs the harness broke (amendment 1: cc-0012, cc-0017, cc-0024, cc-0025, cc-0034, cc-0042, cc-0047, cc-0050, cc-0051): official 9 of 50 (18%), verify 24 of 48 (50%). Lift 177.8%, chance to win 97.1%.

By app (exploratory, not part of the pre-registered analysis):

| App | Official prompt | Official prompt + Twoheads |
|---|---|---|
| express-todos | 2 of 11 | 10 of 11 |
| flaskr | 6 of 12 | 5 of 10 |
| next-turso | 1 of 8 | 9 of 13 |
| react-landing | 0 of 9 | 0 of 12 |
| vue-todomvc | 0 of 11 | 0 of 10 |

Every number above is generated from `results/study.json` by `arena results`.
<!-- results:end -->

### What the numbers mean

- **Made-up winners disappeared.** Flagsmith's prompt asks the agent to send test traffic. Without
  Twoheads, a third of the runs left a decided "winner" on the dashboard that came only from their own
  simulated traffic. With Twoheads, the probe sends the same conversion rate to every arm and
  the check fails a "winner" built on simulated traffic.
- **The two browser-only apps failed in both arms, and the study found out why.** Flagsmith's browser
  SDK buffers events for 10 seconds and doesn't send them when the page closes. Our visitors stayed 3–6
  seconds, so their exposures never arrived. The same experiment scored 40 of 40 with 11-second visits,
  and also with `flushInterval: 1000` (`results/diagnostics.json`). Real visitors who leave that fast
  drop out of real experiments too. `twoheads check` now warns about it; that check was added after the
  study and was not part of the step we tested. On the three apps that render on the server, the
  numbers were 9 of 31 without Twoheads and 24 of 34 with it (exploratory).
- **Our own harness broke nine runs, and they still count.** Seven agents stopped their own process by
  restarting the app with `pkill -f`, because the harness passed the prompt as a command-line argument.
  Two more failed when we restarted the study to fix that. The pre-registration records this as
  amendment 1. All nine stay in the primary numbers as failures; the line above shows the result without
  them.
- **The oracle was checked against itself.** It was run again on runs whose wiring was known: 160
  visits before the study and 240 after it (one trustworthy run per app and arm), with 0 false failures
  (`results/oracle-control.json`).


## Try it

The CLI is one file with no install step (Node 24+):

```bash
curl -fsSLo twoheads.mjs https://raw.githubusercontent.com/RaYYeR220/twoheads/main/action/dist/twoheads.mjs
node twoheads.mjs check --env <environment key> --flag <flag> --repo . --url http://localhost:3000 --synthetic
```

`twoheads` reads the same credentials as the Flagsmith CLI: `FLAGSMITH_API_KEY`, or the host-scoped
`FLAGSMITH_API_KEY_localhost_8000` for a self-hosted instance. Exit code 0 means no failing checks,
1 means at least one, 2 means a usage or network error.

```text
Twoheads check · Checkout button copy (#2) · checkout_button_copy · running

✔ Experiment is running — Status is running.
✔ Every variant has a key — buy_now
✔ The code sends the metric's event — Found "purchase".
! Arms differ — Variant "buy_now" shows "Buy now", which is already the text in public/index.html.
✔ Traffic split matches the configuration (SRM) — control 161 vs buy_now 139 on a 50%/50% split: p = 0.204
✖ No winner from simulated traffic — The dashboard calls "buy_now" winning (99.7% chance to win, +89.0% lift),
  but all of this traffic is simulated, so the script picked that result.
```

That is the real output on one of the agent-built experiments above.

## Set up

**The MCP server** (check, refresh, and start / pause / complete only after a person approves):

```bash
git clone https://github.com/RaYYeR220/twoheads && cd twoheads
pnpm install && pnpm -r build
claude mcp add twoheads --env FLAGSMITH_API_KEY=<organisation API key> -- node "$PWD/packages/mcp/dist/server.js"
```

When an agent asks to start, pause or complete an experiment, it files a card. You approve it in a
terminal with `node action/dist/twoheads.mjs approve <request id>`, which asks you to type the experiment
id. `--http` serves the same tools over Streamable HTTP with `TWOHEADS_MCP_TOKEN`, so the key and the
approvals stay on a server the agent can't reach.

**The skill**: copy `skill/twoheads` into your agent's skills folder (`~/.claude/skills/twoheads` for
Claude Code). It runs after Flagsmith's own set-up prompt.

**The GitHub Action**: see [`action/README.md`](action/README.md).

**The arena** (to reproduce the study, needs Docker and a Linux host):

```bash
packages/arena/compose/up.sh                      # self-hosted Flagsmith 2.295.2 with JIT off
bash packages/arena/docker/build.sh                # agent, base and oracle-browser images
node --conditions=source packages/arena/src/cli.ts prepare-tasks
node --conditions=source packages/arena/src/cli.ts study claude-code 106 3 main
node --conditions=source packages/arena/src/cli.ts results results/study.json
```

The study needs `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`), a Flagsmith Cloud project set up
with `referee-setup`, and its keys; see `docs/pre-registration.md` for the exact protocol.

## How it works

```text
           Flagsmith Cloud (the referee)                    Self-hosted Flagsmith (the arena)
   ┌───────────────────────────────────────┐        ┌──────────────────────────────────────────┐
   │ flag setup_protocol: official | verify│        │ one organisation per run                 │
   │ experiment: run_trustworthy, guardrails│        │ agent container ──► app + Flagsmith SDK  │
   └──────▲──────────────────────┬─────────┘        │ oracle: 40 browser visitors ──► events   │
          │ outcome events       │ arm for this run  └───────────────┬──────────────────────────┘
          │                      ▼                                    │ verdict
   ┌──────┴──────────────────────────────────────────────────────────▼──────────────┐
   │ orchestrator: record the run → ask Flagsmith for its arm → run the agent with  │
   │ that arm's prompt → score it with the oracle → send the outcome to Flagsmith   │
   └────────────────────────────────────────────────────────────────────────────────┘
```

- **The arena** runs Flagsmith's own docker-compose (2.295.2). Each run gets its own organisation,
  project, environment and keys, and the agent works in a container on a copy of a real open-source
  app (Express, Flask, Next.js, React + Vite, Vue).
- **The oracle** never runs where the agent can see it. It serves the agent's app, sends 40 browser
  visitors through it (half do the success action), and reads what Flagsmith stored. A run is
  trustworthy when every visitor was recorded in the variant it actually saw, conversions landed under
  the metric's event for the same identity, the arms really look different, and the agent's own
  traffic doesn't already show a "winner".
- **The referee** is Flagsmith Cloud. `getExperimentFlag("setup_protocol", runId)` decides each run's
  arm; the outcome goes back as events (`run_trustworthy`, `agent_tokens`, `agent_minutes`, …) and
  Flagsmith computes the result. The plan was fixed in advance: [pre-registration](docs/pre-registration.md).

## How we use Flagsmith

| Flagsmith piece | What it does here |
|---|---|
| Experimentation (Cloud) | Assigns every study run its arm and computes the result; an A/A check ran first |
| Experimentation (self-hosted) | Every agent run builds a real experiment in its own sandbox organisation |
| Admin API | Snapshots experiments, metrics and results; starts, pauses and completes experiments |
| Node and JS SDKs | `getExperimentFlag` exposures and `trackEvent` outcomes for the study and the probe |
| CLI conventions | Same credentials and host-scoped keys as `flagsmith`; agents use the CLI in the arena |
| The coding-agent prompt | Used verbatim as the control arm |
| The experimentation engine | Re-implemented (`packages/core/src/stats`) and checked against its own numbers to 6 decimals |

## Repository

| Path | |
|---|---|
| `packages/core` | Flagsmith clients, statistics, the checks, approvals |
| `packages/cli` | `twoheads check / probe / approve` |
| `packages/mcp` | MCP server (stdio and Streamable HTTP) |
| `packages/arena` | Sandboxes, oracle, orchestrator, referee, Lab API |
| `skill/twoheads` | The agent skill |
| `action` | The GitHub Action |
| `docs` | Pre-registration and notes |

```bash
pnpm install
pnpm test          # 119 tests
pnpm typecheck
```

## Tools we used

Claude Code helped write and review this code and its docs; every change was run against real
Flagsmith instances and covered by the tests. The agent under study is also Claude Code, run headless
in containers on the author's own subscription; nobody else's requests go through it. The live demo
on the Lab page uses a capped open model instead.

## What we don't claim

- The study measured one agent (Claude Code 2.1.331 with Sonnet, `claude-sonnet-5-5`) on five apps, about
  50 runs per arm. Other agents, models and codebases may behave differently, and the 95% interval for the
  lift is wide (−20% to +306%).
- The oracle's visitors are scripted browsers, not people. They test whether the experiment records
  what visitors see and do, not whether any copy is better.
- The trustworthy rates depend on the oracle's definition and its short visits (see the browser-only
  apps above). Both arms met the same oracle, so the comparison is fair, but its size depends on that
  definition too.
- `twoheads approve` on your own machine stops an agent from changing a live experiment on its own
  initiative; it is not a defence against an agent deliberately impersonating you in your own shell.
  For that, run the MCP server where the agent can't reach the approval store and approve in the Lab.
- The skill and the checks were revised once after a pilot, before the pre-registration was frozen; the
  pilot runs are not part of the study. The browser-flush check was added after the study.

## License

MIT
