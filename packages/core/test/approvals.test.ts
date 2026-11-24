import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APPROVAL_TTL_MS, ApprovalError, ApprovalStore, cardToHypothesis } from "../src/approvals.ts";

const card = {
  hypothesis: "Showing 'Create your free account' instead of 'Sign in' raises completed sign-ups.",
  primaryMetric: "signup_completed (occurrence, increase)",
  guardrails: ["page_error (not_increase)"],
  sampleSizePerArm: 1100,
  decisionRule: "Ship the variant only if chance to win ≥ 95% at the planned sample size.",
};

function store(now = { t: 1_000_000 }) {
  return {
    s: new ApprovalStore(join(mkdtempSync(join(tmpdir(), "th-appr-")), "approvals.json"), () => now.t),
    now,
  };
}

const ask = (s: ApprovalStore, experimentId = 7) =>
  s.create({ action: "start", envKey: "ENV", experimentId, card, memo: "wired and checked" });

describe("approvals", () => {
  it("refuses to execute what no person approved", () => {
    const { s } = store();
    const req = ask(s);
    expect(() => s.consume(req.id, { envKey: "ENV", experimentId: 7, action: "start" })).toThrow(
      /not approved/,
    );
  });

  it("executes an approved request exactly once and records who approved it", () => {
    const { s } = store();
    const req = ask(s);
    s.approve(req.id, "yehor (cli, tty)");
    const used = s.consume(req.id, { envKey: "ENV", experimentId: 7, action: "start" });
    expect(used.approvedBy).toBe("yehor (cli, tty)");
    expect(used.approvedAt).toBe(1_000_000);
    expect(() => s.consume(req.id, { envKey: "ENV", experimentId: 7, action: "start" })).toThrow(
      /already used/,
    );
  });

  it("refuses an expired approval", () => {
    const { s, now } = store();
    const req = ask(s);
    s.approve(req.id, "p");
    now.t += APPROVAL_TTL_MS + 1;
    expect(() => s.consume(req.id, { envKey: "ENV", experimentId: 7, action: "start" })).toThrow(/expired/);
  });

  it("can't use an approval for experiment 7 to start experiment 8, or to complete 7", () => {
    const { s } = store();
    const req = ask(s, 7);
    s.approve(req.id, "p");
    expect(() => s.consume(req.id, { envKey: "ENV", experimentId: 8, action: "start" })).toThrow(
      ApprovalError,
    );
    expect(() => s.consume(req.id, { envKey: "ENV", experimentId: 7, action: "complete" })).toThrow(
      /different/,
    );
  });

  it("needs a rollout decision to complete", () => {
    const { s } = store();
    expect(() => s.create({ action: "complete", envKey: "ENV", experimentId: 7, card, memo: "" })).toThrow(
      /rollout/,
    );
  });

  it("lists only open requests", () => {
    const { s } = store();
    const a = ask(s, 1);
    ask(s, 2);
    s.approve(a.id, "p");
    expect(s.pending().map((r) => r.experimentId)).toEqual([2]);
  });

  it("writes the card back as the experiment's hypothesis", () => {
    const text = cardToHypothesis(card, "yehor", Date.UTC(2026, 10, 26, 10));
    expect(text).toContain("Decision rule: Ship the variant only if");
    expect(text).toContain("approved by yehor at 2026-11-26T10:00:00.000Z");
  });
});
