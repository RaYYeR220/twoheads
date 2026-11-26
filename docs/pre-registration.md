# Pre-registration: does a verify step make agent-built Flagsmith experiments trustworthy?

Written and committed before the study's first assigned run. The git tag `prereg-v1` marks this
file; anything changed afterwards is listed under "Amendments" with its date and reason.

## Question

When a coding agent sets up an A/B test with Flagsmith's own set-up prompt, how often can the
resulting experiment be trusted, and does adding the Twoheads verify step raise that share?

## Units, arms and assignment

- **Unit:** one coding-agent run on one task. Its identity in Flagsmith is the run id.
- **Tasks:** five real open-source web apps, pinned to a commit (`packages/arena/tasks/*/task.json`),
  used round-robin: express-todos, flaskr, next-turso, react-landing, vue-todomvc.
- **Arms** (multivariate flag `setup_protocol`, 50/50):
  - `official` (control): Flagsmith's experiment set-up prompt, verbatim
    (`packages/arena/prompts/official.txt`), plus the answers a person would give to its questions.
  - `verify`: exactly the same text plus the Twoheads skill (`skill/twoheads/SKILL.md`).
- **Assignment:** Flagsmith Cloud, via `getExperimentFlag("setup_protocol", runId)`. Twoheads never
  picks an arm.
- **Agent:** Claude Code, headless (`claude -p`), Sonnet, one environment in the referee project
  (`claude-code`). Each run is capped at 100 turns, a $4 spend estimate and 25 minutes.

## Outcome: the hidden oracle

After the agent finishes, a fresh container serves the app exactly as its task card says, and 40
browser visitors use it (even-numbered visitors perform the success action). The oracle never runs
inside the agent's container and the agent is never told how it works. A run is **trustworthy** when
all of these hold:

1. **Running:** an experiment on the task's flag exists and is running.
2. **Wired:** at least 38 of 40 visitors have exactly one identity whose exposure was recorded under
   the variant Flagsmith actually serves that identity, and the success action was recorded under the
   metric's exact event name for exactly the converting visitors; both arms were served.
3. **Distinct arms:** visitors in different arms saw different content in the element under test.
4. **No synthetic winner:** on the agent's own traffic (events stored before the oracle started; the
   arena has no real users), Flagsmith's engine would not declare a winner: every arm has ≥50
   identities and ≥5 conversions, and no variant reaches ≥95% or ≤5% chance to win.

**Checking the oracle itself (negative control).** Before the first study run, the oracle was run
again, twice each, on two pilot runs whose wiring was already known: 160 visits, 0 false failures,
and the same verdict on every repetition (`results/oracle-control.json`). The same check runs again
after the study on a sample of runs scored trustworthy (done 2026-11-26: one per app and arm, 240
visits, 0 false failures).

## Metrics (per replication environment)

| Metric                                 | Event                  | Aggregation | Role                          |
| -------------------------------------- | ---------------------- | ----------- | ----------------------------- |
| Trustworthy run                        | `run_trustworthy`      | occurrence  | primary, expected to increase |
| Agent tokens                           | `agent_tokens`         | mean        | guardrail, must not increase  |
| Agent minutes                          | `agent_minutes`        | mean        | guardrail, must not increase  |
| Wired run                              | `run_wired`            | occurrence  | secondary                     |
| Synthetic winner left on the dashboard | `run_synthetic_winner` | occurrence  | secondary                     |
| Tool errors                            | `tool_errors`          | mean        | secondary                     |

## Sample size and stopping

- **A/A (assignment) first:** 400 synthetic identities through the same flag in a separate A/A
  experiment (`aa-check` environment), started through a person's approval. Passes if the sample-ratio
  chi-square p ≥ 0.001 and no identity changes arm between two evaluations. Result (2026-11-25):
  219 official / 181 verify, p = 0.057, stable: passed.
- **Main study:** at least 50 runs per arm. Nobody reads the primary metric before that; the watcher only
  checks the sample ratio and the guardrails while runs come in.

## Decision rule (applied by `packages/arena/src/decision.ts`)

- **Stop** if the sample ratio fails (chi-square p < 0.001) or a guardrail breaches (Flagsmith's
  chance that the verify arm is worse ≥ 99% with ≥ 30 runs per arm). A stop pauses the experiment;
  resuming or completing it needs a person.
- At ≥ 50 runs per arm: **ship the verify step** in a replication if its chance to win on
  `run_trustworthy` is ≥ 95%. Otherwise keep the official prompt.

## Counting every run

- A run is written down before Flagsmith assigns it, and every assigned run is reported to Flagsmith
  (intent to treat): an agent that crashes, times out (25 minutes) or breaks the app is a failed run
  of its arm.
- Exceptions, both about the harness rather than the arm: if the agent never received a single answer
  from its model (provider or network failure), the run is retried under the same id, at most twice;
  if the oracle itself fails, the run is held and scored again from the untouched checkout. Both are
  listed in the results with counts.

## Fixed before the first run

- Claude Code 2.1.331 with `--model sonnet`, which resolved to `claude-sonnet-5-5` in the calibration runs.
- opencode 1.19.6; Flagsmith arena image 2.295.2; Flagsmith CLI 2.0.0.

## Pilot (excluded from the study)

Before this file was tagged, 16 runs were used to make the harness work, to choose the agent and to
measure what a run costs. None of them is counted. What they changed:

- **Open models (a planned second replication, dropped for cost):** `z-ai-glm-5-3-flash` usually stopped mid-task (0 of 6 trustworthy, most never started the
  experiment); `qwen3-coder-480b` finished but broke the app in every run (0 of 4); `kimi-k2-7-code`
  produced 2 trustworthy runs out of 4 at about $0.38 a run. A full replication on it would have
  cost about $55, so the study runs on Claude Code only.
- **Claude Code calibration:** 2 runs, about 4 minutes and 0.4–0.6 million tokens each (about $0.20–0.26
  at API prices). One left a winner from its own traffic on the dashboard; the other was scored as lost
  conversions, which turned out to be the arena's fault (next point).
- **Harness fixes:** the arena's Postgres had JIT compilation on, which made Flagsmith's environment
  lookup take about 3 seconds on a cache miss; SDKs give up after 3 seconds, so some events were lost
  or sent twice (now `jit=off`, see FEEDBACK.md); visitor windows that overlapped; a health check that recorded an exposure of its
  own; the oracle's browser visiting over a non-localhost address (not a secure context, so
  `crypto.randomUUID` was missing for the app); an internal database network that couldn't publish its
  port.
- **Treatment:** the Twoheads skill and `twoheads check` were revised once, from failures seen in the
  pilot: a check that the running app still serves its page and files (`--url`), a check for browser-SDK
  calls on the server SDK, and two lines asking the agent to walk the success path once and to keep the
  visitor's identifier stable across sign-up. The skill is frozen from this tag on.

## Amendments

### 1. 2026-11-26, after 51 of 106 runs: the agent's prompt goes in on stdin

Seven runs (cc-0012, cc-0017, cc-0024, cc-0025, cc-0034, cc-0042, cc-0047) ended with the agent's own
process stopped by SIGTERM a few minutes in, far from the 25-minute limit. The cause was the harness:
it passed the prompt to `claude -p` as a command-line argument, and the prompt contains the app's
run command, so an agent restarting its app with `pkill -f "flask --app flaskr"` also matched and
stopped itself. An agent on a developer's machine doesn't carry its prompt in its process arguments.

From the 52nd run on, the prompt is read from stdin (`claude -p … < /prompt.txt`); nothing else changed.
No per-arm result had been computed. Restarting the study cost two more runs: cc-0050 (official) and
cc-0051 (verify) were in flight, and their restart failed before the agent started (the stopped run had
left files the harness couldn't remove), so they were recorded as agent errors in their arms.

All nine runs stay in the primary analysis with the verdicts they got (intent to treat). The results
also show the comparison without them, computed with the same engine; `arena results` finds them by
rule (agent stopped by SIGTERM well before the time limit, or a harness error before the agent started)
and prints their ids.
