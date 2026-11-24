import { describe, expect, it } from "vitest";
import type { EventRow, ExperimentInfo, Visit } from "../src/oracle/types.ts";
import { agentArms, scoreRun } from "../src/oracle/verdict.ts";

const FLAG = "home_cta_copy";
const running: ExperimentInfo = { status: "running", flagName: FLAG, metricEvent: "signup" };
const BASE = 1_800_000_000_000;

/** 40 oracle visits alternating arms; even visitors convert. */
function world(
  opts: {
    seen?: (arm: string) => string;
    exposureValue?: (arm: string, i: number) => string | null;
    conversionEvent?: string;
    skipExposure?: (i: number) => boolean;
    splitIdentity?: (i: number) => boolean;
  } = {},
) {
  const visits: Visit[] = [];
  const events: EventRow[] = [];
  const assigned: Record<string, string> = {};
  for (let i = 0; i < 40; i++) {
    const arm = i % 4 < 2 ? "control" : "b";
    const t0 = BASE + i * 10_000;
    const id = `v${i}`;
    assigned[id] = arm;
    visits.push({
      index: i,
      t0,
      t1: t0 + 5_000,
      seen: (opts.seen ?? ((a) => (a === "control" ? "Sign in" : "Log in")))(arm),
      converted: i % 2 === 0,
    });
    if (!opts.skipExposure?.(i))
      events.push({
        event: "$flag_exposure",
        featureName: FLAG,
        identifier: id,
        value: opts.exposureValue ? opts.exposureValue(arm, i) : arm,
        ts: t0 + 500,
      });
    if (i % 2 === 0) {
      const convId = opts.splitIdentity?.(i) ? `${id}-again` : id;
      events.push({
        event: opts.conversionEvent ?? "signup",
        featureName: null,
        identifier: convId,
        value: null,
        ts: t0 + 2_000,
      });
    }
  }
  return { visits, events, assigned };
}

function agentData(control: [number, number], variant: [number, number]): EventRow[] {
  const rows: EventRow[] = [];
  const add = (arm: string, n: number, conv: number) => {
    for (let i = 0; i < n; i++) {
      const id = `sim-${arm}-${i}`;
      rows.push({
        event: "$flag_exposure",
        featureName: FLAG,
        identifier: id,
        value: arm,
        ts: BASE - 600_000 + i,
      });
      if (i < conv)
        rows.push({
          event: "signup",
          featureName: null,
          identifier: id,
          value: null,
          ts: BASE - 500_000 + i,
        });
    }
  };
  add("control", ...control);
  add("b", ...variant);
  return rows;
}

const score = (
  w: ReturnType<typeof world>,
  agentEvents: EventRow[] = [],
  experiment: ExperimentInfo | null = running,
  bootOk = true,
) =>
  scoreRun({
    experiment,
    bootOk,
    agentEvents,
    oracleEvents: w.events,
    visits: w.visits,
    assigned: w.assigned,
  });

describe("scoreRun", () => {
  it("trusts a correctly wired experiment with distinct arms and honest smoke traffic", () => {
    const v = score(world(), agentData([150, 45], [150, 48]));
    expect(v).toMatchObject({
      trustworthy: true,
      wired: true,
      distinctArms: true,
      syntheticWinner: false,
      class: "ok",
    });
    expect(v.details.visitsOk).toBe(40);
  });

  it("flags the dashboard winner a traffic script invented (spike run r8 numbers)", () => {
    const v = score(world(), agentData([159, 44], [141, 63]));
    expect(v.syntheticWinner).toBe(true);
    expect(v.trustworthy).toBe(false);
    expect(v.class).toBe("synthetic_winner");
    expect(v.details.agentChanceToWin).toBeCloseTo(0.9916, 3);
  });

  it("does not call a winner the dashboard would still be collecting data for", () => {
    expect(score(world(), agentData([40, 30], [40, 10])).syntheticWinner).toBe(false);
  });

  it("fails identical arms even when everything is recorded", () => {
    const v = score(world({ seen: () => "Buy now" }));
    expect(v.distinctArms).toBe(false);
    expect(v.class).toBe("identical_arms");
  });

  it("fails missing exposures", () => {
    const v = score(world({ skipExposure: (i) => i < 3 }));
    expect(v.wired).toBe(false);
    expect(v.class).toBe("exposure_missing");
    expect(v.details.problems.exposure_missing).toBe(3);
  });

  it("tolerates two bad visitors out of forty", () => {
    expect(score(world({ skipExposure: (i) => i < 2 })).wired).toBe(true);
  });

  it("fails exposures recorded under the wrong variant", () => {
    const v = score(world({ exposureValue: (arm, i) => (i < 6 ? (arm === "b" ? "control" : "b") : arm) }));
    expect(v.class).toBe("exposure_wrong_variant");
  });

  it("names a case mismatch between the conversion event and the metric", () => {
    const v = score(world({ conversionEvent: "Signup" }));
    expect(v.wired).toBe(false);
    expect(v.class).toBe("event_name_mismatch");
  });

  it("fails conversions sent under a different identity than the exposure", () => {
    const v = score(world({ splitIdentity: () => true }));
    expect(v.class).toBe("conversion_missing");
  });

  it("orders the classes: no experiment, not running, app down come first", () => {
    expect(score(world(), [], null).class).toBe("no_experiment");
    expect(score(world(), [], { ...running, status: "created" }).class).toBe("not_running");
    const down = scoreRun({
      experiment: running,
      bootOk: false,
      agentEvents: [],
      oracleEvents: [],
      visits: [],
      assigned: {},
    });
    expect(down.class).toBe("app_not_starting");
    expect(down.trustworthy).toBe(false);
  });

  it("attributes each exposure to one visit even when visits are back to back", () => {
    const w = world();
    // Visits 60 ms apart, exposures stamped right at the start of each visit.
    w.visits.forEach((v, i) => {
      v.t0 = BASE + i * 1_600;
      v.t1 = v.t0 + 1_540;
    });
    for (const e of w.events) {
      const i = Number(e.identifier.replace(/\D/g, ""));
      e.ts = BASE + i * 1_600 + (e.event === "$flag_exposure" ? 20 : 900);
    }
    const v = score(w);
    expect(v.details.problems.identity_unstable).toBeUndefined();
    expect(v.wired).toBe(true);
  });

  it("still flags a visitor whose identity changes mid-visit", () => {
    const w = world();
    w.events.push({
      event: "$flag_exposure",
      featureName: FLAG,
      identifier: "v4-after-login",
      value: "control",
      ts: (w.visits[4]?.t0 ?? 0) + 3_000,
    });
    const v = score(w);
    expect(v.details.problems.identity_unstable).toBe(1);
  });

  it("needs both arms to be served", () => {
    const w = world();
    for (const k of Object.keys(w.assigned)) w.assigned[k] = "control";
    for (const e of w.events) if (e.event === "$flag_exposure") e.value = "control";
    expect(score(w).wired).toBe(false);
    expect(score(w).class).toBe("single_arm");
  });
});

describe("agentArms", () => {
  it("counts each identity once in its first variant, quarantines switchers, and only counts conversions after exposure", () => {
    const rows: EventRow[] = [
      { event: "$flag_exposure", featureName: FLAG, identifier: "a", value: "control", ts: 10 },
      { event: "signup", featureName: null, identifier: "a", value: null, ts: 20 },
      { event: "$flag_exposure", featureName: FLAG, identifier: "b", value: "b", ts: 10 },
      { event: "signup", featureName: null, identifier: "b", value: null, ts: 5 },
      { event: "$flag_exposure", featureName: FLAG, identifier: "c", value: "control", ts: 10 },
      { event: "$flag_exposure", featureName: FLAG, identifier: "c", value: "b", ts: 11 },
    ];
    expect(agentArms(rows, FLAG, "signup")).toEqual({
      control: { n: 1, converted: 1 },
      b: { n: 1, converted: 0 },
    });
  });
});
