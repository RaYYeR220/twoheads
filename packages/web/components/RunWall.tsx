"use client";

import { useRouter } from "next/navigation";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

export interface WallRun {
  id: string;
  arm: "official" | "verify";
  task: string;
  tone: "trustworthy" | "synthetic_winner" | "identical_arms" | "broken" | "not_running";
  cls: string;
  clsLabel: string;
  minutes: number | null;
  tokens: number | null;
  visits: string;
  flag: string | null;
}

const TONE_LABEL: Record<WallRun["tone"], string> = {
  trustworthy: "trustworthy",
  synthetic_winner: "made-up winner",
  identical_arms: "identical arms",
  broken: "broken",
  not_running: "never started",
};
const WHY: Record<WallRun["tone"], string> = {
  trustworthy: "every visitor recorded in the variant it saw",
  synthetic_winner: "the dashboard shows a winner made by the agent's own test traffic",
  identical_arms: "both arms show the same content",
  broken: "",
  not_running: "the experiment never started",
};
const C = { tile: "#ebede8", ink: "#0f110e", tomato: "#ef4134", grey: "#e4e6e0" };
const REPLAY = 12;
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

function verdictHtml(x: WallRun) {
  if (x.tone === "trustworthy") return "<b>trustworthy</b>";
  if (x.tone === "not_running") return "never started";
  return `<em>${esc(x.tone === "broken" ? x.clsLabel : TONE_LABEL[x.tone])}</em>`;
}

export function RunWall({ runs, proof }: { runs: WallRun[]; proof: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const qRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const cv = cvRef.current;
    const tip = tipRef.current;
    const track = trackRef.current;
    const form = formRef.current;
    if (!hero || !cv || !tip || !track || !form) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const slot = new Map<string, number>();
    const byArmSlot: Record<WallRun["arm"], WallRun[]> = { official: [], verify: [] };
    for (const x of runs) {
      slot.set(x.id, byArmSlot[x.arm].length);
      byArmSlot[x.arm].push(x);
    }
    const CAP = Math.max(byArmSlot.official.length, byArmSlot.verify.length);
    const INITIAL = Math.max(0, runs.length - REPLAY);

    const tline = (x: WallRun) =>
      `<span>${esc(x.id)} · <b>${esc(x.arm)}</b> · ${esc(x.task)} · ${x.minutes ?? "–"} min · ${verdictHtml(x)}</span>`;
    const tl = runs.map(tline).join("");
    track.innerHTML = tl + tl;

    let W = 0;
    let H = 0;
    let DPR = 1;
    let G = { cols: 1, rows: 1, cell: 10, gap: 2, tile: 8, cx: 0, gut: 30, y0: 0, m: 14 };
    const bake = document.createElement("canvas");
    const bctx = bake.getContext("2d");
    if (!bctx) return;
    const placed = new Set<string>();
    interface Arrival {
      run: WallRun;
      t0: number;
      chip: HTMLDivElement;
      phase: number;
      pulse?: number;
    }
    const anim: Arrival[] = [];
    let hover: WallRun | null = null;
    let found: WallRun | null = null;
    let foundT = 0;
    let intro = RM ? 1 : 0;
    const introT0 = performance.now();
    let raf = 0;

    const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rad: number) => {
      c.beginPath();
      c.roundRect(x, y, w, h, rad);
    };
    function slotXY(arm: WallRun["arm"], i: number) {
      const col = i % G.cols;
      const row = Math.floor(i / G.cols);
      const x =
        arm === "official"
          ? G.cx - G.gut / 2 - (col + 1) * G.cell + G.gap / 2
          : G.cx + G.gut / 2 + col * G.cell + G.gap / 2;
      return { x, y: G.y0 + row * G.cell + G.gap / 2 };
    }
    // stage: 0 empty slot · 1 running (k of 40 visitors in) · 2 verdict
    function drawTile(
      c: CanvasRenderingContext2D,
      run: WallRun | null,
      x: number,
      y: number,
      s: number,
      stage: number,
      k = 40,
    ) {
      c.save();
      if (!run) {
        rr(c, x + 0.5, y + 0.5, s - 1, s - 1, 3);
        c.setLineDash([2, 3]);
        c.lineWidth = 1;
        c.strokeStyle = "rgba(15,17,14,.13)";
        c.stroke();
        c.restore();
        return;
      }
      const v = run.tone;
      const done = stage === 2;
      const syn = done && v === "synthetic_winner";
      rr(c, x, y, s, s, 3);
      c.fillStyle = syn
        ? "rgba(239,65,52,.12)"
        : done && (v === "broken" || v === "not_running")
          ? C.grey
          : C.tile;
      c.fill();
      if (done && v === "broken") {
        c.save();
        rr(c, x, y, s, s, 3);
        c.clip();
        c.strokeStyle = "rgba(15,17,14,.09)";
        c.lineWidth = 1;
        for (let d = -s; d < s; d += 4.5) {
          c.beginPath();
          c.moveTo(x + d, y + s);
          c.lineTo(x + d + s, y);
          c.stroke();
        }
        c.restore();
      }
      rr(c, x + 0.5, y + 0.5, s - 1, s - 1, 2.5);
      c.lineWidth = 1;
      if (!done) {
        c.setLineDash([2, 3]);
        c.strokeStyle = "rgba(15,17,14,.5)";
      } else if (v === "trustworthy") c.strokeStyle = "rgba(15,17,14,.82)";
      else if (v === "synthetic_winner" || v === "identical_arms") {
        c.strokeStyle = C.tomato;
        c.lineWidth = v === "identical_arms" ? 1.25 : 1;
      } else if (v === "not_running") {
        c.setLineDash([2, 3]);
        c.strokeStyle = "rgba(15,17,14,.3)";
      } else c.strokeStyle = "rgba(15,17,14,.16)";
      c.stroke();
      c.setLineDash([]);
      const big = s >= 44;
      if (big) {
        const fs = Math.max(8.5, Math.min(10.5, s * 0.12));
        c.font = `500 ${fs}px ui-monospace, monospace`;
        c.fillStyle =
          done && (v === "synthetic_winner" || v === "identical_arms") ? C.tomato : "rgba(15,17,14,.62)";
        c.fillText(run.id.replace("cc-", ""), x + s * 0.13, y + s * 0.12 + fs * 0.8);
      }
      if (!run.visits) {
        c.fillStyle = "rgba(15,17,14,.3)";
        c.fillRect(x + s * 0.38, y + s * (big ? 0.64 : 0.5), s * 0.24, 1);
      } else if (s >= 22) {
        // the run's 40 oracle visitors, 8 × 5
        const ix = x + s * 0.16;
        const iw = s * 0.68;
        const iy = y + s * (big ? 0.44 : 0.3);
        const ih = s * 0.4;
        const dx = iw / 7;
        const dy = ih / 4;
        const rad = Math.max(0.75, Math.min(2.2, s * 0.021));
        const n = stage === 1 ? k : run.visits.length;
        for (let i = 0; i < n; i++) {
          const st = run.visits[i];
          const px = ix + (i % 8) * dx;
          const py = iy + Math.floor(i / 8) * dy;
          c.beginPath();
          c.arc(px, py, st === "w" ? rad * 1.25 : rad, 0, 6.283);
          if (st === "m") {
            c.lineWidth = 0.8;
            c.strokeStyle = "rgba(15,17,14,.42)";
            c.stroke();
          } else if (st !== "o" || syn) {
            c.fillStyle = C.tomato;
            c.fill();
          } else {
            c.fillStyle = "rgba(15,17,14,.58)";
            c.fill();
          }
        }
      }
      c.restore();
    }
    function rebake() {
      if (!bctx) return;
      bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      bctx.clearRect(0, 0, W, H);
      for (const arm of ["official", "verify"] as const) {
        const total = G.cols * G.rows;
        for (let i = 0; i < total; i++) {
          const { x, y } = slotXY(arm, i);
          const run = byArmSlot[arm][i];
          if (run && placed.has(run.id)) drawTile(bctx, run, x, y, G.tile, 2);
          else drawTile(bctx, null, x, y, G.tile, 0);
        }
      }
      bctx.fillStyle = "rgba(15,17,14,.28)";
      bctx.fillRect(Math.round(G.cx) - 0.5, G.m, 1, H - 2 * G.m);
    }
    function layout() {
      if (!cv) return;
      const r = cv.getBoundingClientRect();
      W = r.width;
      H = r.height;
      DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      const m = W < 560 ? 8 : 14;
      const gut = W < 560 ? 18 : 30;
      const halfW = (W - 2 * m - gut) / 2;
      const h = H - 2 * m;
      let best = { cols: 2, rows: 1, s: 0 };
      for (let cols = 2; cols <= 24; cols++) {
        const rows = Math.ceil(CAP / cols);
        const s = Math.min(halfW / cols, h / rows);
        if (s > best.s) best = { cols, rows, s };
      }
      const cell = best.s;
      const gap = Math.max(3, Math.round(cell * 0.12));
      const gridH = best.rows * cell;
      G = {
        cols: best.cols,
        rows: best.rows,
        cell,
        gap,
        tile: cell - gap,
        cx: W / 2,
        gut,
        y0: m + (h - gridH) / 2,
        m,
      };
      bake.width = cv.width;
      bake.height = cv.height;
      rebake();
    }

    const easeOut = (t: number) => 1 - (1 - t) ** 3;
    const DUR = { assign: 650, fly: 900, oracle: 1100, hold: 1500 };
    function setChip(a: Arrival, html: string, cx: number, cy: number) {
      a.chip.innerHTML = html;
      a.chip.classList.add("on");
      const w = a.chip.offsetWidth;
      a.chip.style.left = `${Math.max(8, Math.min(W - w - 8, cx - w / 2))}px`;
      a.chip.style.top = `${cy}px`;
    }
    function placeChip(a: Arrival, end: { x: number; y: number }, html: string) {
      a.chip.innerHTML = html;
      a.chip.classList.add("on");
      const w = a.chip.offsetWidth;
      const s = G.tile;
      let left = a.run.arm === "official" ? end.x - w - 10 : end.x + s + 10;
      if (left < 8) left = end.x + s + 10;
      if (left + w > W - 8) left = end.x - w - 10;
      a.chip.style.left = `${Math.max(8, Math.min(W - w - 8, left))}px`;
      a.chip.style.top = `${(cv?.offsetTop ?? 0) + end.y + s / 2 - 12}px`;
    }
    function arrive(run: WallRun) {
      const chip = document.createElement("div");
      chip.className = "chip";
      hero?.appendChild(chip);
      anim.push({ run, t0: performance.now(), chip, phase: -1 });
      rebake();
    }
    function stepArrival(a: Arrival, now: number, c: CanvasRenderingContext2D) {
      const t = now - a.t0;
      const end = slotXY(a.run.arm, slot.get(a.run.id) ?? 0);
      const s = G.tile;
      const start = { x: G.cx - s * 0.35, y: H - s * 0.7 - 6 };
      const navOff = cv?.offsetTop ?? 0;
      let x: number;
      let y: number;
      let sz: number;
      let stage = 1;
      let k = 0;
      const tA = DUR.assign;
      const tF = tA + DUR.fly;
      const tO = tF + DUR.oracle;
      const tH = tO + DUR.hold;
      if (t < tA) {
        x = start.x;
        y = start.y;
        sz = s * 0.7;
        if (a.phase < 0) {
          a.phase = 0;
          setChip(a, `<b>${esc(a.run.id)}</b> · Flagsmith assigns…`, start.x + sz / 2, start.y + navOff - 30);
        }
      } else if (t < tF) {
        const p = easeOut((t - tA) / DUR.fly);
        const mx = (start.x + end.x) / 2;
        const my = Math.min(start.y, end.y) - 60;
        x = (1 - p) * (1 - p) * start.x + 2 * (1 - p) * p * mx + p * p * end.x;
        y = (1 - p) * (1 - p) * start.y + 2 * (1 - p) * p * my + p * p * end.y;
        sz = s * (0.7 + 0.3 * p);
        if (a.phase < 1) {
          a.phase = 1;
          setChip(
            a,
            `<b>${esc(a.run.id)}</b> → <b>${esc(a.run.arm)}</b>`,
            start.x + sz / 2,
            start.y + navOff - 30,
          );
        }
      } else if (t < tO) {
        x = end.x;
        y = end.y;
        sz = s;
        k = Math.min(a.run.visits.length, Math.floor(((t - tF) / DUR.oracle) * 44));
        if (a.phase < 2) {
          a.phase = 2;
          placeChip(a, end, `<b>${esc(a.run.id)}</b> · ${esc(a.run.task)} · 40 browser visitors`);
        }
      } else {
        x = end.x;
        y = end.y;
        sz = s;
        stage = 2;
        if (a.phase < 3) {
          a.phase = 3;
          placed.add(a.run.id);
          a.pulse = now;
          placeChip(
            a,
            end,
            `<b>${esc(a.run.id)}</b> · ${esc(a.run.arm)} · ${a.run.minutes ?? "–"} min · ${verdictHtml(a.run)}`,
          );
          rebake();
        }
        if (t > tH) {
          a.chip.classList.remove("on");
          const el = a.chip;
          setTimeout(() => el.remove(), 300);
          return false;
        }
      }
      if (stage !== 2) drawTile(c, a.run, x, y, sz, 1, k);
      if (a.pulse) {
        const q = Math.min(1, (now - a.pulse) / 700);
        c.save();
        c.globalAlpha = (1 - q) * 0.55;
        c.strokeStyle = a.run.tone === "trustworthy" ? C.ink : C.tomato;
        c.lineWidth = 1;
        rr(c, end.x - 6 * q, end.y - 6 * q, s + 12 * q, s + 12 * q, 3 + 4 * q);
        c.stroke();
        c.restore();
      }
      return true;
    }

    let next = INITIAL;
    let lastArrive = 0;
    let holdUntil = 0;
    const timers: number[] = [];
    function schedule(now: number) {
      if (RM || now < holdUntil) return;
      if (next >= runs.length) {
        if (!anim.length) {
          holdUntil = now + 4200;
          timers.push(
            window.setTimeout(() => {
              for (let i = INITIAL; i < runs.length; i++) placed.delete(runs[i]?.id ?? "");
              next = INITIAL;
              rebake();
            }, 4000),
          );
        }
        return;
      }
      if (now - lastArrive > 1750) {
        const r = runs[next++];
        if (r) arrive(r);
        lastArrive = now;
      }
    }
    function highlight(c: CanvasRenderingContext2D, now: number) {
      const hl = found && now - foundT < 5000 ? found : hover;
      if (hl && placed.has(hl.id)) {
        const { x, y } = slotXY(hl.arm, slot.get(hl.id) ?? 0);
        const s = G.tile;
        c.save();
        c.strokeStyle = C.ink;
        c.lineWidth = 2;
        rr(c, x - 3.5, y - 3.5, s + 7, s + 7, 5);
        c.stroke();
        c.restore();
      }
    }
    function frame(now: number) {
      if (!ctx) return;
      if (intro < 1) intro = Math.min(1, (now - introT0) / 1100);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (intro < 1) {
        ctx.save();
        const reach = easeOut(intro) * (W / 2 + 40);
        ctx.beginPath();
        ctx.rect(G.cx - reach, 0, reach * 2, H);
        ctx.clip();
        ctx.drawImage(bake, 0, 0, W, H);
        ctx.restore();
      } else ctx.drawImage(bake, 0, 0, W, H);
      for (let i = anim.length - 1; i >= 0; i--) {
        const a = anim[i];
        if (a && !stepArrival(a, now, ctx)) anim.splice(i, 1);
      }
      highlight(ctx, now);
      schedule(now);
      raf = requestAnimationFrame(frame);
    }

    function card(x: WallRun) {
      const ok = x.visits ? [...x.visits].filter((s) => s === "o").length : 0;
      const why = x.tone === "broken" ? x.clsLabel : WHY[x.tone];
      const agent = `${x.minutes ?? "–"} min · ${x.tokens ? `${Math.round(x.tokens / 1000)}k tokens` : "–"}`;
      return `<div class="h">${esc(x.id)} · claude code<small>click for details</small></div>arm      ${esc(x.arm)}
app      ${esc(x.task)}${x.flag ? ` · ${esc(x.flag)}` : ""}
agent    ${agent}
oracle   ${x.visits ? `40 visitors · ${ok}/40 recorded right` : "no visitors served"}<div class="v ${x.tone === "trustworthy" ? "" : "bad"}">${esc(TONE_LABEL[x.tone])}: ${esc(why)}</div>`;
    }
    function hit(mx: number, my: number) {
      const arm = mx < G.cx ? "official" : "verify";
      const col =
        arm === "official"
          ? Math.floor((G.cx - G.gut / 2 - mx) / G.cell)
          : Math.floor((mx - G.cx - G.gut / 2) / G.cell);
      const row = Math.floor((my - G.y0) / G.cell);
      if (col < 0 || col >= G.cols || row < 0 || row >= G.rows) return null;
      const run = byArmSlot[arm][row * G.cols + col];
      return run && placed.has(run.id) ? run : null;
    }
    function showTip(run: WallRun, px: number, py: number) {
      if (!tip) return;
      tip.innerHTML = card(run);
      tip.classList.add("on");
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      let l = px + 16;
      let t = py + 16;
      if (l + w > innerWidth - 8) l = px - w - 16;
      if (t + h > innerHeight - 8) t = py - h - 16;
      tip.style.left = `${Math.max(8, l)}px`;
      tip.style.top = `${Math.max(8, t)}px`;
    }
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const run = hit(e.clientX - r.left, e.clientY - r.top);
      hover = run;
      found = null;
      cv.style.cursor = run ? "pointer" : "crosshair";
      if (run) showTip(run, e.clientX, e.clientY);
      else tip.classList.remove("on");
      if (RM) still();
    };
    const onLeave = () => {
      hover = null;
      tip.classList.remove("on");
      if (RM) still();
    };
    const onClick = (e: MouseEvent) => {
      const r = cv.getBoundingClientRect();
      const run = hit(e.clientX - r.left, e.clientY - r.top);
      if (run) router.push(`/runs/${run.id}`);
    };
    const onLookup = (e: SubmitEvent) => {
      e.preventDefault();
      const raw = (qRef.current?.value ?? "")
        .trim()
        .toLowerCase()
        .replace(/^#?(cc-)?/, "");
      const id = raw ? `cc-${raw.padStart(4, "0")}` : "";
      const run = runs.find((x) => x.id === id);
      if (msgRef.current) msgRef.current.textContent = "";
      if (!run || !placed.has(run.id)) {
        if (msgRef.current) msgRef.current.textContent = id ? `no ${id}` : "";
        tip.classList.remove("on");
        return;
      }
      found = run;
      foundT = performance.now();
      const { x, y } = slotXY(run.arm, slot.get(run.id) ?? 0);
      const r = cv.getBoundingClientRect();
      showTip(run, r.left + x + G.tile / 2, r.top + y + G.tile / 2);
      if (RM) still();
      timers.push(
        window.setTimeout(() => {
          if (found === run) tip.classList.remove("on");
        }, 4500),
      );
    };
    function still() {
      if (!ctx) return;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bake, 0, 0, W, H);
      highlight(ctx, performance.now());
    }

    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("click", onClick);
    form.addEventListener("submit", onLookup);
    for (let i = 0; i < (RM ? runs.length : INITIAL); i++) placed.add(runs[i]?.id ?? "");
    layout();
    let rz = 0;
    const onResize = () => {
      clearTimeout(rz);
      rz = window.setTimeout(() => {
        layout();
        if (RM) still();
      }, 120);
    };
    addEventListener("resize", onResize);
    document.fonts?.ready.then(() => {
      rebake();
      if (RM) still();
    });
    if (RM) still();
    else {
      lastArrive = performance.now() - 800;
      raf = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("click", onClick);
      form.removeEventListener("submit", onLookup);
      for (const t of timers) clearTimeout(t);
      for (const a of anim) a.chip.remove();
    };
  }, [runs, router]);

  return (
    <section className="hero" aria-label="Every agent run in the study" ref={heroRef}>
      <canvas
        className="wall"
        ref={cvRef}
        aria-label="Wall of agent runs. Left half: runs Flagsmith assigned the official set-up prompt. Right half: the same prompt plus Twoheads. Each tile is coloured by the oracle's verdict."
      />
      <div className="frost" aria-hidden="true" />
      <div className="split reveal" style={{ "--d": ".5s" } as CSSProperties}>
        <span>
          ← <b>official</b>
        </span>
        <span className="flag">setup_protocol</span>
        <span>
          <b>verify</b> →
        </span>
      </div>
      <div className="center">
        <h1 className="reveal" style={{ "--d": ".05s" } as CSSProperties}>
          An A/B test
          <br />
          of A/B tests.
        </h1>
        <p className="sub reveal" style={{ "--d": ".14s" } as CSSProperties}>
          Each tile is one Claude Code run on a real open-source app. Flagsmith gave it{" "}
          <b>its own set-up prompt</b> or <b>the same prompt plus Twoheads</b>, and 40 browser visitors
          decided whether the A/B test it built can be trusted.
        </p>
        <div className="ctas reveal" style={{ "--d": ".22s" } as CSSProperties}>
          <a className="btn primary" href="/lab">
            Open the Lab
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </a>
          <button
            className="btn ghost"
            type="button"
            aria-label="Copy the twoheads check command"
            onClick={() => {
              navigator.clipboard
                ?.writeText(
                  "node twoheads.mjs check --env <environment key> --flag <flag> --repo . --url http://localhost:3000 --synthetic",
                )
                .catch(() => undefined);
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }}
          >
            Run <code>{copied ? "copied" : "twoheads check"}</code>
            <svg viewBox="0 0 16 16" aria-hidden="true" style={{ opacity: 0.55 }}>
              <rect
                x="5"
                y="5"
                width="8.5"
                height="8.5"
                rx="1.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path
                d="M3 10.5V3.8C3 3.3 3.3 3 3.8 3h6.7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
          </button>
        </div>
        <p className="proof reveal" style={{ "--d": ".3s" } as CSSProperties}>
          <span className="pd" aria-hidden="true" />
          <span>{proof}</span>
        </p>
        <form
          className="lookup reveal"
          style={{ "--d": ".36s" } as CSSProperties}
          ref={formRef}
          autoComplete="off"
        >
          <span>#</span>
          <input ref={qRef} placeholder="cc-0042" aria-label="Run id" />
          <span className="msg" ref={msgRef} />
          <button type="submit">Look up</button>
        </form>
      </div>
      <div className="legend reveal" style={{ "--d": ".6s" } as CSSProperties} aria-label="Legend">
        <span className="t">
          <i />
          trustworthy
        </span>
        <span className="s">
          <i />
          made-up winner
        </span>
        <span className="a">
          <i />
          identical arms
        </span>
        <span className="w">
          <i />
          wiring or agent broke
        </span>
        <span className="n">
          <i />
          never started
        </span>
      </div>
      <div className="badge reveal" style={{ "--d": ".6s" } as CSSProperties}>
        study complete · Flagsmith experiment 482 · <b>verify shipped</b>
      </div>
      <div className="ticker" aria-hidden="true">
        <div className="lbl">{runs.length} runs · replay</div>
        <div className="track" ref={trackRef} />
      </div>
      <div className="tip" ref={tipRef} role="tooltip" />
    </section>
  );
}
