"use client";

import { useEffect, useRef, useState } from "react";

const API = (process.env.NEXT_PUBLIC_ARENA_API_URL ?? "https://34-78-106-117.sslip.io").replace(/\/+$/, "");
const TASKS = ["express-todos", "flaskr", "next-turso", "react-landing", "vue-todomvc"];

interface Detail {
  id: string;
  status: string;
  verdict: string | null;
  trustworthy: boolean | null;
  minutes: number | null;
  task: string;
  arm: string | null;
}

/** Starts one capped run on the live arena (an open model, not the study's agent) and follows it. */
export function DemoPanel() {
  const [task, setTask] = useState("express-todos");
  const [arm, setArm] = useState<"official" | "verify">("verify");
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState<boolean | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    fetch(`${API}/api/health`)
      .then((r) => setUp(r.ok))
      .catch(() => setUp(false));
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const say = (line: string) => setLog((l) => [...l, `${new Date().toLocaleTimeString()}  ${line}`]);

  async function start() {
    setBusy(true);
    setLog([]);
    try {
      const r = await fetch(`${API}/api/demo-runs`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ arm, task }),
      });
      const body = (await r.json()) as { id?: string; error?: string; position?: number };
      if (!r.ok || !body.id) {
        say(body.error ?? `refused (${r.status})`);
        setBusy(false);
        return;
      }
      const id = body.id;
      say(`${id} queued${body.position ? ` (position ${body.position})` : ""}: ${task}, ${arm} prompt`);
      let last = "";
      timer.current = window.setInterval(async () => {
        try {
          const d = (await (await fetch(`${API}/api/runs/${encodeURIComponent(id)}`)).json()) as Detail;
          const now = `${d.status}${d.verdict ? ` · ${d.verdict}` : ""}`;
          if (now !== last) {
            last = now;
            say(
              d.verdict
                ? `${id} ${d.trustworthy ? "trustworthy" : "not trustworthy"}: ${d.verdict}${d.minutes ? ` · ${d.minutes} min` : ""}`
                : `${id} ${d.status}`,
            );
          }
          if (d.verdict || d.status === "reported" || d.status === "held") {
            if (timer.current) clearInterval(timer.current);
            setBusy(false);
          }
        } catch {
          /* keep polling */
        }
      }, 10_000);
    } catch {
      say("the arena didn't answer; try again in a minute");
      setBusy(false);
    }
  }

  return (
    <div className="demo">
      <div className="row">
        <select value={task} onChange={(e) => setTask(e.target.value)} aria-label="App" disabled={busy}>
          {TASKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={arm}
          onChange={(e) => setArm(e.target.value as "official" | "verify")}
          aria-label="Prompt"
          disabled={busy}
        >
          <option value="official">Flagsmith's prompt</option>
          <option value="verify">Flagsmith's prompt + Twoheads</option>
        </select>
        <button className="btn primary" type="button" onClick={start} disabled={busy || up === false}>
          {busy ? "Running…" : "Start a run"}
        </button>
      </div>
      <div className="out" aria-live="polite">
        {up === false
          ? "The live arena is offline right now. The study's 107 runs are below."
          : log.length
            ? log.join("\n")
            : "A run takes 5–15 minutes: an agent builds the experiment, then the oracle sends 40 browser visitors through it. One run at a time, 3 an hour per visitor, $5 of model spend in total."}
      </div>
    </div>
  );
}
