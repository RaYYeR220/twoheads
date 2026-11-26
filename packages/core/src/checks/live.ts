import { sourceFiles } from "./codeScan.ts";
import type { CheckResult } from "./types.ts";

const ASSET = /<(?:script[^>]*\ssrc|link[^>]*\shref)=["']([^"']+)["']/gi;

/**
 * Does the running app serve its page and every same-origin script and stylesheet the page loads?
 * A page whose bundle answers 500 renders blank, and nobody reaches the variant or the success action.
 */
export async function checkAppServes(url: string, fetchImpl: typeof fetch = fetch): Promise<CheckResult> {
  const t = "The app serves its page";
  const fail = (detail: string, fix: string): CheckResult => ({
    id: "app-serves",
    status: "fail",
    title: t,
    detail,
    fix,
  });
  let res: Response;
  try {
    res = await fetchImpl(url, { signal: AbortSignal.timeout(15_000), redirect: "follow" });
  } catch (e) {
    return fail(
      `Nothing answers at ${url} (${(e as Error).message}).`,
      "Start the app with its usual start command and check again.",
    );
  }
  if (res.status >= 500)
    return fail(`${url} answers ${res.status}.`, "Read the server log; the page itself fails.");
  const html = await res.text();
  const origin = new URL(res.url || url).origin;
  const assets = new Set<string>();
  for (const m of html.matchAll(ASSET)) {
    try {
      const a = new URL(m[1] as string, res.url || url);
      if (a.origin === origin) assets.add(a.href);
    } catch {
      // not a URL
    }
  }
  const broken: string[] = [];
  for (const a of [...assets].slice(0, 30)) {
    try {
      const r = await fetchImpl(a, { signal: AbortSignal.timeout(15_000) });
      if (r.status >= 400) broken.push(`${new URL(a).pathname} → ${r.status}`);
    } catch (e) {
      broken.push(`${new URL(a).pathname} → ${(e as Error).message}`);
    }
  }
  if (broken.length)
    return fail(
      `The page loads, but ${broken.length} of its files don't: ${broken.slice(0, 3).join("; ")}. Visitors get a broken page.`,
      "Fix the failing files (often a bundling or import error in the code you added) and reload the page in a browser.",
    );
  return {
    id: "app-serves",
    status: "pass",
    title: t,
    detail: `${url} and its ${assets.size} script/style files load.`,
  };
}

const NODE_SDK = /from\s+["']@flagsmith\/nodejs["']|require\(\s*["']@flagsmith\/nodejs["']\s*\)/;
const BROWSER_ONLY_CALL = /\b(\w+)\.(init|identify)\s*\(/g;

/** Browser-SDK calls made on the server SDK (it has no init() or identify(); they throw at runtime). */
export function checkSdkApi(repoDir: string): CheckResult {
  const t = "Each SDK is used with its own API";
  const misuses: string[] = [];
  for (const f of sourceFiles(repoDir)) {
    if (!NODE_SDK.test(f.text)) continue;
    for (const m of f.text.matchAll(BROWSER_ONLY_CALL)) {
      if (/flagsmith/i.test(m[1] as string))
        misuses.push(`${m[1]}.${m[2]}() in ${f.path.slice(repoDir.length + 1)}`);
    }
  }
  if (misuses.length)
    return {
      id: "sdk-api",
      status: "fail",
      title: t,
      detail: `Server code uses @flagsmith/nodejs but calls browser-SDK methods: ${misuses.slice(0, 3).join(", ")}. They throw at runtime.`,
      fix: "On the server: new Flagsmith({ environmentKey, enableEvents: true }), then getExperimentFlag(flag, identifier) and trackEvent(event, { identifier }).",
    };
  return { id: "sdk-api", status: "pass", title: t, detail: "No browser-only calls on the server SDK." };
}

const BROWSER_SDK =
  /from\s+["'](?:@flagsmith\/flagsmith|flagsmith)(?:\/[\w-]+)?["']|require\(\s*["'](?:@flagsmith\/flagsmith|flagsmith)(?:\/[\w-]+)?["']\s*\)|<script[^>]+src=["'][^"']*flagsmith[^"']*["']/;
const FLUSH_INTERVAL = /flushInterval\s*:\s*([\d_]+)/g;
/** Longest flush interval that still catches a visitor who leaves after a few seconds. */
export const MAX_BROWSER_FLUSH_MS = 2000;

/**
 * The browser SDK buffers events and sends them every 10 s by default, and doesn't flush when the
 * page closes, so a visitor who leaves sooner never enters the experiment (exposure and conversion).
 */
export function checkBrowserFlush(repoDir: string): CheckResult {
  const t = "Browser events are sent before the visitor leaves";
  let browser: string | null = null;
  const intervals: number[] = [];
  for (const f of sourceFiles(repoDir)) {
    if (BROWSER_SDK.test(f.text)) browser ??= f.path.slice(repoDir.length + 1);
    for (const m of f.text.matchAll(FLUSH_INTERVAL))
      intervals.push(Number((m[1] as string).replaceAll("_", "")));
  }
  if (!browser)
    return { id: "browser-flush", status: "skip", title: t, detail: "No browser SDK in this repository." };
  const fix =
    "Pass eventProcessorConfig: { flushInterval: 1000 } in the browser SDK's init options (flagsmith.init or FlagsmithProvider).";
  if (!intervals.length)
    return {
      id: "browser-flush",
      status: "warn",
      title: t,
      detail: `${browser} uses the browser SDK with its default 10-second event buffer, and the SDK doesn't flush when the page closes. Visitors who leave sooner (and their conversions) never reach the experiment.`,
      fix,
    };
  const longest = Math.max(...intervals);
  if (longest > MAX_BROWSER_FLUSH_MS)
    return {
      id: "browser-flush",
      status: "warn",
      title: t,
      detail: `flushInterval is ${longest} ms. Visitors who leave sooner never reach the experiment.`,
      fix,
    };
  return { id: "browser-flush", status: "pass", title: t, detail: `flushInterval is ${longest} ms.` };
}
