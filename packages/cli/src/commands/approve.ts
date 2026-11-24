import { homedir, userInfo } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { ApprovalError, ApprovalStore } from "@twoheads/core";
import type { Env } from "../env.ts";
import { clean } from "../render.ts";
import type { CommandOutput } from "./check.ts";

export interface Terminal {
  isTTY: boolean;
  print(text: string): void;
  ask(question: string): Promise<string>;
}

export const realTerminal = (): Terminal => ({
  isTTY: Boolean(process.stdin.isTTY && process.stdout.isTTY),
  print: (t) => process.stdout.write(t),
  async ask(q) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      return await rl.question(q);
    } finally {
      rl.close();
    }
  },
});

/**
 * A person approves an agent's request from a real terminal: the card is shown in full and the
 * experiment id has to be typed back. Without a TTY (an agent's shell) nothing is approved.
 */
export async function runApproveCommand(argv: string[], env: Env, term: Terminal): Promise<CommandOutput> {
  const id = argv[0];
  const store = new ApprovalStore(env.TWOHEADS_APPROVALS ?? join(homedir(), ".twoheads", "approvals.json"));
  if (!id) {
    const pending = store.pending();
    return {
      code: 0,
      stdout: pending.length
        ? `${pending.map((r) => `${r.id}  ${r.action} experiment ${r.experimentId}  ${clean(r.memo)}`).join("\n")}\n`
        : "No requests waiting.\n",
      stderr: "",
    };
  }
  if (!term.isTTY)
    return {
      code: 2,
      stdout: "",
      stderr: "Approvals need a person at a terminal (no TTY detected). Nothing approved.\n",
    };
  const req = store.get(id);
  if (!req) return { code: 2, stdout: "", stderr: `No request ${clean(id)}.\n` };
  term.print(
    [
      `Request ${req.id}: ${req.action.toUpperCase()} experiment ${req.experimentId} in environment ${clean(req.envKey)}`,
      req.rollout ? `Roll out: ${clean(req.rollout.decision)} ${clean(req.rollout.variantKey ?? "")}` : "",
      `Hypothesis: ${clean(req.card.hypothesis)}`,
      `Primary metric: ${clean(req.card.primaryMetric)}`,
      `Guardrails: ${clean(req.card.guardrails.join(", ") || "none")}`,
      `Sample size per arm: ${req.card.sampleSizePerArm}`,
      `Decision rule: ${clean(req.card.decisionRule)}`,
      `Agent's note: ${clean(req.memo)}`,
      "",
    ]
      .filter((l) => l !== "")
      .join("\n")
      .concat("\n"),
  );
  const typed = (
    await term.ask(`Type the experiment id (${req.experimentId}) to approve, anything else to refuse: `)
  ).trim();
  if (typed !== String(req.experimentId)) return { code: 1, stdout: "Not approved.\n", stderr: "" };
  try {
    store.approve(id, `${userInfo().username} (terminal)`);
  } catch (e) {
    if (e instanceof ApprovalError) return { code: 1, stdout: "", stderr: `${e.message}\n` };
    throw e;
  }
  return { code: 0, stdout: `Approved. The agent can now carry out request ${req.id}, once.\n`, stderr: "" };
}
