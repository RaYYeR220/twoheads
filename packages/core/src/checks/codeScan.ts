import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".venv",
  "venv",
  "__pycache__",
  "coverage",
  ".turbo",
]);
const CODE_EXT = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".cjs",
  ".vue",
  ".svelte",
  ".py",
  ".html",
  ".ejs",
  ".jinja",
  ".j2",
  ".hbs",
]);
const MAX_FILE_BYTES = 512 * 1024;

const EVENT_CALL = /\b(?:trackEvent|track_event)\s*\(\s*(['"`])([^'"`\n]+)\1/g;
const EXPOSURE_CALL =
  /\b(?:getExperimentFlag|get_experiment_flag|useExperiment|trackExposureEvent|track_exposure_event)\s*\(\s*(['"`])([^'"`\n]+)\1/g;

export interface SourceFile {
  path: string;
  text: string;
}

export function* sourceFiles(dir: string): Generator<SourceFile> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* sourceFiles(join(dir, entry.name));
    } else if (entry.isFile() && CODE_EXT.has(extname(entry.name).toLowerCase())) {
      const path = join(dir, entry.name);
      if (statSync(path).size <= MAX_FILE_BYTES) yield { path, text: readFileSync(path, "utf8") };
    }
  }
}

/** String-literal event names and experiment flags the code sends, sorted and unique. */
export function scanCode(dir: string): { events: string[]; exposures: string[] } {
  const events = new Set<string>();
  const exposures = new Set<string>();
  for (const { text } of sourceFiles(dir)) {
    for (const m of text.matchAll(EVENT_CALL)) events.add(m[2] as string);
    for (const m of text.matchAll(EXPOSURE_CALL)) exposures.add(m[2] as string);
  }
  return { events: [...events].sort(), exposures: [...exposures].sort() };
}

/** Files where `text` appears as element content, e.g. `<button>Buy now</button>`. */
export function filesRenderingText(dir: string, text: string): string[] {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`>\\s*${escaped}\\s*<`);
  const hits: string[] = [];
  for (const f of sourceFiles(dir)) if (re.test(f.text)) hits.push(f.path);
  return hits;
}
