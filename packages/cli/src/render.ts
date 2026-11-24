import type { CheckResult, ExperimentSnapshot } from "@twoheads/core";

const MARK: Record<CheckResult["status"], string> = { pass: "✔", warn: "!", fail: "✖", skip: "–" };

/** Control characters (escapes, newlines, tabs), format characters (bidi, zero-width), line/paragraph separators. */
const UNSAFE = new RegExp("[\\p{Cc}\\p{Cf}\\u2028\\u2029]", "gu");

/**
 * Make one server-supplied field safe for a single terminal line: unsafe characters become spaces,
 * so a field can neither drive the terminal nor fake an extra line of output.
 */
export const clean = (s: unknown): string => String(s).replace(UNSAFE, " ").replace(/ {2,}/g, " ").trim();

export function renderHuman(snap: ExperimentSnapshot, checks: CheckResult[]): string {
  const head = [
    "Twoheads check",
    `${clean(snap.experiment.name)} (#${clean(snap.experiment.id)})`,
    clean(snap.feature.name),
    clean(snap.experiment.status),
  ].join(" · ");
  const lines = [head, ""];
  for (const c of checks) {
    lines.push(
      `${MARK[c.status]} ${clean(c.title)} — ${c.status === "skip" ? "skipped: " : ""}${clean(c.detail)}`,
    );
    if (c.fix && (c.status === "fail" || c.status === "warn")) lines.push(`    fix: ${clean(c.fix)}`);
  }
  const failing = checks.filter((c) => c.status === "fail").length;
  lines.push(
    "",
    failing
      ? `${failing} failing check${failing > 1 ? "s" : ""}. Don't read a winner off this experiment yet.`
      : "No failing checks.",
  );
  return `${lines.join("\n")}\n`;
}
