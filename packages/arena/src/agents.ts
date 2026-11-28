import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ARENA_NETWORK } from "./config.ts";
import { runToCompletion } from "./docker.ts";

export type Replication = "claude-code" | "open-model";

export interface AgentResult {
  exitCode: number;
  timedOut: boolean;
  durationMs: number;
  /** Total tokens the agent used (input + output + reasoning + cache reads), when the agent reports them. */
  tokens: number | null;
  costUsd: number | null;
  toolErrors: number;
  /** Model turns the agent completed; 0 means it never got a single answer from its model. */
  steps: number;
  transcriptPath: string;
}

export interface AgentRunContext {
  runId: string;
  /** Run directory: contains work/, flagsmith.env, prompt.txt; transcripts go here. */
  dir: string;
  timeoutMs: number;
}

interface AgentSpec {
  image: string;
  model: string;
  command: string;
  env: () => Record<string, string>;
  parse: (transcript: string) => {
    tokens: number | null;
    costUsd: number | null;
    toolErrors: number;
    steps: number;
  };
}

const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => {
      try {
        return JSON.parse(l) as Record<string, unknown>;
      } catch {
        return null;
      }
    })
    .filter((x): x is Record<string, unknown> => x !== null);

/** Walk any JSON value and call `fn` on every object in it. */
function walk(v: unknown, fn: (o: Record<string, unknown>) => void) {
  if (Array.isArray(v)) for (const x of v) walk(x, fn);
  else if (v && typeof v === "object") {
    fn(v as Record<string, unknown>);
    for (const x of Object.values(v)) walk(x, fn);
  }
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export function parseClaude(text: string) {
  const result = lines(text)
    .filter((l) => l.type === "result")
    .at(-1);
  let toolErrors = 0;
  for (const l of lines(text))
    walk(l, (o) => {
      if (o.type === "tool_result" && o.is_error === true) toolErrors += 1;
    });
  const steps = lines(text).filter((l) => l.type === "assistant").length;
  if (!result) return { tokens: null, costUsd: null, toolErrors, steps };
  const u = (result.usage ?? {}) as Record<string, unknown>;
  const tokens =
    num(u.input_tokens) +
    num(u.output_tokens) +
    num(u.cache_read_input_tokens) +
    num(u.cache_creation_input_tokens);
  return {
    tokens,
    costUsd: typeof result.total_cost_usd === "number" ? result.total_cost_usd : null,
    toolErrors,
    steps,
  };
}

export function parseOpencode(text: string) {
  let tokens = 0;
  let cost = 0;
  let sawUsage = false;
  let toolErrors = 0;
  const seenSteps = new Set<string>();
  const parsed = lines(text);
  const steps = parsed.filter((l) => l.type === "step_finish").length;
  for (const l of parsed) {
    walk(l, (o) => {
      const t = o.tokens as Record<string, unknown> | undefined;
      if (t && typeof t === "object" && "input" in t && "output" in t) {
        const key = String(o.id ?? o.messageID ?? JSON.stringify(t));
        if (seenSteps.has(key)) return;
        seenSteps.add(key);
        sawUsage = true;
        const cache = (t.cache ?? {}) as Record<string, unknown>;
        tokens += num(t.input) + num(t.output) + num(t.reasoning) + num(cache.read);
        cost += num(o.cost);
      }
      const state = o.state as Record<string, unknown> | undefined;
      if (o.type === "tool" && state && state.status === "error") toolErrors += 1;
    });
  }
  return { tokens: sawUsage ? tokens : null, costUsd: sawUsage ? cost : null, toolErrors, steps };
}

export const AGENTS: Record<Replication, AgentSpec> = {
  "claude-code": {
    image: "twoheads/agent-claude:latest",
    model: process.env.ARENA_CLAUDE_MODEL ?? "sonnet",
    command:
      // The prompt goes in on stdin, never in argv: task prompts contain the app's run command, so an
      // agent restarting its app with `pkill -f "<run command>"` matched and killed its own process.
      'claude -p --dangerously-skip-permissions --output-format stream-json --verbose --model "$ARENA_MODEL" --max-turns 100 --max-budget-usd "$ARENA_MAX_BUDGET_USD" < /prompt.txt',
    env: () => {
      const token = process.env.CLAUDE_CODE_OAUTH_TOKEN;
      if (!token) throw new Error("CLAUDE_CODE_OAUTH_TOKEN is not set");
      return {
        CLAUDE_CODE_OAUTH_TOKEN: token,
        ARENA_MAX_BUDGET_USD: process.env.ARENA_CLAUDE_MAX_BUDGET_USD ?? "4",
      };
    },
    parse: parseClaude,
  },
  "open-model": {
    image: "twoheads/agent-opencode:latest",
    model: process.env.ARENA_OPEN_MODEL ?? "venice/z-ai-glm-5-3-flash",
    // Prompt on stdin, not argv (same reason as Claude Code above). OPENCODE_DISABLE_MODELS_FETCH: opencode
    // otherwise replaces the configured model list with a catalog fetched at run time, and a model Venice still
    // serves (kimi-k2-7-code) stopped resolving when the catalog changed.
    command: 'opencode run --pure --format json -m "$ARENA_MODEL" < /prompt.txt',
    env: () => {
      const key = process.env.VENICE_API_KEY;
      if (!key) throw new Error("VENICE_API_KEY is not set");
      return { VENICE_API_KEY: key, OPENCODE_DISABLE_MODELS_FETCH: "1" };
    },
    parse: parseOpencode,
  },
};

/** Run one agent in its own container: full permissions inside, the run's checkout and credentials mounted. */
export async function runAgent(replication: Replication, ctx: AgentRunContext): Promise<AgentResult> {
  const spec = AGENTS[replication];
  const transcriptPath = join(ctx.dir, "agent.jsonl");
  const started = Date.now();
  const res = await runToCompletion(
    {
      image: spec.image,
      name: `th-agent-${ctx.runId}`,
      cmd: ["bash", "-lc", spec.command],
      env: { ...spec.env(), ARENA_MODEL: spec.model },
      binds: {
        [join(ctx.dir, "work")]: "/work",
        [join(ctx.dir, "flagsmith.env")]: "/secrets/flagsmith.env:ro",
        [join(ctx.dir, "prompt.txt")]: "/prompt.txt:ro",
      },
      network: ARENA_NETWORK,
    },
    ctx.timeoutMs,
    transcriptPath,
  );
  const usage = spec.parse(readFileSync(transcriptPath, "utf8"));
  return { ...res, durationMs: Date.now() - started, ...usage, transcriptPath };
}
