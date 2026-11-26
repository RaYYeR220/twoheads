import Link from "next/link";
import { Footer, Nav } from "../components/Chrome";
import { RunWall, type WallRun } from "../components/RunWall";
import { CLASS_LABEL, getRuns, getStudy, pct } from "../lib/data";

export default function Home() {
  const runs = getRuns();
  const study = getStudy();
  const wall: WallRun[] = runs.map((r) => ({
    id: r.id,
    arm: r.arm,
    task: r.task,
    tone: r.tone,
    cls: r.cls,
    clsLabel: CLASS_LABEL[r.cls] ?? r.cls,
    minutes: r.minutes,
    tokens: r.tokens,
    visits: r.visits,
    flag: r.flag,
  }));
  const o = study.arms.official;
  const v = study.arms.verify;
  const synthetic = (arm: "official" | "verify") =>
    runs.filter((r) => r.arm === arm && r.cls === "synthetic_winner").length;
  const p = study.assessment?.primary;
  return (
    <>
      <Nav overlay />
      <main>
        <RunWall
          runs={wall}
          proof={
            <>
              Flagsmith's prompt:{" "}
              <b>
                {o.trustworthy} of {o.runs}
              </b>{" "}
              trustworthy, {synthetic("official")} made-up winners. Plus Twoheads:{" "}
              <b>
                {v.trustworthy} of {v.runs}
              </b>
              , {synthetic("verify")} made-up winners.
              {p ? (
                <>
                  {" "}
                  Flagsmith: <b>{(p.chanceToWin * 100).toFixed(1)}%</b> chance to win, shipped.
                </>
              ) : null}
            </>
          }
        />

        <section className="band">
          <div className="wrap">
            <h2>What one verify step changed.</h2>
            <p className="lead">
              {o.runs + v.runs} runs of Claude Code on five real open-source apps. Flagsmith assigned the arm
              of every run and computed the result; the plan was fixed before the first run.
            </p>
            <div className="nums">
              <div className="num">
                <div className="k">trustworthy experiments</div>
                <div className="v">
                  {pct(o.trustworthy, o.runs)} <span className="arrow">→</span> {pct(v.trustworthy, v.runs)}
                </div>
                <p>
                  {o.trustworthy} of {o.runs} with Flagsmith's set-up prompt; {v.trustworthy} of {v.runs} with
                  the same prompt plus Twoheads.
                </p>
              </div>
              <div className="num">
                <div className="k">winners made up by the agent's own test traffic</div>
                <div className="v">
                  <span className="hot">{synthetic("official")}</span> <span className="arrow">→</span>{" "}
                  {synthetic("verify")}
                </div>
                <p>
                  Without Twoheads, a third of the runs left a decided "winner" on the Flagsmith dashboard
                  that came only from simulated traffic.
                </p>
              </div>
              <div className="num">
                <div className="k">Flagsmith's verdict</div>
                <div className="v">{p ? `${(p.chanceToWin * 100).toFixed(1)}%` : "–"}</div>
                <p>
                  chance that the Twoheads step wins
                  {p
                    ? ` (lift +${(p.lift * 100).toFixed(0)}%, 95% interval ${(p.ciLow * 100).toFixed(0)}% to +${(p.ciHigh * 100).toFixed(0)}%)`
                    : ""}
                  . The pre-registered rule says ship, and a person approved it.
                </p>
              </div>
            </div>
            <p className="note">
              Both browser-only apps failed in both arms: Flagsmith's browser SDK holds events for 10 seconds
              and drops them when a visitor leaves sooner. <Link href="/lab#browser">How we found that</Link>.
            </p>
          </div>
        </section>

        <section className="how" id="how">
          <div className="wrap">
            <h2>How a tile gets its colour.</h2>
            <p className="lead">
              Every run is a unit in a Flagsmith Cloud experiment (#{study.experiment?.experimentId ?? 482},
              environment <code>claude-code</code>).
            </p>
            <div className="steps">
              <div className="step">
                <span className="ix">01</span>
                <h3>Assign</h3>
                <p>
                  Flagsmith picks the arm through the flag <code>setup_protocol</code>. <code>official</code>{" "}
                  is Flagsmith's own coding-agent set-up prompt, verbatim. <code>verify</code> is the same
                  prompt plus the Twoheads skill.
                </p>
                <span className="real">
                  left half <b>official</b> · right half <b>verify</b>
                </span>
              </div>
              <div className="step">
                <span className="ix">02</span>
                <h3>Build</h3>
                <p>
                  Claude Code, headless in a container, sets up an A/B test in a real open-source app against
                  its own self-hosted Flagsmith, with nobody there to answer its questions.
                </p>
                <span className="real">
                  express-todos · flaskr · next-turso · react-landing · vue-todomvc
                  <br />
                  guardrails <b>agent_tokens</b> · <b>agent_minutes</b>
                </span>
              </div>
              <div className="step">
                <span className="ix">03</span>
                <h3>Judge</h3>
                <p>
                  A hidden oracle sends 40 browser visitors through the changed app and checks each one
                  against what Flagsmith stored, then reports the run's outcome back to Flagsmith.
                </p>
                <span className="real">
                  metric <b>run_trustworthy</b> · each dot in a tile is one visitor
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
