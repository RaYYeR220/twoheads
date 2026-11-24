import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ApprovalStore } from "@twoheads/core";
import { describe, expect, it } from "vitest";
import { runApproveCommand, type Terminal } from "../src/commands/approve.ts";

const card = {
  hypothesis: "New copy raises sign-ups.",
  primaryMetric: "signup",
  guardrails: [],
  sampleSizePerArm: 900,
  decisionRule: "Ship at >= 95%.",
};

function setup() {
  const path = join(mkdtempSync(join(tmpdir(), "th-appr-cli-")), "approvals.json");
  const store = new ApprovalStore(path);
  const req = store.create({ action: "start", envKey: "E", experimentId: 42, card, memo: "ready" });
  return { env: { TWOHEADS_APPROVALS: path }, store, req };
}

const terminal = (answer: string, isTTY = true): Terminal & { out: string } => {
  const t = {
    isTTY,
    out: "",
    print(s: string) {
      t.out += s;
    },
    async ask() {
      return answer;
    },
  };
  return t;
};

describe("twoheads approve", () => {
  it("refuses without a terminal, so an agent's shell can't approve its own request", async () => {
    const { env, store, req } = setup();
    const out = await runApproveCommand([req.id], env, terminal("42", false));
    expect(out.code).toBe(2);
    expect(store.get(req.id)?.approvedAt).toBeUndefined();
  });

  it("shows the card and approves only when the experiment id is typed back", async () => {
    const { env, store, req } = setup();
    const t = terminal("42");
    const out = await runApproveCommand([req.id], env, t);
    expect(t.out).toContain("Decision rule: Ship at >= 95%.");
    expect(out.code).toBe(0);
    expect(store.get(req.id)?.approvedBy).toMatch(/\(terminal\)$/);
  });

  it("does not approve on a wrong answer", async () => {
    const { env, store, req } = setup();
    const out = await runApproveCommand([req.id], env, terminal("y"));
    expect(out.code).toBe(1);
    expect(store.get(req.id)?.approvedAt).toBeUndefined();
  });

  it("lists waiting requests without an id", async () => {
    const { env, req } = setup();
    const out = await runApproveCommand([], env, terminal(""));
    expect(out.stdout).toContain(req.id);
  });
});
