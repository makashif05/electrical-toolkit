// Voltage drop: same formulas as the web version
export function voltageDrop(
  phases: 1 | 3, V: number, I: number, L: number,
  R: number, X: number, pf: number, n: number,
) {
  // Refuse impossible inputs
  if (!(V > 0 && I >= 0 && L >= 0 && R >= 0 && X >= 0 && pf > 0 && pf <= 1)) return null;
  if (!(n >= 1 && Number.isInteger(n))) return null; // whole number of cables

  const f = phases === 3 ? Math.sqrt(3) : 2; // 2 = out and back
  const sin = Math.sin(Math.acos(pf));
  const drop = f * (I / n) * (L / 1000) * (R * pf + X * sin);
  return { drop, percent: (drop / V) * 100, loadVoltage: V - drop };
}