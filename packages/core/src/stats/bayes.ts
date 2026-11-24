import { normalCdf } from "./normal.ts";

/** Running totals for one arm: n identities, sum of per-identity values, sum of their squares. */
export interface VariantStats {
  n: number;
  sum: number;
  sumSquares: number;
}

export interface Inference {
  /** Relative change vs control, 0.12 = +12%. */
  lift: number;
  ciLow: number;
  ciHigh: number;
  /** Probability (0–1) that the treatment beats control. */
  chanceToWin: number;
}

const Z_95 = 1.959963984540054;

const mean = (s: VariantStats) => s.sum / s.n;
const variance = (s: VariantStats) => Math.max(0, (s.sumSquares - s.sum ** 2 / s.n) / (s.n - 1));

/**
 * Treatment vs control with the same model the Flagsmith experiment engine uses:
 * relative lift, delta-method standard error, normal posterior with a flat prior.
 */
export function compareToControl(control: VariantStats, treatment: VariantStats): Inference | null {
  if (control.n < 2 || treatment.n < 2 || mean(control) <= 0) return null;
  const cMean = mean(control);
  const tMean = mean(treatment);
  const lift = (tMean - cMean) / cMean;
  const v =
    variance(treatment) / (treatment.n * cMean ** 2) +
    (tMean ** 2 * variance(control)) / (control.n * cMean ** 4);
  const se = Math.sqrt(v);
  if (se === 0) {
    const certainty = lift === 0 ? 0.5 : lift > 0 ? 1 : 0;
    return { lift, ciLow: lift, ciHigh: lift, chanceToWin: certainty };
  }
  return { lift, ciLow: lift - Z_95 * se, ciHigh: lift + Z_95 * se, chanceToWin: normalCdf(lift / se) };
}

/** The dashboard calls a variant winning above 95% and losing below 5%. */
export function isDecided(inf: Inference): boolean {
  return inf.chanceToWin >= 0.95 || inf.chanceToWin <= 0.05;
}

/** The dashboard keeps "collecting data" until every arm has 50 identities (and 5 conversions for occurrence metrics). */
export function isDisplayable(arms: VariantStats[], occurrence: boolean): boolean {
  return arms.length >= 2 && arms.every((a) => a.n >= 50 && (!occurrence || a.sum >= 5));
}
