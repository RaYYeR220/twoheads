import { describe, expect, it } from "vitest";
import { runAssignmentCheck } from "../src/assignmentCheck.ts";

const client = (pick: (id: string, call: number) => string) => {
  const calls = new Map<string, number>();
  return {
    async getExperimentFlag(_flag: string, id: string) {
      const n = (calls.get(id) ?? 0) + 1;
      calls.set(id, n);
      return { value: pick(id, n) } as never;
    },
    async close() {},
  };
};

describe("assignment check", () => {
  it("passes a stable, even split", async () => {
    const r = await runAssignmentCheck({
      environmentKey: "k",
      identities: 400,
      prefix: "aa",
      client: client((id) => (Number(id.split("-")[1]) % 2 ? "verify" : "official")) as never,
    });
    expect(r).toMatchObject({ official: 200, verify: 200, stable: true, passed: true });
  });

  it("fails a lopsided split", async () => {
    const r = await runAssignmentCheck({
      environmentKey: "k",
      identities: 400,
      prefix: "aa",
      client: client((id) => (Number(id.split("-")[1]) % 3 ? "official" : "verify")) as never,
    });
    expect(r.passed).toBe(false);
    expect(r.srmP).toBeLessThan(0.001);
  });

  it("fails when an identity switches arms", async () => {
    const r = await runAssignmentCheck({
      environmentKey: "k",
      identities: 10,
      prefix: "aa",
      client: client((_id, call) => (call === 1 ? "official" : "verify")) as never,
    });
    expect(r.stable).toBe(false);
    expect(r.passed).toBe(false);
  });
});
