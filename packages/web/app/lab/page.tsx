import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Nav } from "../../components/Chrome";
import { DemoPanel } from "../../components/DemoPanel";
import { CLASS_LABEL, getRuns, getStudy, pct, REPO, TASK_LABEL } from "../../lib/data";

export const metadata: Metadata = { title: "The Lab · Twoheads" };

interface ControlFile {
  beforeStudy: { visits: number; falseFailures: number };
  afterStudy: { visits: number; falseFailures: number };
}

const fmt = (x: number) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;

export default function Lab() {
  const study = getStudy();
  const runs = getRuns();
  const control = JSON.parse(
    readFileSync(join(process.cwd(), "data", "oracle-control.json"), "utf8"),
  ) as ControlFile;
  const o = study.arms.official;
  const v = study.arms.verify;
  const a = study.assessment;
  const p = a?.primary;
  const classes = [...new Set([...Object.keys(o.classes), ...Object.keys(v.classes)])]
    .filter((c) => c !== "ok")
    .sort((x, y) => (v.classes[y] ?? 0) + (o.classes[y] ?? 0) - (v.classes[x] ?? 0) - (o.classes[x] ?? 0));
  const s = study.sensitivity;
  const visits = control.beforeStudy.visits + control.afterStudy.visits;
  const falseFails = control.beforeStudy.falseFailures + control.afterStudy.falseFailures;

  return (
    <>
      <Nav on="lab" />
      <main className="page">
        <div className="wrap">
          <div className="eyebrow">THE LAB · STUDY COMPLETE</div>
          <h1>Flagsmith ran the experiment. Twoheads shipped.</h1>
          <p className="lead">
            Does adding a verify step to Flagsmith's coding-agent set-up prompt make the A/B tests agents
            build trustworthy? {o.runs + v.runs} Claude Code runs, arms assigned by Flagsmith Cloud experiment
            #{study.experiment?.experimentId}, the plan{" "}
            <a href={`${REPO}/blob/main/docs/pre-registration.md`}>fixed in advance</a>.
          </p>

          <div className="facts">
            <div className="fact">
              <div className="k">Flagsmith: chance to win</div>
              <div className="v">{p ? `${(p.chanceToWin * 100).toFixed(1)}%` : "–"}</div>
              <div className="s">
                {p
                  ? `lift ${fmt(p.lift)}, 95% interval ${fmt(p.ciLow)} to ${fmt(p.ciHigh)}`
                  : "collecting data"}
              </div>
            </div>
            <div className="fact">
              <div className="k">Trustworthy</div>
              <div className="v">
                {pct(o.trustworthy, o.runs)} → {pct(v.trustworthy, v.runs)}
              </div>
              <div className="s">
                {o.trustworthy} of {o.runs} vs {v.trustworthy} of {v.runs}
              </div>
            </div>
            <div className="fact">
              <div className="k">Traffic split</div>
              <div className="v">
                {a?.runsPerArm.official} / {a?.runsPerArm.verify}
              </div>
              <div className="s">sample-ratio p = {a?.srmP?.toFixed(2)}</div>
            </div>
            <div className="fact">
              <div className="k">A/A before the study</div>
              <div className="v">{study.aa?.passed ? "passed" : "–"}</div>
              <div className="s">
                {study.aa?.official} / {study.aa?.verify}, p = {study.aa?.srmP?.toFixed(3)}, no identity
                switched
              </div>
            </div>
          </div>

          <div className="shot" style={{ marginTop: 28 }}>
            <figure>
              {/* biome-ignore lint/performance/noImgElement: a static screenshot */}
              <img
                src="/flagsmith-experiment-482.webp"
                alt="Flagsmith Cloud, experiment 482 after it was completed: verify wins with 96% probability, +142.9% lift, rolled out to everyone"
                width={764}
                height={708}
                style={{ aspectRatio: "auto", objectFit: "contain", maxWidth: 764 }}
              />
              <figcaption>
                Flagsmith's own results page for the study, after the experiment was completed through
                Twoheads.
              </figcaption>
            </figure>
          </div>

          <section className="panel">
            <h2>Every run, by outcome</h2>
            <table className="data">
              <thead>
                <tr>
                  <th />
                  <th>Flagsmith's prompt</th>
                  <th>+ Twoheads</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Runs</td>
                  <td className="n">{o.runs}</td>
                  <td className="n">{v.runs}</td>
                </tr>
                <tr>
                  <td>
                    <b>Trustworthy experiments</b>
                  </td>
                  <td className="n">
                    {o.trustworthy} ({pct(o.trustworthy, o.runs)})
                  </td>
                  <td className="n">
                    {v.trustworthy} ({pct(v.trustworthy, v.runs)})
                  </td>
                </tr>
                {classes.map((c) => (
                  <tr className="sub" key={c}>
                    <td>↳ {CLASS_LABEL[c] ?? c}</td>
                    <td className="n">{o.classes[c] ?? 0}</td>
                    <td className="n">{v.classes[c] ?? 0}</td>
                  </tr>
                ))}
                <tr>
                  <td>Median minutes per run</td>
                  <td className="n">{o.medianMinutes}</td>
                  <td className="n">{v.medianMinutes}</td>
                </tr>
              </tbody>
            </table>
            <p className="note">
              <b>Decision, as pre-registered: ship verify.</b> {a?.reason} Guardrails held:{" "}
              {a?.guardrails
                .map(
                  (g) =>
                    `${g.event} ${g.chanceWorse !== null ? `${(g.chanceWorse * 100).toFixed(0)}% chance worse` : "–"}`,
                )
                .join(", ")}
              . The experiment was then completed with verify rolled out, through the Twoheads MCP server and
              a person's approval.
            </p>
          </section>

          <section className="panel grid2">
            <div>
              <h2>What our harness broke</h2>
              <div className="prose">
                <p>
                  Seven agents stopped their own process: restarting the app with <code>pkill -f</code>{" "}
                  matched the prompt, which the harness passed as a command-line argument. Two more runs
                  failed when we restarted the study to fix that. All nine stay in the numbers above as
                  failures (<a href={`${REPO}/blob/main/docs/pre-registration.md#amendments`}>amendment 1</a>
                  ).
                </p>
                {s ? (
                  <p>
                    Without them:{" "}
                    <b>
                      {s.official.trustworthy} of {s.official.runs}
                    </b>{" "}
                    ({pct(s.official.trustworthy, s.official.runs)}) vs{" "}
                    <b>
                      {s.verify.trustworthy} of {s.verify.runs}
                    </b>{" "}
                    ({pct(s.verify.trustworthy, s.verify.runs)})
                    {s.inference ? `, ${(s.inference.chanceToWin * 100).toFixed(1)}% chance to win` : ""}.
                  </p>
                ) : null}
              </div>
            </div>
            <div>
              <h2>Checking the checker</h2>
              <div className="prose">
                <p>
                  The oracle was run again on runs whose wiring was already known: before the study and after
                  it, one trustworthy run per app and arm.{" "}
                  <b>
                    {visits} visits, {falseFails} false failures.
                  </b>
                </p>
                <p>
                  On the way we found that the arena's Postgres, with JIT on, made Flagsmith's environment
                  lookup take 3 seconds, so SDK events timed out.{" "}
                  <a href="https://github.com/Flagsmith/flagsmith/issues/9132">Reported to Flagsmith</a>.
                </p>
              </div>
            </div>
          </section>

          <section className="panel" id="browser">
            <h2>Why the browser-only apps failed in both arms</h2>
            <table className="data">
              <thead>
                <tr>
                  <th>App (exploratory, not pre-registered)</th>
                  <th>Flagsmith's prompt</th>
                  <th>+ Twoheads</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(study.byTask ?? {})
                  .sort(([x], [y]) => x.localeCompare(y))
                  .map(([task, arms]) => (
                    <tr key={task}>
                      <td>{TASK_LABEL[task] ?? task}</td>
                      <td className="n">
                        {arms.official.trustworthy} of {arms.official.runs}
                      </td>
                      <td className="n">
                        {arms.verify.trustworthy} of {arms.verify.runs}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <div className="prose">
              <p>
                Flagsmith's browser SDK keeps events in a buffer and sends them every 10 seconds; it doesn't
                send them when the page closes. Our visitors stayed 3–6 seconds, so their exposures never
                arrived. The same experiment (<Link href="/runs/cc-0104">cc-0104</Link>) scored <b>0 of 40</b>{" "}
                with those visits, <b>40 of 40</b> with 11-second visits, and <b>40 of 40</b> with one line,{" "}
                <code>flushInterval: 1000</code>. Real visitors who leave that fast drop out of real
                experiments too.
              </p>
              <p>
                <a href="https://github.com/Flagsmith/flagsmith-js-client/issues/445">
                  Reported to Flagsmith
                </a>
                , and <code>twoheads check</code> now warns about it (added after the study, so not part of
                what was tested).
              </p>
            </div>
          </section>

          <section className="panel" id="try">
            <h2>Start a run yourself</h2>
            <p className="note">
              The live arena runs a capped open model (Kimi K2.7 on Venice), not the study's agent, through
              the same harness and oracle. Pick an app and a prompt; the result appears here.
            </p>
            <DemoPanel />
          </section>

          <section className="panel" id="runs">
            <h2>All {runs.length} runs</h2>
            <table className="data">
              <thead>
                <tr>
                  <th>Run</th>
                  <th>Prompt</th>
                  <th>App</th>
                  <th>Outcome</th>
                  <th className="hide-s">Visitors right</th>
                  <th className="hide-s">Minutes</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td className="n">
                      <Link href={`/runs/${r.id}`}>{r.id}</Link>
                    </td>
                    <td>{r.arm === "verify" ? "+ Twoheads" : "Flagsmith's"}</td>
                    <td>{r.task}</td>
                    <td>
                      <span
                        className={`pill ${r.trustworthy ? "good" : r.tone === "synthetic_winner" ? "bad" : ""}`}
                      >
                        {CLASS_LABEL[r.cls] ?? r.cls}
                      </span>
                      {r.harnessBroke ? <span className="pill"> harness</span> : null}
                    </td>
                    <td className="n hide-s">
                      {r.visits ? `${[...r.visits].filter((x) => x === "o").length}/40` : "–"}
                    </td>
                    <td className="n hide-s">{r.minutes ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
