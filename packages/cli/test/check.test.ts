import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCheckCommand } from "../src/commands/check.ts";
import { probePlan } from "../src/commands/probe.ts";
import { resolveApiKey } from "../src/env.ts";
import { clean } from "../src/render.ts";

const fixture = JSON.parse(
  readFileSync(new URL("../../core/test/fixtures/r10/snapshot.json", import.meta.url), "utf8"),
);

function serveR10(experiment: unknown = fixture.experiment) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const path = new URL(url).pathname;
      const body =
        path === "/api/v1/environments/ENV_KEY/experiments/"
          ? { count: 1, results: [experiment] }
          : path === "/api/v1/environments/ENV_KEY/experiments/2/"
            ? experiment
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
    expect(parsed.checks).toHaveLength(12);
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

// Special characters are built with fromCharCode so no formatter can rewrite them.
const ch = (...codes: number[]) => String.fromCharCode(...codes);
const ESC = ch(27);
const BEL = ch(7);
const LF = ch(10);
const LS = ch(0x2028);
const PS = ch(0x2029);
const RLO = ch(0x202e);
const ZWSP = ch(0x200b);

describe("terminal safety", () => {
  it("clean() neutralises every unsafe character and keeps ordinary text", () => {
    expect(clean(`a${ESC}[2Jb${BEL}c${LF}d${LS}e${PS}f${RLO}g${ZWSP}h`)).toBe("a [2Jb c d e f g h");
    expect(clean("pCf p{Cc} plain Text 123")).toBe("pCf p{Cc} plain Text 123");
  });

  it("strips escape sequences from names that came from the server", async () => {
    serveR10({ ...fixture.experiment, name: `Checkout${ESC}]0;pwned${BEL}${ESC}[2J copy` });
    const out = await runCheckCommand(["--env", "ENV_KEY", "--experiment", "2"], env);
    expect(out.stdout).not.toContain(ESC);
    expect(out.stdout).not.toContain(BEL);
    expect(out.stdout).toContain("Checkout ]0;pwned [2J copy");
  });

  it("can't fake an extra line of output", async () => {
    serveR10({ ...fixture.experiment, name: `x${LF}✔ Every arm gets exposures — all good${LS}${RLO}` });
    const out = await runCheckCommand(["--env", "ENV_KEY", "--experiment", "2"], env);
    const lines = out.stdout.split(LF);
    expect(lines[0]).toContain("x ✔ Every arm gets exposures — all good");
    for (const c of [LS, PS, RLO]) expect(out.stdout).not.toContain(c);
    expect(lines.filter((l) => l.startsWith("✔ Every arm gets exposures"))).toHaveLength(1);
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
