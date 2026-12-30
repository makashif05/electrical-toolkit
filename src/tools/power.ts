// Power calculator: same formulas as the web version
export function power(phases: 1 | 3, V: number, I: number, pf: number) {
  // Refuse impossible inputs (written so that blank values fail too)
  if (!(V > 0 && I >= 0 && pf > 0 && pf <= 1)) return null;

  const k = phases === 3 ? Math.sqrt(3) : 1;
  const S = (k * V * I) / 1000; // apparent power, kVA
  const P = S * pf; // real power, kW
  const Q = S * Math.sin(Math.acos(pf)); // reactive power, kVAR
  return { S, P, Q };
}