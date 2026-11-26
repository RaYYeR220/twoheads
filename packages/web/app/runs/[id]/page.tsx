import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Nav } from "../../../components/Chrome";
import { CLASS_LABEL, getRun, getRuns, TASK_LABEL, TONE_LABEL, VISIT_LABEL } from "../../../lib/data";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRuns().map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${id} · Twoheads` };
}

const WHY: Record<string, string> = {
  ok: "Every visitor was recorded in the variant it saw, conversions arrived under the metric's event for the same visitor, the arms showed different content, and the agent's own test traffic left no winner.",
  synthetic_winner:
    "The wiring may be fine, but before any real visitor arrived, the dashboard already showed a decided winner made only by the agent's own test traffic. Anyone reading it would ship a result nobody measured.",
  identical_arms: "Both arms showed visitors the same content, so the experiment can't measure anything.",
  exposure_missing:
    "Visitors saw a variant, but Flagsmith never recorded that they did, so they are missing from the experiment.",
  exposure_wrong_variant: "Visitors were recorded in a different arm from the one they saw.",
  conversion_missing: "Visitors completed the success action, but the conversion never reached the metric.",
  identity_unstable: "A visitor's identity changed during the visit, splitting one person in two.",
  conversion_unexpected: "Conversions were recorded for visitors who never completed the success action.",
  event_name_mismatch: "Conversions were sent under an event name the metric doesn't count.",
  success_action_broken: "The app's success action stopped working.",
  single_arm: "Only one arm was ever served.",
  not_running: "The experiment was created but never started.",
  no_experiment: "No experiment was set up on the task's flag.",
  app_not_starting: "The changed app no longer starts.",
  agent_error: "The agent stopped before finishing.",
  agent_timeout: "The agent ran out of time (25 minutes).",
};

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) notFound();
  const all = getRuns();
  const i = all.findIndex((r) => r.id === run.id);
  const prev = all[i - 1];
  const next = all[i + 1];
  const okCount = [...run.visits].filter((x) => x === "o").length;
  const codes = [...new Set(run.visits)];
  return (
    <>
      <Nav />
      <main className="page">
        <div className="wrap">
          <div className="eyebrow">
            RUN {run.id.toUpperCase()} · CLAUDE CODE ·{" "}
            {run.arm === "verify" ? "FLAGSMITH'S PROMPT + TWOHEADS" : "FLAGSMITH'S PROMPT"}
          </div>
          <h1>{TONE_LABEL[run.tone][0]?.toUpperCase() + TONE_LABEL[run.tone].slice(1)}.</h1>
          <p className="lead">
            {WHY[run.cls] ?? CLASS_LABEL[run.cls] ?? run.cls}
            {run.harnessBroke ? (
              <>
                {" "}
                <b>This run was broken by our harness</b> (pre-registration, amendment 1); it still counts as
                a failure.
              </>
            ) : null}
          </p>

          <div className="facts">
            <div className="fact">
              <div className="k">App</div>
              <div className="v" style={{ fontSize: 22 }}>
                {run.task}
              </div>
              <div className="s">{TASK_LABEL[run.task]}</div>
            </div>
            <div className="fact">
              <div className="k">Flag · metric event</div>
              <div className="v" style={{ fontSize: 18, fontFamily: "var(--mono)" }}>
                {run.flag ?? "–"}
              </div>
              <div className="s">{run.metricEvent ?? "–"}</div>
            </div>
            <div className="fact">
              <div className="k">Agent</div>
              <div className="v">{run.minutes ?? "–"} min</div>
              <div className="s">
                {run.tokens ? `${Math.round(run.tokens / 1000)}k tokens` : "–"}
                {run.steps ? ` · ${run.steps} steps` : ""}
              </div>
            </div>
            <div className="fact">
              <div className="k">Oracle verdict</div>
              <div className="v" style={{ fontSize: 22 }}>
                {CLASS_LABEL[run.cls] ?? run.cls}
              </div>
              <div className="s">
                {run.visits ? `${okCount} of 40 visitors recorded right` : "no visitors served"}
              </div>
            </div>
          </div>

          {run.visits ? (
            <section className="panel">
              <h2>The 40 visitors</h2>
              <p className="note">
                Each dot is one browser visitor the oracle sent through the app. Ringed dots also did the
                success action.
              </p>
              <div className="dots" role="img" aria-label={`${okCount} of 40 visitors recorded right`}>
                {[...run.visits].map((c, k) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: visitors are positional
                    key={k}
                    title={`visitor ${k + 1}: saw "${run.seen[k] ?? ""}" · ${VISIT_LABEL[c] ?? c}`}
                    className={`dot ${c === "m" ? "miss" : c !== "o" ? "bad" : ""} ${run.converted[k] === "1" ? "conv" : ""}`}
                  />
                ))}
              </div>
              <div className="key">
                {codes.map((c) => (
                  <span key={c}>
                    <span
                      className={`dot ${c === "m" ? "miss" : c !== "o" ? "bad" : ""}`}
                      style={{
                        display: "inline-block",
                        width: 10,
                        height: 10,
                        marginRight: 6,
                        verticalAlign: -1,
                      }}
                    />
                    {VISIT_LABEL[c] ?? c} ({[...run.visits].filter((x) => x === c).length})
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {run.shots ? (
            <section className="panel">
              <h2>What the first visitors saw</h2>
              <div className="shots">
                {Array.from({ length: run.shots }, (_, k) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: screenshots are positional
                  <div className="shot" key={k}>
                    <figure>
                      {/* biome-ignore lint/performance/noImgElement: static screenshots, already compressed */}
                      <img
                        src={`/runs/${run.id}/visit-${k}.webp`}
                        alt={`Visitor ${k + 1} in ${run.id}`}
                        width={1000}
                        height={562}
                        loading="lazy"
                      />
                      <figcaption>
                        visitor {k + 1} · saw <b>{run.seen[k] || "–"}</b> ·{" "}
                        {VISIT_LABEL[run.visits[k] ?? ""] ?? "–"}
                      </figcaption>
                    </figure>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <nav className="pager" aria-label="Runs">
            {prev ? <Link href={`/runs/${prev.id}`}>← {prev.id}</Link> : <span />}
            <Link href="/lab#runs">all runs</Link>
            {next ? <Link href={`/runs/${next.id}`}>{next.id} →</Link> : <span />}
          </nav>
        </div>
      </main>
      <Footer />
    </>
  );
}
