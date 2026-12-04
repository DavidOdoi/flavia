import { describe, expect, it } from "vitest";
import { caffeineFromConcentration, caffeinePerServing, caffeineSources, toMilligrams, toMilliliters, totalCaffeine } from "../data/caffeine";

const point = (mg: number) => ({ min: mg, max: mg });
const source = (id: string) => caffeineSources.find((item) => item.id === id)!.amount;

describe("caffeine entry calculations", () => {
  it("handles fractional, multiple, and zero servings", () => {
    expect(caffeinePerServing(point(100), 2)).toEqual(point(200));
    expect(caffeinePerServing(point(100), 0.5)).toEqual(point(50));
    expect(caffeinePerServing(source("coffee-fda"), 0.5)).toEqual({ min: 56.5, max: 123.5 });
    expect(caffeinePerServing(null, 0)).toEqual(point(0));
    expect(caffeinePerServing(point(0), 1)).toEqual(point(0));
  });

  it("converts concentration, serving volume, and label mass", () => {
    expect(caffeineFromConcentration(20, 250, "ml")).toEqual(point(50));
    expect(caffeineFromConcentration(15, 0.5, "l")).toEqual(point(75));
    expect(toMilliliters(12, "fl-oz")).toBeCloseTo(354.88235475, 8);
    expect(toMilligrams(0.16, "g")).toBe(160);
    expect(source("monster-original")).toEqual(point(160));
  });

  it("rejects invalid amounts, volumes, and quantities", () => {
    expect(() => caffeinePerServing(point(100), -1)).toThrow(RangeError);
    expect(() => caffeinePerServing({ min: 120, max: 100 }, 1)).toThrow(RangeError);
    expect(() => caffeinePerServing(point(Infinity), 1)).toThrow(RangeError);
    expect(() => caffeineFromConcentration(20, -3, "ml")).toThrow(RangeError);
    expect(() => toMilliliters(1, "oz" as "ml")).toThrow(RangeError);
  });
});

describe("daily caffeine totals", () => {
  it("preserves separate published minimum and maximum values", () => {
    expect(totalCaffeine([source("coffee-fda"), source("green-tea-fda")])).toEqual({ min: 150, max: 284, missing: 0 });
    expect(totalCaffeine([source("coffee-fda"), source("black-tea-fda")])).toEqual({ min: 184, max: 318, missing: 0 });
    expect(totalCaffeine([source("soft-drink-fda"), source("energy-drink-fda")])).toEqual({ min: 64, max: 329, missing: 0 });
  });

  it("keeps unknown caffeine separate from the known subtotal", () => {
    expect(totalCaffeine([])).toEqual({ ...point(0), missing: 0 });
    expect(totalCaffeine([point(100), point(40), point(35)])).toEqual({ ...point(175), missing: 0 });
    expect(totalCaffeine([point(100), null])).toEqual({ ...point(100), missing: 1 });
  });
});
