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
- **Replications:** the same experiment runs twice, in two Flagsmith environments:
  - `claude-code`: Claude Code, headless, Sonnet.
  - `open-model`: opencode with an open-weight coding model served by Venice (model fixed below).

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

- **A/A first** (open-model, 20 runs per arm, both arms get the official prompt): checks assignment
  and noise. No result is read from it except the sample ratio.
- **Main study:** at least 50 runs per arm per replication. Nobody reads the primary metric before
  that; the watcher only checks the sample ratio and the guardrails while runs come in.

## Decision rule (applied by `packages/arena/src/decision.ts`)

- **Stop** if the sample ratio fails (chi-square p < 0.001) or a guardrail breaches (Flagsmith's
  chance that the verify arm is worse ≥ 99% with ≥ 30 runs per arm). A stop pauses the experiment;
  resuming or completing it needs a person.
- At ≥ 50 runs per arm: **ship the verify step** in a replication if its chance to win on
  `run_trustworthy` is ≥ 95%. Otherwise keep the official prompt.
- The two replications are reported separately; agreement between them is reported, not assumed.

## Counting every run

- A run is written down before Flagsmith assigns it, and every assigned run is reported to Flagsmith
  (intent to treat): an agent that crashes, times out (25 minutes) or breaks the app is a failed run
  of its arm.
- Exceptions, both about the harness rather than the arm: if the agent never received a single answer
  from its model (provider or network failure), the run is retried under the same id, at most twice;
  if the oracle itself fails, the run is held and scored again from the untouched checkout. Both are
  listed in the results with counts.

## Fixed before the first run

- Open model for the `open-model` replication: _to be filled from the pilot before tagging_.
- Claude Code model: Sonnet (`--model sonnet`), Claude Code 2.1.331.
- opencode 1.19.6; Flagsmith arena image 2.295.2; Flagsmith CLI 2.0.0.

## Amendments

_None yet._
