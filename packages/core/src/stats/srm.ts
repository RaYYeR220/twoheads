import { erfc } from "./normal.ts";

/**
 * Survival function of the chi-squared distribution for integer degrees of freedom,
 * via Q(1/2, y) = erfc(sqrt(y)), Q(1, y) = exp(-y) and Q(a+1, y) = Q(a, y) + y^a e^-y / Γ(a+1).
 */
export function chiSquareSurvival(statistic: number, df: number): number {
  if (!Number.isInteger(df) || df < 1) throw new RangeError(`df must be a positive integer, got ${df}`);
  if (statistic <= 0) return 1;
  const y = statistic / 2;
  let a: number;
  let survival: number;
  let term: number; // y^a e^-y / Γ(a+1)
  if (df % 2 === 1) {
    a = 0.5;
    survival = erfc(Math.sqrt(y));
    term = (Math.sqrt(y) * Math.exp(-y)) / (Math.sqrt(Math.PI) / 2);
  } else {
    a = 1;
    survival = Math.exp(-y);
    term = y * Math.exp(-y);
  }
  while (a + 1 <= df / 2) {
    survival += term;
    term *= y / (a + 1); // term(a + 1) = term(a) · y / (a + 1)
    a += 1;
  }
  return Math.min(1, Math.max(0, survival));
}

/**
 * Sample ratio mismatch: probability that random assignment alone drifts from the configured
 * split at least as much as observed. null when the question is meaningless.
 */
export function srmPValue(observed: number[], expectedShares: number[]): number | null {
  if (observed.length !== expectedShares.length)
    throw new RangeError("observed and expectedShares differ in length");
  const total = observed.reduce((s, x) => s + x, 0);
  if (observed.length < 2 || total === 0 || expectedShares.some((s) => s <= 0)) return null;
  let statistic = 0;
  for (let i = 0; i < observed.length; i++) {
    const expected = total * (expectedShares[i] as number);
    statistic += ((observed[i] as number) - expected) ** 2 / expected;
  }
  return chiSquareSurvival(statistic, observed.length - 1);
}
