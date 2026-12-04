import { describe, expect, it } from "vitest";
import { chipotleArticle } from "../data/chipotle-article";
import { calculateMeal, chickenBowl, fiberLabel, guacamoleBowl, mealCsv, parseMeal, serializeMeal, steakBowl, type Meal } from "../data/chipotle-meal";
import { ingredients, ingredientsById } from "../data/chipotle-menu";

const empty: Meal = { type: "bowl", tacos: 3, selections: {} };
const select = (selections: Meal["selections"]): Meal => ({ ...empty, selections });

describe("Chipotle meal nutrition", () => {
  it.each<[string, Meal, number, number]>([
    ["empty bowl", empty, 0, 0],
    ["empty burrito", { ...empty, type: "burrito" }, 320, 8],
    ["salad greens", { ...empty, type: "salad" }, 15, 1],
    ["three soft taco tortillas", { ...empty, type: "soft-tacos" }, 240, 6],
    ["three crispy taco shells", { ...empty, type: "crispy-tacos" }, 210, 3],
    ["regular chicken", select({ chicken: 1 }), 180, 32],
    ["double chicken", select({ chicken: 2 }), 360, 64],
    ["half chicken", select({ chicken: 0.5 }), 90, 16],
    ["chicken and white rice", select({ chicken: 1, "white-rice": 1 }), 390, 36],
    ["half chicken and half steak", select({ chicken: 0.5, steak: 0.5 }), 165, 26.5],
    ["steak bowl", steakBowl, 330, 30],
    ["chicken bowl", chickenBowl, 570, 45],
    ["chicken bowl with guacamole", guacamoleBowl, 800, 47],
    ["chicken burrito", { ...chickenBowl, type: "burrito" }, 890, 53],
    ["chicken burrito with guacamole", { ...guacamoleBowl, type: "burrito" }, 1120, 55],
    ["regular chips and guacamole", select({ chips: 1, guacamole: 1 }), 770, 9],
    ["regular chips and side queso", select({ chips: 1, "side-queso": 1 }), 780, 17],
    ["half regular chips", select({ chips: 0.5 }), 270, 3.5],
  ])("calculates %s", (_name, meal, calories, protein) => {
    expect(calculateMeal(meal).totals).toMatchObject({ calories, protein });
  });

  it("matches the full nutrition panel and worked totals shown in the supplied article", () => {
    const result = calculateMeal(chickenBowl);
    expect(result.totals).toEqual({
      calories: 570, protein: 45, carbs: 72, fat: 12.5, fiber: 11, fiberTrace: 0, sodium: 1570,
    });
    expect(result.sodiumDv.toFixed(1)).toBe("68.3");
    const bowlRow = chipotleArticle.split("\n").find((line) => line.startsWith("| **Total calories**"));
    const publishedTotals = bowlRow?.match(/\*\*\d+\*\*/g)?.map((value) => Number(value.replaceAll("*", "")));
    const calculatedTotals = [steakBowl, chickenBowl, guacamoleBowl].map((meal) => calculateMeal(meal).totals.calories);
    expect(publishedTotals).toEqual(calculatedTotals);
  });

  it("uses distinct side sizes and only multiplies shells when changing taco count", () => {
    const sides = select({ "large-chips": 1, "large-queso": 1, cheese: 1, "sour-cream": 0.5 });
    expect(calculateMeal(sides).totals).toMatchObject({ calories: 1455, fiber: 11, fiberTrace: 1 });
    expect(calculateMeal({ ...select({ chicken: 1 }), type: "crispy-tacos", tacos: 2 }).totals.calories).toBe(320);
  });

  it("preserves fiber trace bounds and optional nutrients as unknown", () => {
    const result = calculateMeal({ ...select({ "large-queso": 0.5 }), type: "soft-tacos" });
    expect(fiberLabel(result.totals.fiber, result.totals.fiberTrace)).toBe("<3.5");
    expect(fiberLabel(7, 1)).toBe("7 to <8");
    expect(ingredientsById.get("chicken")?.nutrition.saturatedFat).toBeUndefined();
    expect(ingredientsById.get("chicken")?.nutrition.cholesterol).toBeUndefined();
    expect(ingredients).toHaveLength(29);
    expect(ingredientsById.size).toBe(29);
  });

  it("rejects unsupported or negative portions and ignores manual bases", () => {
    expect(calculateMeal(select({ chicken: -1, steak: Infinity, sofritas: 0.25, "burrito-tortilla": 1 })).rows).toEqual([]);
    expect(calculateMeal({ ...empty, type: "soft-tacos", tacos: -2 }).totals.calories).toBe(240);
  });

  it.each([null, "", "2,bowl,3", "1,quesadilla,3", "1,bowl,0", "1,bowl,9", "1,bowl,3,chicken:-1",
    "1,bowl,3,chicken:3", "1,bowl,3,chicken:0", "1,bowl,3,chicken:1,,steak:1", "1,bowl,3,chicken:1,chicken:2",
    "1,bowl,3,soft-tortilla:1", "1,bowl,3,new-item:1", "a".repeat(1025)])("rejects invalid share value %s", (value) => {
    expect(parseMeal(value)).toBeNull();
  });

  it("round trips a valid share URL value and uses engine totals for CSV", () => {
    const meal: Meal = { type: "soft-tacos", tacos: 4, selections: { chicken: 0.5, steak: 1.5, "large-chips": 1 } };
    expect(parseMeal(serializeMeal(meal))).toEqual(meal);
    expect(mealCsv(chickenBowl)).toContain('"Total (Burrito bowl)","","","570","45","72","12.5","11","1570"');
  });
});
