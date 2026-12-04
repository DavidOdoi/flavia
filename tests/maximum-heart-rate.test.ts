import { describe, expect, it } from "vitest";
import { maximumHeartRateChartAges, maximumHeartRateEstimates } from "../data/maximum-heart-rate";

describe("maximum heart rate formula comparison", () => {
  it.each([
    [18, 202, 195.4, 190.16], [20, 200, 194, 188.4], [25, 195, 190.5, 184],
    [30, 190, 187, 179.6], [35, 185, 183.5, 175.2], [40, 180, 180, 170.8],
    [45, 175, 176.5, 166.4], [50, 170, 173, 162], [60, 160, 166, 153.2],
    [70, 150, 159, 144.4], [80, 140, 152, 135.6], [100, 120, 138, 118],
  ])("uses all three formulas at age %s", (age, traditional, tanaka, gulati) => {
    const estimates = maximumHeartRateEstimates(age)!;
    expect(estimates.traditional).toBeCloseTo(traditional, 7);
    expect(estimates.tanaka).toBeCloseTo(tanaka, 7);
    expect(estimates.gulati).toBeCloseTo(gulati, 7);
  });

  it.each([17, 101, 35.5, NaN, Infinity])("rejects age %s", (age) => {
    expect(maximumHeartRateEstimates(age)).toBeNull();
  });

  it("inserts an eligible selected age without removing the five-year reference ages", () => {
    expect(maximumHeartRateChartAges(35)).toHaveLength(13);
    expect(maximumHeartRateChartAges(33)).toContain(33);
    expect(maximumHeartRateChartAges(100).at(-1)).toBe(100);
    expect(maximumHeartRateChartAges(17)[0]).toBe(20);
  });
});
