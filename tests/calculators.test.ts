import { describe, expect, it } from "vitest";
import {
  CALCULATORS,
  getCalculatorBySlug,
  getDefaultValues,
  validateCalculatorInputs,
} from "../data/calculators";

describe("Flavia Wellness Calculators", () => {
  it("registers TDEE, Macro, BMI, and 1RM calculators with result breakdowns", () => {
    const slugs = CALCULATORS.map((c) => c.slug);
    expect(slugs).toEqual(["tdee", "macro", "bmi", "1rm"]);

    for (const calc of CALCULATORS) {
      const defaults = getDefaultValues(calc, "imperial");
      const result = calc.calculate(defaults, "imperial");
      expect(result.breakdown.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("computes accurate TDEE in metric units using Mifflin-St Jeor", () => {
    const tdee = getCalculatorBySlug("tdee");
    expect(tdee).toBeDefined();
    const res = tdee!.calculate(
      { sex: "male", age: "30", weight: "80", height: "180", activity: "1.55" },
      "metric",
    );
    // BMR = 10*80 + 6.25*180 - 5*30 + 5 = 1780; TDEE = 1780 * 1.55 = 2759
    expect(res.primaryValue).toBe("2,759");
  });

  it("computes accurate BMI and category in metric units", () => {
    const bmi = getCalculatorBySlug("bmi");
    expect(bmi).toBeDefined();
    const res = bmi!.calculate({ weight: "70", height: "175" }, "metric");
    expect(res.primaryValue).toBe("22.9");
    expect(res.primaryUnit).toBe("Healthy Weight");
  });

  it("computes 1RM safely for 1 rep and multi-rep sets", () => {
    const oneRm = getCalculatorBySlug("1rm");
    expect(oneRm).toBeDefined();
    expect(oneRm!.calculate({ weight: "200", reps: "1" }, "imperial").primaryValue).toBe("200");
    // Epley (162) + Brzycki (156.77) averaged = 159.39 -> 159
    expect(oneRm!.calculate({ weight: "135", reps: "6" }, "imperial").primaryValue).toBe("159");
  });

  it("rejects empty, negative, and out-of-range inputs", () => {
    const bmi = getCalculatorBySlug("bmi")!;
    const errors = validateCalculatorInputs(bmi, { weight: "", height: "-10" }, "metric");
    expect(errors["weight"]).toBeDefined();
    expect(errors["height"]).toBeDefined();
  });
});
