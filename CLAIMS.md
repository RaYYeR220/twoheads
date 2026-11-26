# Claims and evidence

Every claim in the README, where its evidence is, and how to check it yourself. The study's per-run
records are in `results/runs.jsonl` (107 lines; no keys, paths or prompts).

## The study

| Claim | Evidence | Check |
|---|---|---|
| With Flagsmith's prompt, 9 of 51 agent-built experiments were trustworthy; with the Twoheads step, 24 of 56 | `results/runs.jsonl`, `results/study.json` | `jq -s 'group_by(.arm)[] \| {arm: .[0].arm, runs: length, trustworthy: map(select(.trustworthy)) \| length}' results/runs.jsonl` |
| 17 of 51 official runs left a winner from simulated traffic on the dashboard; 0 of 56 with Twoheads | `results/runs.jsonl` (`class: synthetic_winner`) | `jq -s 'map(select(.class=="synthetic_winner")) \| group_by(.arm) \| map({arm: .[0].arm, n: length})' results/runs.jsonl` |
| Flagsmith assigned every run's arm and computed the result: 95.7% chance to win, lift +142.9% (95% interval −20.4% to +306.1%) | `results/study.json` → `assessment`, read from Flagsmith Cloud's results API for experiment 482 | The results page of experiment 482 on Flagsmith Cloud (`docs/img/flagsmith-experiment-482.png`); `packages/arena/src/referee.ts` is the only code that assigns an arm, via `getExperimentFlag("setup_protocol", runId)` |
| The decision rule was fixed before the first run | `docs/pre-registration.md` at git tag `prereg-v1`; amendment 1 after it | `git show prereg-v1:docs/pre-registration.md`; `git log prereg-v1..main -- docs/pre-registration.md` |
| The traffic split was healthy: 51 / 56, sample-ratio p = 0.63 | `results/study.json` → `assessment.srmP` | `packages/core/src/stats/srm.ts` (chi-square); Flagsmith's own `srm_p_value` is null, see FEEDBACK §1 |
| Guardrails held: tokens and minutes per run did not get worse | `results/study.json` → `assessment.guardrails` | median minutes 3.3 vs 3.5 in the README table |
| A/A passed before the study: 219 / 181, p = 0.057, every identity kept its arm | `results/aa.json` | `packages/arena/src/assignmentCheck.ts` |
| Nine runs broken by our harness count as failures; without them 9 of 50 vs 24 of 48 | `results/runs.jsonl` (`harnessBroke`), amendment 1 | `jq -s 'map(select(.harnessBroke \| not)) \| group_by(.arm)[] \| {arm: .[0].arm, runs: length, trustworthy: map(select(.trustworthy)) \| length}' results/runs.jsonl` |

## The oracle

| Claim | Evidence | Check |
|---|---|---|
| A run is trustworthy only if real browser visitors land in Flagsmith in the variant they saw, conversions arrive under the metric's event for the same identity, the arms differ, and the agent's own traffic shows no winner | `packages/arena/src/oracle/verdict.ts`, pre-registration "Outcome" | `pnpm test` (verdict tests) |
| 0 false failures in 400 visits on runs with known wiring (160 before the study, 240 after) | `results/oracle-control.json` | `arena oracle-control <run> <task> <reps>` on the arena VM |
| The agent never sees the oracle | The oracle starts after the agent's run has ended, in its own containers, and no prompt describes it; `packages/arena/src/run.ts`, `packages/arena/src/oracle/run.ts` | — |

## Findings about Flagsmith (FEEDBACK.md)

| Claim | Evidence |
|---|---|
| The browser SDK drops visitors who leave within 10 seconds: the same run went from 0 of 40 to 40 of 40 with 11-second visits, and with `flushInterval: 1000` | `results/diagnostics.json`; `@flagsmith/flagsmith` 12.6.0 source, `flushInterval` default `1e4` |
| Self-hosted with Postgres JIT on, SDK requests take ~3 s and events get lost | FEEDBACK §6 (`EXPLAIN ANALYZE`: 2,840 ms with JIT, 2.4 ms without) |
| `srm_p_value` is always null | FEEDBACK §1 |
| Our statistics reproduce Flagsmith's experimentation engine to 6 decimal places | `packages/core/test/stats.test.ts` (fixtures from a real Flagsmith results response) |

## Not claimed

- That the Twoheads step makes every agent or model better. One agent (Claude Code 2.1.331, Sonnet
  `claude-sonnet-5-5`), five apps, about 50 runs per arm; the interval for the lift is wide.
- That any variant copy in the agents' experiments is better. The oracle's visitors are scripted; they
  test the measurement, not the copy.
- That the absolute trustworthy rates transfer to other set-ups. They depend on the oracle's definition
  and its short visits (see the browser-only apps in the README).
- That `twoheads approve` stops an agent that impersonates you in your own shell. It stops an agent from
  changing a live experiment on its own initiative. For a hard boundary, run the MCP server where the
  agent can't reach the approval store.
- That the `browser-flush` check was part of the tested step. It was added after the study, from what
  the study found.
