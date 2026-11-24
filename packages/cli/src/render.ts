import type { CheckResult, ExperimentSnapshot } from "@twoheads/core";

const MARK: Record<CheckResult["status"], string> = { pass: "✔", warn: "!", fail: "✖", skip: "–" };

export function renderHuman(snap: ExperimentSnapshot, checks: CheckResult[]): string {
  const lines = [
    `Twoheads check · ${snap.experiment.name} (#${snap.experiment.id}) · ${snap.feature.name} · ${snap.experiment.status}`,
    "",
  ];
  for (const c of checks) {
    lines.push(`${MARK[c.status]} ${c.title} — ${c.status === "skip" ? "skipped: " : ""}${c.detail}`);
    if (c.fix && (c.status === "fail" || c.status === "warn")) lines.push(`    fix: ${c.fix}`);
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
