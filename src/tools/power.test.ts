import { expect, test } from "@jest/globals";
import { power } from "./power";

test("worked example: three-phase, 600 V, 100 A, pf 0.8", () => {
  const result = power(3, 600, 100, 0.8)!;
  expect(result.S).toBeCloseTo(103.92, 2);
  expect(result.P).toBeCloseTo(83.14, 2);
  expect(result.Q).toBeCloseTo(62.35, 2);
});

test("a power factor above 1 gives no answer", () => {
  expect(power(3, 600, 100, 1.2)).toBeNull();
});