import { describe, expect, it } from "vitest";
import {
  compareToControl,
  isDecided,
  isDisplayable,
  normalCdf,
  requiredPerArm,
  srmPValue,
} from "../src/stats/index.ts";

const occ = (n: number, conversions: number) => ({ n, sum: conversions, sumSquares: conversions });

describe("normalCdf", () => {
  it("matches standard values", () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 10);
    expect(normalCdf(1.959963984540054)).toBeCloseTo(0.975, 6);
    expect(normalCdf(-3)).toBeCloseTo(0.0013499, 6);
  });
});

describe("compareToControl (same model as the experiment engine)", () => {
  it("reproduces the dashboard numbers of a run with a baked-in 0.25 vs 0.35 traffic script", () => {
    const inf = compareToControl(occ(159, 44), occ(141, 63));
    expect(inf).not.toBeNull();
    expect(inf?.lift).toBeCloseTo(0.6146034816247582, 6);
    expect(inf?.ciLow).toBeCloseTo(0.11039844887898131, 6);
    expect(inf?.ciHigh).toBeCloseTo(1.118808514370535, 6);
    expect(inf?.chanceToWin).toBeCloseTo(0.9915553504137968, 6);
    expect(isDecided(inf!)).toBe(true);
  });

  it("reproduces the dashboard numbers of the identical-arms run", () => {
    const inf = compareToControl(occ(161, 38), occ(139, 62));
    expect(inf?.lift).toBeCloseTo(0.89, 2);
    expect(inf?.ciLow).toBeCloseTo(0.257, 2);
    expect(inf?.ciHigh).toBeCloseTo(1.523, 2);
    expect(inf?.chanceToWin).toBeCloseTo(0.997, 3);
  });

  it("is undecided for equal arms", () => {
    const inf = compareToControl(occ(150, 45), occ(150, 45));
    expect(inf?.lift).toBe(0);
    expect(inf?.chanceToWin).toBeCloseTo(0.5, 10);
    expect(isDecided(inf!)).toBe(false);
  });

  it("returns null when inference is undefined", () => {
    expect(compareToControl(occ(150, 0), occ(150, 10))).toBeNull();
    expect(compareToControl(occ(1, 1), occ(150, 10))).toBeNull();
  });

  it("is exact when there is no spread", () => {
    const inf = compareToControl({ n: 10, sum: 10, sumSquares: 10 }, { n: 10, sum: 10, sumSquares: 10 });
    expect(inf).toEqual({ lift: 0, ciLow: 0, ciHigh: 0, chanceToWin: 0.5 });
  });
});

describe("isDisplayable", () => {
  it("needs 50 identities per arm and 5 conversions for occurrence metrics", () => {
    expect(isDisplayable([occ(50, 5), occ(50, 5)], true)).toBe(true);
    expect(isDisplayable([occ(49, 5), occ(50, 5)], true)).toBe(false);
    expect(isDisplayable([occ(50, 4), occ(50, 5)], true)).toBe(false);
    expect(isDisplayable([occ(50, 0), occ(50, 0)], false)).toBe(true);
  });
});

describe("srmPValue", () => {
  it("is 0.2987 for 159/141 on a 50/50 split", () => {
    expect(srmPValue([159, 141], [0.5, 0.5])).toBeCloseTo(0.2987, 3);
  });
  it("is 1 for a perfect split", () => {
    expect(srmPValue([500, 500], [0.5, 0.5])).toBe(1);
    expect(srmPValue([100, 100, 100], [1 / 3, 1 / 3, 1 / 3])).toBeCloseTo(1, 10);
  });
  it("is tiny for a broken split", () => {
    expect(srmPValue([600, 400], [0.5, 0.5])).toBeLessThan(1e-9);
  });
  it("handles even degrees of freedom", () => {
    expect(srmPValue([120, 100, 80], [1 / 3, 1 / 3, 1 / 3])).toBeCloseTo(0.0183156, 5);
  });
  it("is null when the question is meaningless", () => {
    expect(srmPValue([10], [1])).toBeNull();
    expect(srmPValue([0, 0], [0.5, 0.5])).toBeNull();
    expect(srmPValue([5, 5], [1, 0])).toBeNull();
  });
});

describe("requiredPerArm", () => {
  it("sizes a 20% relative lift on a 30% baseline", () => {
    const n = requiredPerArm(0.3, 0.2);
    expect(n).toBeGreaterThanOrEqual(800);
    expect(n).toBeLessThanOrEqual(1000);
  });
});
