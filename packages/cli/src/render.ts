import type { CheckResult, ExperimentSnapshot } from "@twoheads/core";

const MARK: Record<CheckResult["status"], string> = { pass: "✔", warn: "!", fail: "✖", skip: "–" };

/** Strip C0/C1 control characters (terminal escapes) from text that came from the server. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: matching control characters is the point
export const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, "");

export function renderHuman(snap: ExperimentSnapshot, checks: CheckResult[]): string {
  const lines = [
    clean(
      `Twoheads check · ${snap.experiment.name} (#${snap.experiment.id}) · ${snap.feature.name} · ${snap.experiment.status}`,
    ),
    "",
  ];
  for (const c of checks) {
    lines.push(clean(`${MARK[c.status]} ${c.title} — ${c.status === "skip" ? "skipped: " : ""}${c.detail}`));
    if (c.fix && (c.status === "fail" || c.status === "warn")) lines.push(clean(`    fix: ${c.fix}`));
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
