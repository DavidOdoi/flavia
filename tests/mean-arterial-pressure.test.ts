import { describe, expect, it } from "vitest";
import { estimateMeanArterialPressure, isSeverePressureReading } from "../data/mean-arterial-pressure";

describe("mean arterial and pulse pressure", () => {
  it.each([
    [90, 60, 70, 30], [100, 65, 76.6667, 35], [110, 70, 83.3333, 40], [120, 80, 93.3333, 40],
    [130, 80, 96.6667, 50], [140, 70, 93.3333, 70], [140, 90, 106.6667, 50], [150, 90, 110, 60],
    [160, 100, 120, 60], [125.5, 82.5, 96.8333, 43],
  ])("calculates %s/%s mmHg", (systolic, diastolic, mean, pulse) => {
    const result = estimateMeanArterialPressure(systolic, diastolic)!;
    expect(result.mean).toBeCloseTo(mean, 4);
    expect(result.pulse).toBe(pulse);
    expect(result.mean).toBeCloseTo(diastolic + pulse / 3, 10);
    expect(result.mean).toBeGreaterThan(diastolic);
    expect(result.mean).toBeLessThan(systolic);
  });

  it.each([[80, 120], [100, 100], [0, 0], [100, -2], [NaN, 80], [Infinity, 90], [401, 80]])
    ("rejects invalid inputs %s and %s", (systolic, diastolic) =>
      expect(estimateMeanArterialPressure(systolic, diastolic)).toBeNull());
});

describe("severe blood pressure guidance", () => {
  it.each([[181, 100], [160, 121], [500, 80], [181, NaN]])("triggers from either reading (%s/%s)", (systolic, diastolic) =>
    expect(isSeverePressureReading(systolic, diastolic)).toBe(true));

  it("uses strictly greater-than thresholds", () => {
    expect(isSeverePressureReading(180, 120)).toBe(false);
    expect(isSeverePressureReading(180.1, 120)).toBe(true);
  });
});
