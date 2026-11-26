import { relative } from "node:path";
import type { ExperimentSnapshot } from "../flagsmith/types.ts";
import {
  compareToControl,
  type Inference,
  isDecided,
  isDisplayable,
  requiredPerArm,
  srmPValue,
} from "../stats/index.ts";
import { filesRenderingText, scanCode } from "./codeScan.ts";
import { checkBrowserFlush, checkSdkApi } from "./live.ts";
import type { CheckId, CheckOptions, CheckResult, CheckStatus } from "./types.ts";

export { filesRenderingText, scanCode, sourceFiles } from "./codeScan.ts";
export { checkAppServes, checkBrowserFlush, checkSdkApi, MAX_BROWSER_FLUSH_MS } from "./live.ts";
export type * from "./types.ts";

const pct = (x: number, digits = 1) => `${(x * 100).toFixed(digits)}%`;
const signedPct = (x: number) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;
const result = (
  id: CheckId,
  status: CheckStatus,
  title: string,
  detail: string,
  fix?: string,
): CheckResult => (fix ? { id, status, title, detail, fix } : { id, status, title, detail });

function running(s: ExperimentSnapshot): CheckResult {
  const t = "Experiment is running";
  const { status, id } = s.experiment;
  if (status === "running") return result("running", "pass", t, "Status is running.");
  if (status === "completed")
    return result("running", "pass", t, "Experiment is completed; results are final.");
  if (status === "paused")
    return result("running", "warn", t, "Experiment is paused, so new visitors are not being split.");
  return result(
    "running",
    "fail",
    t,
    "Experiment was created but never started, so nobody is in it and no exposure is recorded.",
    `Start it: POST /api/v1/environments/${s.envKey}/experiments/${id}/start/`,
  );
}

function multivariate(s: ExperimentSnapshot): CheckResult {
  const t = "Flag is multivariate";
  if (s.feature.type === "MULTIVARIATE" && s.variants.length > 0)
    return result(
      "multivariate",
      "pass",
      t,
      `${s.feature.name} has ${s.variants.length} variant(s) besides control.`,
    );
  return result(
    "multivariate",
    "fail",
    t,
    `${s.feature.name} has no variants to compare against control.`,
    "Add a keyed variant to the flag.",
  );
}

function variantKeys(s: ExperimentSnapshot): CheckResult {
  const t = "Every variant has a key";
  const missing = s.variants.filter((v) => !v.key);
  if (missing.length)
    return result(
      "variant-keys",
      "fail",
      t,
      `${missing.length} variant(s) have no key; exposures for them are not counted.`,
      "flagsmith feature variant update <flag> --key <key>",
    );
  if (s.variants.some((v) => v.key === "control"))
    return result(
      "variant-keys",
      "fail",
      t,
      `"control" is reserved for the flag's own value.`,
      "Rename the variant key.",
    );
  return result("variant-keys", "pass", t, s.variants.map((v) => v.key).join(", "));
}

function metricAttached(s: ExperimentSnapshot): CheckResult {
  const t = "A metric is attached";
  if (!s.metrics.length)
    return result("metric-attached", "fail", t, "The experiment has no metric, so it can't pick a winner.");
  const unnamed = s.metrics.filter((m) => !m.event);
  if (unnamed.length)
    return result("metric-attached", "fail", t, `Metric "${unnamed[0]?.name}" has no event name.`);
  return result("metric-attached", "pass", t, s.metrics.map((m) => `${m.name} ← "${m.event}"`).join("; "));
}

function codeChecks(s: ExperimentSnapshot, repoDir?: string): CheckResult[] {
  const te = "The code sends the metric's event";
  const tx = "The code records exposures";
  if (!repoDir)
    return [
      result("event-in-code", "skip", te, "No repository given (--repo)."),
      result("exposure-in-code", "skip", tx, "No repository given (--repo)."),
    ];
  const found = scanCode(repoDir);
  const problems: string[] = [];
  for (const m of s.metrics) {
    if (!m.event || found.events.includes(m.event)) continue;
    const near = found.events.find((e) => e.toLowerCase() === m.event?.toLowerCase());
    problems.push(
      near
        ? `the code sends "${near}", the metric counts "${m.event}" (event names are case-sensitive; unmatched events are silently ignored)`
        : `no trackEvent("${m.event}") found in the code`,
    );
  }
  const event = problems.length
    ? result(
        "event-in-code",
        "fail",
        te,
        `${problems.join("; ")}.`,
        "Make the trackEvent name match the metric's event exactly.",
      )
    : result(
        "event-in-code",
        "pass",
        te,
        `Found ${found.events.map((e) => `"${e}"`).join(", ") || "no events"}.`,
      );
  const exposure = found.exposures.includes(s.feature.name)
    ? result("exposure-in-code", "pass", tx, `getExperimentFlag("${s.feature.name}") found.`)
    : result(
        "exposure-in-code",
        "fail",
        tx,
        `No getExperimentFlag / useExperiment call for "${s.feature.name}"; reading the flag another way records no exposure.`,
        `Read the flag with getExperimentFlag("${s.feature.name}") where the visitor sees it.`,
      );
  return [event, exposure];
}

function identicalValues(s: ExperimentSnapshot, repoDir?: string): CheckResult {
  const t = "Arms differ";
  const values = [String(s.feature.controlValue), ...s.variants.map((v) => String(v.value))];
  if (new Set(values).size < values.length)
    return result(
      "identical-values",
      "fail",
      t,
      `Two arms carry the same flag value (${values.join(" / ")}); the test compares a thing with itself.`,
    );
  if (repoDir) {
    for (const v of s.variants) {
      if (typeof v.value !== "string" || v.value.length < 2) continue;
      const files = filesRenderingText(repoDir, v.value);
      if (files.length)
        return result(
          "identical-values",
          "warn",
          t,
          `Variant "${v.key}" shows "${v.value}", which is already the text in ${relative(repoDir, files[0] as string)}. If that is what control renders, both arms look the same.`,
          "Open both arms side by side, or run the oracle, before trusting any result.",
        );
    }
  }
  return result("identical-values", "pass", t, "No two arms carry the same value.");
}

function exposuresAllArms(s: ExperimentSnapshot): CheckResult {
  const t = "Every arm gets exposures";
  if (!s.results)
    return result("exposures-all-arms", "skip", t, "No results computed yet (refresh results first).");
  const keys = s.split ? Object.keys(s.split) : ["control", ...s.variants.map((v) => v.key ?? "?")];
  const empty = keys.filter((k) => !(s.results?.exposures[k] ?? 0));
  if (empty.length)
    return result(
      "exposures-all-arms",
      "fail",
      t,
      `No exposures for ${empty.join(", ")}; only one side of the test is being measured.`,
    );
  return result(
    "exposures-all-arms",
    "pass",
    t,
    keys.map((k) => `${k} ${s.results?.exposures[k]}`).join(" · "),
  );
}

function srm(s: ExperimentSnapshot): CheckResult {
  const t = "Traffic split matches the configuration (SRM)";
  if (!s.results) return result("srm", "skip", t, "No results computed yet.");
  if (!s.split) return result("srm", "skip", t, "A variant has no key, so the split can't be checked.");
  const split = s.split;
  const keys = Object.keys(split);
  const observed = keys.map((k) => s.results?.exposures[k] ?? 0);
  const total = observed.reduce((a, b) => a + b, 0);
  if (total < 100) return result("srm", "skip", t, `${total} identities so far; the check needs 100.`);
  const p = srmPValue(
    observed,
    keys.map((k) => split[k] ?? 0),
  );
  const engine =
    s.results.srmPValue === null ? " (the experiment engine reports no SRM value for this experiment)" : "";
  const detail = `${keys.map((k, i) => `${k} ${observed[i]}`).join(" vs ")} on a ${keys.map((k) => pct(split[k] ?? 0, 0)).join("/")} split: p = ${p?.toFixed(3)}${engine}.`;
  if (p !== null && p < 0.001)
    return result(
      "srm",
      "fail",
      t,
      detail,
      "Find what drops or duplicates exposures in one arm before reading any result.",
    );
  return result("srm", "pass", t, detail);
}

function primaryMetric(s: ExperimentSnapshot) {
  return (
    s.metrics.find((m) => m.expectedDirection === "increase" || m.expectedDirection === "decrease") ??
    s.metrics[0]
  );
}

function syntheticWinner(s: ExperimentSnapshot, synthetic?: boolean): CheckResult {
  const t = "No winner from simulated traffic";
  if (!s.results) return result("synthetic-winner", "skip", t, "No results computed yet.");
  const metric = primaryMetric(s);
  const data = s.results.metrics.find((m) => m.metricId === metric?.id);
  if (!metric || !data)
    return result("synthetic-winner", "skip", t, "No results for the primary metric yet.");
  if (!isDisplayable(Object.values(data.variants), metric.aggregation === "occurrence"))
    return result(
      "synthetic-winner",
      "pass",
      t,
      "The dashboard is still collecting data; nothing is declared.",
    );
  const control = data.variants.control;
  let decided: { key: string; inf: Inference } | undefined;
  for (const [key, stats] of Object.entries(data.variants)) {
    if (key === "control" || !control) continue;
    const inf = data.inference[key] ?? compareToControl(control, stats);
    if (inf && isDecided(inf)) decided = { key, inf };
  }
  if (!decided) return result("synthetic-winner", "pass", t, "No arm is declared winning or losing.");
  const verdict = decided.inf.chanceToWin >= 0.95 ? "winning" : "losing";
  const claim = `The dashboard calls "${decided.key}" ${verdict} (${pct(decided.inf.chanceToWin)} chance to win, ${signedPct(decided.inf.lift)} lift)`;
  if (synthetic === true)
    return result(
      "synthetic-winner",
      "fail",
      t,
      `${claim}, but all of this traffic is simulated, so the script picked that result. Simulated traffic proves the wiring, never a winner.`,
      "Smoke-test with the same conversion rate in every arm (twoheads probe), and say the numbers are synthetic.",
    );
  if (synthetic === false) return result("synthetic-winner", "pass", t, `${claim}, on real traffic.`);
  return result(
    "synthetic-winner",
    "warn",
    t,
    `${claim}. If any of this traffic is simulated, that result is made up.`,
    "Pass --synthetic or --real.",
  );
}

function readiness(s: ExperimentSnapshot): CheckResult {
  const t = "Enough data to call it";
  if (!s.results) return result("readiness", "skip", t, "No results computed yet.");
  const metric = primaryMetric(s);
  const data = s.results.metrics.find((m) => m.metricId === metric?.id);
  const control = data?.variants.control;
  if (!metric || !data || !control || metric.aggregation !== "occurrence")
    return result("readiness", "skip", t, "Sizing is only estimated for conversion metrics.");
  const baseline = control.sum / control.n;
  if (baseline <= 0 || baseline >= 1)
    return result("readiness", "skip", t, `Control converts at ${pct(baseline)}; can't size from that.`);
  const need = requiredPerArm(baseline, 0.2);
  const have = Math.min(...Object.values(data.variants).map((v) => v.n));
  const detail = `About ${need} identities per arm detect a 20% lift on a ${pct(baseline)} baseline; the smallest arm has ${have}.`;
  return result("readiness", have >= need ? "pass" : "warn", t, detail);
}

/** Every check, in a fixed order, each exactly once. */
export function runChecks(snap: ExperimentSnapshot, opts: CheckOptions = {}): CheckResult[] {
  return [
    running(snap),
    multivariate(snap),
    variantKeys(snap),
    metricAttached(snap),
    ...codeChecks(snap, opts.repoDir),
    opts.repoDir
      ? checkSdkApi(opts.repoDir)
      : {
          id: "sdk-api",
          status: "skip",
          title: "Each SDK is used with its own API",
          detail: "No repository given (--repo).",
        },
    opts.repoDir
      ? checkBrowserFlush(opts.repoDir)
      : {
          id: "browser-flush",
          status: "skip",
          title: "Browser events are sent before the visitor leaves",
          detail: "No repository given (--repo).",
        },
    identicalValues(snap, opts.repoDir),
    exposuresAllArms(snap),
    srm(snap),
    syntheticWinner(snap, opts.synthetic),
    readiness(snap),
  ];
}

export function summarize(results: CheckResult[]): { ok: boolean; failed: CheckId[] } {
  const failed = results.filter((r) => r.status === "fail").map((r) => r.id);
  return { ok: failed.length === 0, failed };
}
