import { describe, expect, it } from "vitest";
import { OFFICIAL_PROMPT, renderPrompt, TWOHEADS_BLOCK } from "../src/prompt.ts";
import { loadTasks } from "../src/tasks/index.ts";

const task = loadTasks().find((t) => t.id === "express-todos");
if (!task) throw new Error("fixture task missing");
const sb = { projectName: "run-abc", projectId: 12, envKey: "ClientKeyXYZ" };

describe("renderPrompt", () => {
  it("control is the official prompt, verbatim, plus the answers", () => {
    const p = renderPrompt("official", task, sb);
    expect(p.startsWith(OFFICIAL_PROMPT.trimEnd())).toBe(true);
    expect(OFFICIAL_PROMPT.replace(/\s+/g, " ")).toContain(
      "Don't use the Flagsmith MCP server: it can't start experiments.",
    );
    expect(p.toLowerCase()).not.toContain("twoheads");
    expect(p).toContain("ClientKeyXYZ");
    expect(p).toContain('"run-abc" (id 12)');
    expect(p).toContain('Name the flag "home_cta_copy"');
    expect(p).toContain("PORT=3000 npm start");
    expect(p).toContain("FLAGSMITH_SERVER_SIDE_ENVIRONMENT_KEY");
  });

  it("treatment differs only by the appended Twoheads block", () => {
    const control = renderPrompt("official", task, sb);
    const verify = renderPrompt("verify", task, sb);
    expect(verify.startsWith(control)).toBe(true);
    expect(verify.slice(control.length)).toBe(`\n---\n${TWOHEADS_BLOCK}\n`);
    expect(TWOHEADS_BLOCK).toContain("twoheads check");
    expect(TWOHEADS_BLOCK).not.toMatch(/^---/);
  });

  it("never contains a secret key", () => {
    for (const arm of ["official", "verify"] as const) {
      const p = renderPrompt(arm, task, sb);
      expect(p).not.toMatch(/ser\.|master/i);
    }
  });
});
