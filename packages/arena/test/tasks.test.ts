import { describe, expect, it } from "vitest";
import { drivers, loadTasks } from "../src/tasks/index.ts";

describe("task pool", () => {
  const tasks = loadTasks();

  it("has at least four real apps across stacks, each pinned and licensed", () => {
    expect(tasks.length).toBeGreaterThanOrEqual(4);
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
    expect(new Set(tasks.map((t) => t.stack))).toEqual(new Set(["node", "python"]));
    for (const t of tasks) {
      expect(t.commit, t.id).toMatch(/^[0-9a-f]{40}$/);
      expect(t.repo, t.id).toMatch(/^https:\/\/github\.com\//);
      expect(t.license, t.id).toMatch(/^(MIT|BSD-3-Clause|Apache-2\.0|Unlicense)$/);
      expect(t.port, t.id).toBeGreaterThan(1024);
      expect(t.flagName, t.id).toMatch(/^[a-z][a-z0-9_]*$/);
    }
  });

  it("has a driver for every task", () => {
    for (const t of tasks) expect(typeof drivers[t.driver], t.id).toBe("function");
  });
});
