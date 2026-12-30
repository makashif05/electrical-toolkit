import { expect, test } from "@jest/globals";
import { voltageDrop } from "./voltageDrop";

test("worked example: 600 V, 100 A, 150 m, pf 0.9", () => {
  const result = voltageDrop(3, 600, 100, 150, 0.32, 0.08, 0.9, 1)!;
  expect(result.drop).toBeCloseTo(8.39, 2);
  expect(result.percent).toBeCloseTo(1.4, 2);
  expect(result.loadVoltage).toBeCloseTo(591.61, 2);
});

test("half a cable gives no answer", () => {
  expect(voltageDrop(3, 600, 100, 150, 0.32, 0.08, 0.9, 1.5)).toBeNull();
});