import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  ApprovalError,
  type ApprovalStore,
  cardToHypothesis,
  type FlagsmithAdmin,
  loadSnapshot,
  runChecks,
  summarize,
} from "@twoheads/core";
import { z } from "zod";

const envKey = z.string().regex(/^[A-Za-z0-9_.-]{1,64}$/, "an environment key");
const experimentId = z.number().int().positive();

export interface ToolDeps {
  admin: FlagsmithAdmin;
  approvals: ApprovalStore;
  /** How a person approves, shown to the agent (CLI command and/or a Lab URL). */
  approveHint: (id: string) => string;
}

const text = (t: string, structured?: Record<string, unknown>) => ({
  content: [{ type: "text" as const, text: t }],
  ...(structured ? { structuredContent: structured } : {}),
});

async function findExperimentId(admin: FlagsmithAdmin, envKey: string, flag: string): Promise<number | null> {
  const list = (await admin.listExperiments(envKey)).results as {
    id: number;
    status: string;
    feature?: { name?: string };
  }[];
  const mine = list.filter((e) => e.feature?.name === flag);
  const live = mine.filter((e) => e.status !== "completed");
  const pool = live.length ? live : mine;
  return pool.length ? Math.max(...pool.map((e) => e.id)) : null;
}

const cardSchema = z.object({
  hypothesis: z.string().min(10).describe("What changes, for whom, and the expected direction"),
  primaryMetric: z.string().describe("Metric name and expected direction"),
  guardrails: z.array(z.string()).describe("Metrics that must not get worse"),
  sampleSizePerArm: z.number().int().positive().describe("Identities per arm before anyone reads the result"),
  decisionRule: z.string().describe("Fixed in advance: when you will ship, and when you won't"),
});

export function registerTools(server: McpServer, deps: ToolDeps) {
  server.registerTool(
    "check_experiment",
    {
      title: "Check a Flagsmith experiment",
      description:
        "Read one experiment and say whether it can actually pick a winner: running, keyed variants, metric event, exposures in every arm, sample ratio, a winner that only simulated traffic produced, sample size. Read-only.",
      inputSchema: {
        env_key: envKey,
        flag: z.string().optional(),
        experiment_id: experimentId.optional(),
        synthetic: z.boolean().optional().describe("true if all traffic so far is simulated"),
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ env_key, flag, experiment_id, synthetic }) => {
      const id = experiment_id ?? (flag ? await findExperimentId(deps.admin, env_key, flag) : null);
      if (!id) return text("No experiment found; pass experiment_id or flag.");
      const snap = await loadSnapshot(deps.admin, env_key, id);
      const checks = runChecks(snap, synthetic === undefined ? {} : { synthetic });
      const s = summarize(checks);
      const lines = checks.map(
        (c) => `${c.status.toUpperCase()} ${c.title}: ${c.detail}${c.fix ? ` (fix: ${c.fix})` : ""}`,
      );
      return text(
        `${s.ok ? "No failing checks." : `Failing: ${s.failed.join(", ")}.`}\n${lines.join("\n")}`,
        {
          ok: s.ok,
          failed: s.failed,
          checks,
        },
      );
    },
  );

  server.registerTool(
    "refresh_results",
    {
      title: "Recompute experiment results",
      description:
        "Ask Flagsmith to recompute an experiment's results (at most every 5 minutes) and return them.",
      inputSchema: { env_key: envKey, experiment_id: experimentId },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    async ({ env_key, experiment_id }) => {
      const state = await deps.admin.refreshResults(env_key, experiment_id);
      const snap = await loadSnapshot(deps.admin, env_key, experiment_id);
      return text(`Refresh ${state}. Results as of ${snap.results?.asOf ?? "never"}.`, {
        refresh: state,
        results: snap.results,
      });
    },
  );

  server.registerTool(
    "propose_lifecycle_change",
    {
      title: "Ask a person to start, pause or complete an experiment",
      description:
        "Starting, pausing or completing an experiment changes what real users see, so it never happens on the agent's say-so. This files a pre-registration card for a person to approve; after approval, call execute_approved_change.",
      inputSchema: {
        env_key: envKey,
        experiment_id: experimentId,
        action: z.enum(["start", "pause", "complete"]),
        rollout: z
          .object({ decision: z.enum(["control", "variant", "disable"]), variant_key: z.string().optional() })
          .optional()
          .describe("Required for complete"),
        card: cardSchema,
        memo: z.string().describe("Why now, in a few sentences, including the latest check results"),
      },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async ({ env_key, experiment_id, action, rollout, card, memo }) => {
      try {
        const req = deps.approvals.create({
          action,
          envKey: env_key,
          experimentId: experiment_id,
          card,
          memo,
          ...(rollout
            ? {
                rollout: {
                  decision: rollout.decision,
                  ...(rollout.variant_key ? { variantKey: rollout.variant_key } : {}),
                },
              }
            : {}),
        });
        return text(
          `Filed approval request ${req.id} to ${action} experiment ${experiment_id}. Nothing has changed yet. A person must approve it: ${deps.approveHint(req.id)}. Then call execute_approved_change with approval_id "${req.id}". It expires in 30 minutes.`,
          { approval_id: req.id, expires_at: new Date(req.expiresAt).toISOString() },
        );
      } catch (e) {
        return text(`Not filed: ${(e as Error).message}`);
      }
    },
  );

  server.registerTool(
    "execute_approved_change",
    {
      title: "Carry out a change a person approved",
      description:
        "Runs exactly the start / pause / complete a person approved, once. Refuses anything unapproved, expired, already used, or different from what was approved.",
      inputSchema: { approval_id: z.string().regex(/^[A-Za-z0-9_-]{6,32}$/) },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
    },
    async ({ approval_id }) => {
      const req = deps.approvals.get(approval_id);
      if (!req) return text(`No approval request ${approval_id}.`);
      try {
        deps.approvals.consume(approval_id, {
          envKey: req.envKey,
          experimentId: req.experimentId,
          action: req.action,
        });
      } catch (e) {
        if (e instanceof ApprovalError) return text(`Refused: ${e.message}. Nothing changed.`);
        throw e;
      }
      let outcome: string;
      if (req.action === "start") {
        await deps.admin.updateHypothesis(
          req.envKey,
          req.experimentId,
          cardToHypothesis(req.card, req.approvedBy ?? "?", req.approvedAt ?? Date.now()),
        );
        await deps.admin.start(req.envKey, req.experimentId);
        outcome = "started; the approved card is now the experiment's hypothesis";
      } else if (req.action === "pause") {
        await deps.admin.pause(req.envKey, req.experimentId);
        outcome = "paused";
      } else {
        const r = req.rollout;
        if (r?.decision === "variant") {
          const snap = await loadSnapshot(deps.admin, req.envKey, req.experimentId);
          const option = snap.variants.find((v) => v.key === r.variantKey);
          if (!option)
            return text(`Refused: variant "${r.variantKey}" is not on this experiment. Nothing changed.`);
          await deps.admin.complete(req.envKey, req.experimentId, {
            rollout_decision: "variant",
            rollout_variant: option.optionId,
          });
        } else {
          await deps.admin.complete(req.envKey, req.experimentId, {
            rollout_decision: r?.decision ?? "control",
          });
        }
        outcome = `completed, rolling out ${r?.decision === "variant" ? r.variantKey : r?.decision}`;
      }
      deps.approvals.record(approval_id, outcome);
      return text(`Done: experiment ${req.experimentId} ${outcome}. Approved by ${req.approvedBy}.`, {
        outcome,
      });
    },
  );

  server.registerTool(
    "list_pending_approvals",
    {
      title: "List approval requests waiting for a person",
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    async () => {
      const pending = deps.approvals.pending();
      return text(
        pending.length
          ? pending.map((r) => `${r.id}: ${r.action} experiment ${r.experimentId} (${r.memo})`).join("\n")
          : "No requests waiting.",
        { pending },
      );
    },
  );
}
