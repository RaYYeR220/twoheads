# Feedback for the Flagsmith team

Things we ran into while building on Flagsmith Experimentation (self-hosted 2.295.2 and Cloud),
each with how to see it and what would help. Written from the point of view of someone wiring
experiments with a coding agent, which is the path your docs recommend.

## 1. `srm_p_value` is null for every experiment

**Seen:** every experiment we created through the API reported `"srm_p_value": null`, including
two with 300 identities on a 50/50 split (`packages/core/test/fixtures/r8`, `r10`).

**Why:** `experimentation/services.py::_expected_variant_shares` reads the split from the
environment's default feature state, which starting an experiment resets to 0%; the TODO there says
so, and PR #8798 is parked.

**What would help:** read the split from the experiment's rollout (`GET …/experiments/{id}/` already
returns `experiment_rollout`). Until then the dashboard can't warn about a broken split. Twoheads
computes it from that rollout instead (`packages/core/src/stats/srm.ts`).

## 2. A dashboard winner from simulated traffic looks exactly like a real one

**Seen:** following the set-up prompt's step 8 ("send test traffic with a short script"), agents
wrote scripts that convert the variant more often (`variant === "buy_now" ? 0.35 : 0.25`;
`{ "Buy now": 0.5, control: 0.2 }`). The results page then showed +61.5% at 99.2% and +89.0% at 99.7%
chance to win; in the second case both arms rendered the same button text.

**What would help:** in the prompt's step 8, ask for the same conversion rate in every arm and say
that simulated numbers are not a result; on the results page, flag identities whose events all
arrived in one burst. (`twoheads probe` sends an equal-rate smoke test; `twoheads check --synthetic`
fails a decided result on simulated traffic.)

## 3. Session ids are a trap as experiment identities

**Seen:** in an Express + Passport app, an agent identified visitors by `req.sessionID`. Passport
regenerates the session on login, so every sign-up conversion was recorded under a new id and never
joined its exposure: 20 of 40 visitors were lost and the dashboard didn't show it.

**What would help:** one line in the SDK docs ("use an id that survives login, or identify after
login and track both events under it").

## 4. The MCP server can't run an experiment, on purpose, and says so only in a prompt

The server leaves out start / pause / complete / refresh (`views.py`: "Deliberately not tagged for
MCP"), so `get_experiment_results` returns stale or null results unless something else refreshes
them. We think the reason (no approval step) is right; `@twoheads/mcp` exposes those actions only
behind a person's approval of a pre-registration card. If that pattern is useful, we'd be glad to
help bring it upstream.

## 5. Self-hosted open source allows one project per organisation

`MAX_PROJECTS_IN_FREE_PLAN = 1` is hard-coded in `api/app/settings/common.py`, so a second project
returns 403 "You do not have permission". It isn't mentioned in the self-hosting docs, and the error
doesn't say why. We create one organisation per sandbox instead.

## 6. Self-hosted: SDK requests take ~3 s on Postgres with JIT on, and events get lost

Filed as [Flagsmith/flagsmith#9132](https://github.com/Flagsmith/flagsmith/issues/9132).

With the official docker-compose (`postgres:15.5-alpine`, JIT on by default), about one SDK request
in five took just over 3 seconds. The time is in the environment-by-key query, the `UNION` of the
environment and `EnvironmentAPIKey` lookups with ~100 columns. Postgres JIT-compiles it on every
per-process cache miss: `EXPLAIN ANALYZE` shows 2,840 ms with `jit = on` and 2.4 ms with `jit = off`.

The Python SDK's event sender has a 3-second read timeout. So a conversion sent during a slow lookup
is retried and stored twice, or dropped ("Failed to send 1 events, attempt 1 of 3: Read timed out").
On an experiment wired correctly, 3 of 20 conversions disappeared, and the results looked like a
wiring bug. Fix: `command: ["postgres", "-c", "jit=off"]` in the compose file (we'd suggest it in
the official one). Making that query a `UNION ALL`, or caching across processes, would also avoid it.

## 7. The browser SDK loses everyone who leaves within 10 seconds

Filed as [Flagsmith/flagsmith-js-client#445](https://github.com/Flagsmith/flagsmith-js-client/issues/445).

**Seen:** in our study, 40 of the 42 agent-built experiments on the two browser-only apps (React +
Vite, Vue) recorded no exposures for our oracle's visitors, in both arms. The wiring was right. The
JS SDK (`@flagsmith/flagsmith` 12.6.0) buffers events and sends them every 10 seconds
(`flushInterval` defaults to `1e4`). It doesn't flush when the page is hidden or closed: no `keepalive`,
no `sendBeacon`. Our visitors stayed 3–6 seconds. The same run scored 40 of 40 when the visitors stayed
11 seconds. It also scored 40 of 40 with 3–6-second visits after one change:
`eventProcessorConfig: { flushInterval: 1000 }`.

**Why it matters:** real visitors who bounce never enter the experiment, and neither do quick
conversions. If one variant makes people leave sooner, that arm loses more exposures, and the result is
biased without any sample-ratio alarm.

**What would help:** flush on `pagehide` / `visibilitychange` with `fetch(..., { keepalive: true })` or
`navigator.sendBeacon`, and a shorter default interval for experiment exposures. Until then, mention
`flushInterval` in the experimentation docs and the coding-agent prompt. `twoheads check` now warns
when a browser app keeps the default.

## 8. The OpenFeature provider has no `track()`

`@openfeature/flagsmith-provider` 0.1.2 doesn't implement the OpenFeature tracking API, so teams on
OpenFeature can't send conversions to Experimentation through it.

## 9. Smaller things

- `POST /projects/{id}/features/{id}/mv-options/` needs `feature` in the body even though it's in the
  URL.
- The coding-agent prompt asks the agent to stop on any error; agents frequently wrote their own API
  scripts instead (one sent `"type": "FLAG"` and created a standard flag).
- `experimentation-demo-app` linked from the hackathon resources returns 404.
