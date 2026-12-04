import { describe, expect, it } from "vitest";
import { foodGrams, recipeMultiplier, scaleNutrients, sumNutrient } from "../data/food-nutrition";

describe("food serving and recipe calculations", () => {
  it.each([[160, 150, 240], [130, 200, 260], [250, 50, 125], [89, 120, 106.8], [200, 0, 0], [180, 250, 450]])
    ("scales %s kcal per 100 g to %s g", (calories, grams, expected) => {
      expect(scaleNutrients({ calories: { value: calories } }, grams / 100).calories?.value).toBeCloseTo(expected);
    });

  it("scales each macronutrient without intermediate rounding", () => {
    expect(scaleNutrients({ protein: { value: 20 }, carbs: { value: 30 }, fat: { value: 10 } }, 1.5))
      .toMatchObject({ protein: { value: 30 }, carbs: { value: 45 }, fat: { value: 15 } });
  });

  it("distinguishes unknown, below-limit, known zero, and known subtotals", () => {
    const total = sumNutrient([
      { name: "Published", nutrients: { protein: { value: 20 } } },
      { name: "Zero", nutrients: { protein: { value: 0 } } },
      { name: "Missing", nutrients: {} },
      { name: "Below threshold", nutrients: scaleNutrients({ protein: { value: null, below: 1 } }, 0.5) },
    ], "protein");
    expect(total).toEqual({ known: 20, missing: ["Missing"], below: ["Below threshold"] });
  });

  it("uses food-specific portion weights and exact mass conversions", () => {
    expect(foodGrams(2, { id: 1, amount: 1, grams: 150, label: "Cup" })).toBe(300);
    expect(foodGrams(1, "lb")).toBe(453.59237);
    expect(foodGrams(1, "oz")).toBe(28.349523125);
    expect(() => foodGrams(1, "cup" as "g")).toThrow();
    expect(() => foodGrams(-1, "g")).toThrow();
  });

  it("calculates both recipe bases and labeled servings", () => {
    const food = [195, 250, 60, 120, 35].map((value) => ({ name: "Ingredient", nutrients: { calories: { value } } }));
    expect(sumNutrient(food, "calories").known * recipeMultiplier("servings", 2)).toBe(330);
    expect(1800 * recipeMultiplier("servings", 6)).toBeCloseTo(300);
    expect(1800 * recipeMultiplier("finished-weight", 900)).toBeCloseTo(200);
    expect(scaleNutrients({ calories: { value: 220 } }, 0.5).calories?.value).toBe(110);
    expect(() => recipeMultiplier("servings", 0)).toThrow();
    expect(() => recipeMultiplier("finished-weight", -4)).toThrow();
  });
});
