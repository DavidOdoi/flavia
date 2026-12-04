import { describe, expect, it } from "vitest";
import { adultBmi, adultBmiCategory, bmiDecimals } from "../data/senior-bmi";

describe("adult BMI for seniors", () => {
  it("uses the standard metric formula", () => {
    expect(adultBmi(70, 165)).toBeCloseTo(25.711662, 6);
  });

  it.each([
    [18.4999, "Underweight"], [18.5, "Healthy weight"], [24.9999, "Healthy weight"], [25, "Overweight"],
    [29.9999, "Overweight"], [30, "Class 1 obesity"], [34.9999, "Class 1 obesity"], [35, "Class 2 obesity"],
    [39.9999, "Class 2 obesity"], [40, "Class 3 obesity"],
  ] as const)("assigns %s before display rounding", (value, category) => {
    expect(adultBmiCategory(value)).toBe(category);
    expect(adultBmiCategory(Number(value.toFixed(bmiDecimals(value))))).toBe(category);
  });
});
