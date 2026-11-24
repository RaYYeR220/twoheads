import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type LifecycleAction = "start" | "pause" | "complete";

/** What a person reads before letting an agent change a live experiment. */
export interface PreRegistration {
  hypothesis: string;
  primaryMetric: string;
  guardrails: string[];
  sampleSizePerArm: number;
  decisionRule: string;
}

export interface ApprovalRequest {
  id: string;
  action: LifecycleAction;
  envKey: string;
  experimentId: number;
  /** Required for "complete": which arm ships. */
  rollout?: { decision: "control" | "variant" | "disable"; variantKey?: string };
  card: PreRegistration;
  /** Why the agent is asking, in its own words (shown to the approver). */
  memo: string;
  createdAt: number;
  expiresAt: number;
  approvedBy?: string;
  approvedAt?: number;
  usedAt?: number;
  outcome?: string;
}

export const APPROVAL_TTL_MS = 30 * 60_000;

export class ApprovalError extends Error {}

/** Approvals on disk: an agent can ask; only a person (CLI with a TTY, or the signed-in Lab) can approve. */
export class ApprovalStore {
  readonly #path: string;
  readonly #now: () => number;

  constructor(path: string, now: () => number = Date.now) {
    this.#path = path;
    this.#now = now;
  }

  #read(): Record<string, ApprovalRequest> {
    return existsSync(this.#path)
      ? (JSON.parse(readFileSync(this.#path, "utf8")) as Record<string, ApprovalRequest>)
      : {};
  }

  #write(all: Record<string, ApprovalRequest>) {
    mkdirSync(dirname(this.#path), { recursive: true });
    const tmp = `${this.#path}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(all, null, 2), { mode: 0o600 });
    renameSync(tmp, this.#path);
  }

  create(input: Omit<ApprovalRequest, "id" | "createdAt" | "expiresAt">): ApprovalRequest {
    if (input.action === "complete" && !input.rollout)
      throw new ApprovalError("complete needs a rollout decision");
    const all = this.#read();
    const now = this.#now();
    const req: ApprovalRequest = {
      ...input,
      id: randomBytes(9).toString("base64url"),
      createdAt: now,
      expiresAt: now + APPROVAL_TTL_MS,
    };
    all[req.id] = req;
    this.#write(all);
    return req;
  }

  get(id: string): ApprovalRequest | null {
    return this.#read()[id] ?? null;
  }

  pending(): ApprovalRequest[] {
    const now = this.#now();
    return Object.values(this.#read()).filter((r) => !r.approvedAt && !r.usedAt && r.expiresAt > now);
  }

  approve(id: string, approvedBy: string): ApprovalRequest {
    const all = this.#read();
    const req = all[id];
    if (!req) throw new ApprovalError(`no request ${id}`);
    if (req.expiresAt <= this.#now()) throw new ApprovalError("request expired; ask again");
    if (req.usedAt) throw new ApprovalError("request already executed");
    req.approvedBy = approvedBy;
    req.approvedAt = this.#now();
    this.#write(all);
    return req;
  }

  /**
   * Take an approved request for execution, exactly once, and only for the experiment and action it
   * was approved for. Throws with the reason otherwise.
   */
  consume(
    id: string,
    expect: { envKey: string; experimentId: number; action: LifecycleAction },
  ): ApprovalRequest {
    const all = this.#read();
    const req = all[id];
    if (!req) throw new ApprovalError(`no request ${id}`);
    if (!req.approvedAt) throw new ApprovalError("not approved by a person yet");
    if (req.usedAt) throw new ApprovalError("this approval was already used");
    if (req.expiresAt <= this.#now()) throw new ApprovalError("approval expired; ask again");
    if (
      req.envKey !== expect.envKey ||
      req.experimentId !== expect.experimentId ||
      req.action !== expect.action
    )
      throw new ApprovalError("approval was given for a different experiment or action");
    req.usedAt = this.#now();
    this.#write(all);
    return req;
  }

  record(id: string, outcome: string) {
    const all = this.#read();
    const req = all[id];
    if (req) {
      req.outcome = outcome;
      this.#write(all);
    }
  }
}

/** The card as the hypothesis Flagsmith stores with the experiment (written back on start). */
export function cardToHypothesis(card: PreRegistration, approvedBy: string, approvedAt: number): string {
  return [
    card.hypothesis,
    `Primary metric: ${card.primaryMetric}. Guardrails: ${card.guardrails.join(", ") || "none"}.`,
    `Sample size: ${card.sampleSizePerArm} per arm. Decision rule: ${card.decisionRule}`,
    `Pre-registered; approved by ${approvedBy} at ${new Date(approvedAt).toISOString()}.`,
  ].join("\n");
}
