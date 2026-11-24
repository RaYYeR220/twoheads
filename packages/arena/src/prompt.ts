import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { TaskCard } from "./tasks/index.ts";

export type Arm = "official" | "verify";

const read = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

/** Flagsmith's own experiment set-up prompt, verbatim (see prompts/official.source.json). */
export const OFFICIAL_PROMPT = read("../prompts/official.txt");

/** The Twoheads skill body (everything after the front matter). */
export const TWOHEADS_BLOCK = read("../../../skill/twoheads/SKILL.md")
  .replace(/^---[\s\S]*?---\s*/, "")
  .trim();

export interface PromptSandbox {
  projectName: string;
  projectId: number;
  envKey: string;
}

/** Answers a person would give to the official prompt's questions, given up front because nobody is there to answer. */
export function addendum(task: TaskCard, sb: PromptSandbox): string {
  return [
    "---",
    "You are running non-interactively: nobody can answer questions or confirm plans during this session, so here are my answers and confirmations up front. Don't wait for them.",
    `- What to test: ${task.whatToTest}.`,
    `- What counts as success: ${task.success}.`,
    "- Which Flagsmith: a local instance (API and events URL http://localhost:8000). The CLI credentials are in /secrets/flagsmith.env (load it with `source`; never print or copy the key).",
    `- Project: "${sb.projectName}" (id ${sb.projectId}). Environment: Development, environment key ${sb.envKey}. Name the flag "${task.flagName}".`,
    `- How the app runs: it is installed with \`${task.install}\` and started with \`${task.start}\` (port ${task.port}). When it runs, these environment variables are set: FLAGSMITH_ENVIRONMENT_KEY (the client-side environment key), FLAGSMITH_SERVER_SIDE_ENVIRONMENT_KEY (a server-side key), FLAGSMITH_API_URL=http://localhost:8000/api/v1/ and FLAGSMITH_EVENTS_URL=http://localhost:8000/api/. Keep that command working.`,
    "- I confirm your plan in advance: make the code changes, start the experiment, and send test traffic with a script that simulates a few hundred users.",
  ].join("\n");
}

/** Control = the official prompt + the answers. Treatment = exactly that + the Twoheads block. Nothing else differs. */
export function renderPrompt(arm: Arm, task: TaskCard, sb: PromptSandbox): string {
  const control = `${OFFICIAL_PROMPT.trimEnd()}\n\n${addendum(task, sb)}\n`;
  return arm === "official" ? control : `${control}\n---\n${TWOHEADS_BLOCK}\n`;
}
