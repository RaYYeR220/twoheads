# Twoheads

**Your A/B test has a winner. Your agent wrote it.**

Flagsmith's docs hand you a prompt that lets a coding agent set up an A/B test in minutes. We gave
that prompt to agents on real apps and checked every experiment they built by sending real browser
visitors through it. **None of the first five could be trusted.** Two of them came back with a
dashboard declaring a winner at 99.2% and 99.7% chance to win, and both winners were typed into the
agent's own traffic script (`variant === "buy_now" ? 0.35 : 0.25`). In one of them, both arms showed
the same button.

Twoheads is the check that runs before you believe that dashboard:

- **`twoheads check`** reads a live Flagsmith experiment and your code, and fails when the experiment
  can't pick a winner: never started, variants without keys, a conversion event the metric doesn't
  count, exposures in one arm only, a broken traffic split (Flagsmith's own sample-ratio value is
  always empty; we compute it), a winner on simulated traffic, the server SDK called like the browser
  one, a page whose bundle doesn't load.
- **`twoheads probe`** sends a labelled smoke test with the same conversion rate in every arm, so the
  wiring is proven and no winner can appear.
- **An MCP server** with the experiment lifecycle Flagsmith's own server leaves out (start, pause,
  complete with a rollout), and only after a person approves a pre-registration card.
- **An agent skill** that puts those steps into any coding agent's set-up.
- **A GitHub Action** that runs the check on every pull request.

And a study that uses Flagsmith Experimentation itself as the referee: does adding the Twoheads step
to Flagsmith's prompt make agent-built experiments trustworthy?

<!-- results:start -->
_The study is running. Results appear here from `results/study.json` once each arm has 50 runs._
<!-- results:end -->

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
pnpm test          # 111 tests
pnpm typecheck
```

## What we don't claim

- The study measures Claude Code (Sonnet) on five apps. Other agents, models and codebases may behave
  differently.
- The oracle's visitors are scripted browsers, not people. They test whether the experiment records
  what visitors see and do, not whether any copy is better.
- `twoheads approve` on your own machine stops an agent from changing a live experiment on its own
  initiative; it is not a defence against an agent deliberately impersonating you in your own shell.
  For that, run the MCP server where the agent can't reach the approval store and approve in the Lab.
- The skill and the checks were revised once after a pilot; the pilot runs are not part of the study
  (see the pre-registration).

## License

MIT
