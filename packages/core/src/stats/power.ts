import { normalQuantile } from "./normal.ts";

/** Identities per arm to detect a relative lift on a conversion rate (two-sided, pooled variance under H0). */
export function requiredPerArm(
  baselineRate: number,
  relativeLift: number,
  alpha = 0.05,
  power = 0.8,
): number {
  if (baselineRate <= 0 || baselineRate >= 1) throw new RangeError("baselineRate must be in (0, 1)");
  const p1 = baselineRate;
  const p2 = baselineRate * (1 + relativeLift);
  if (p2 <= 0 || p2 >= 1 || p2 === p1) throw new RangeError("relativeLift gives an invalid treatment rate");
  const pBar = (p1 + p2) / 2;
  const zA = normalQuantile(1 - alpha / 2);
  const zB = normalQuantile(power);
  const n =
    (zA * Math.sqrt(2 * pBar * (1 - pBar)) + zB * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 /
    (p2 - p1) ** 2;
  return Math.ceil(n);
}
