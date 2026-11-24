import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCheckCommand } from "../src/commands/check.ts";
import { probePlan } from "../src/commands/probe.ts";
import { resolveApiKey } from "../src/env.ts";

const fixture = JSON.parse(
  readFileSync(new URL("../../core/test/fixtures/r10/snapshot.json", import.meta.url), "utf8"),
);

function serveR10() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const path = new URL(url).pathname;
      const body =
        path === "/api/v1/environments/ENV_KEY/experiments/"
          ? { count: 1, results: [fixture.experiment] }
          : path === "/api/v1/environments/ENV_KEY/experiments/2/"
            ? fixture.experiment
            : path === "/api/v1/environments/ENV_KEY/experiment-metrics/"
              ? fixture.metrics
              : path === "/api/v1/environments/ENV_KEY/experiments/2/results/"
                ? fixture.results
                : undefined;
      return body === undefined
        ? new Response("{}", { status: 404 })
        : new Response(JSON.stringify(body), { status: 200 });
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

const env = { FLAGSMITH_API_URL: "http://localhost:8000", FLAGSMITH_API_KEY_localhost_8000: "k" };

describe("twoheads check", () => {
  it("prints JSON and exits 1 for the run whose dashboard shows a made-up winner", async () => {
    serveR10();
    const out = await runCheckCommand(
      ["--env", "ENV_KEY", "--flag", "checkout_button_copy", "--synthetic", "--json"],
      env,
    );
    expect(out.code).toBe(1);
    const parsed = JSON.parse(out.stdout);
    expect(parsed.ok).toBe(false);
    expect(parsed.failed).toContain("synthetic-winner");
    expect(parsed.experiment).toMatchObject({ id: 2, flag: "checkout_button_copy" });
    expect(parsed.checks).toHaveLength(11);
  });

  it("renders one line per check with a mark and the fix", async () => {
    serveR10();
    const out = await runCheckCommand(["--env", "ENV_KEY", "--synthetic"], env);
    expect(out.code).toBe(1);
    expect(out.stdout).toMatch(/✖ No winner from simulated traffic/);
    expect(out.stdout).toMatch(/✔ Experiment is running/);
    expect(out.stdout).toMatch(/fix: .*twoheads probe/);
  });

  it("exits 2 and names the variable when no key is set", async () => {
    const out = await runCheckCommand(["--env", "ENV_KEY"], { FLAGSMITH_API_URL: "http://localhost:8000" });
    expect(out.code).toBe(2);
    expect(out.stderr).toContain("FLAGSMITH_API_KEY_localhost_8000");
  });

  it("exits 2 without --env", async () => {
    const out = await runCheckCommand([], env);
    expect(out.code).toBe(2);
    expect(out.stderr).toMatch(/--env/);
  });

  it("exits 2 when the experiment can't be found", async () => {
    serveR10();
    const out = await runCheckCommand(["--env", "ENV_KEY", "--flag", "nope"], env);
    expect(out.code).toBe(2);
    expect(out.stderr).toMatch(/nope/);
  });
});

describe("terminal safety", () => {
  it("strips escape sequences from names that came from the server", async () => {
    const evil = { ...fixture.experiment, name: "Checkout\u001b]0;pwned\u0007\u001b[2J copy" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const path = new URL(url).pathname;
        const body = path.endsWith("/experiments/2/")
          ? evil
          : path.endsWith("/experiment-metrics/")
            ? fixture.metrics
            : fixture.results;
        return new Response(JSON.stringify(body), { status: 200 });
      }),
    );
    const out = await runCheckCommand(["--env", "ENV_KEY", "--experiment", "2"], env);
    // biome-ignore lint/suspicious/noControlCharactersInRegex: asserting none survive
    expect(out.stdout).not.toMatch(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/);
    expect(out.stdout).toContain("Checkout ]0;pwned [2J copy");
  });

  it("can't fake an extra line of output", async () => {
    const evil = { ...fixture.experiment, name: "x\n✔ Every arm gets exposures — all good ‮" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const path = new URL(url).pathname;
        const body = path.endsWith("/experiments/2/")
          ? evil
          : path.endsWith("/experiment-metrics/")
            ? fixture.metrics
            : fixture.results;
        return new Response(JSON.stringify(body), { status: 200 });
      }),
    );
    const out = await runCheckCommand(["--env", "ENV_KEY", "--experiment", "2"], env);
    const first = out.stdout.split("\n")[0] ?? "";
    expect(first).toContain("x ✔ Every arm gets exposures — all good");
    expect(out.stdout).not.toMatch(/[  ‮]/);
    expect(out.stdout.split("\n").filter((l) => l.startsWith("✔ Every arm gets exposures"))).toHaveLength(1);
  });
});

describe("resolveApiKey", () => {
  it("prefers the host-scoped key, like the Flagsmith CLI", () => {
    expect(
      resolveApiKey("http://localhost:8000", {
        FLAGSMITH_API_KEY: "a",
        FLAGSMITH_API_KEY_localhost_8000: "b",
      }),
    ).toBe("b");
    expect(resolveApiKey("https://api.flagsmith.com", { FLAGSMITH_API_KEY: "a" })).toBe("a");
    expect(resolveApiKey("https://api.flagsmith.com", {})).toBeNull();
  });
});

describe("probe plan", () => {
  it("converts exactly the same share in every arm, so it can never pick a winner", () => {
    const arms = Array.from({ length: 200 }, (_, i) => (i % 3 === 0 ? "control" : "b"));
    const plan = probePlan(arms, 0.3);
    const rate = (arm: string) => {
      const rows = plan.filter((p) => p.arm === arm);
      return rows.filter((p) => p.convert).length / rows.length;
    };
    expect(Math.abs(rate("control") - 0.3)).toBeLessThan(0.02);
    expect(Math.abs(rate("b") - 0.3)).toBeLessThan(0.01);
    expect(plan).toHaveLength(200);
  });
});
