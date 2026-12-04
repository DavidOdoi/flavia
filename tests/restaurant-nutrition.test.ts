import { describe, expect, it } from "vitest";
import { chickFilAMenu } from "../data/chick-fil-a-menu";
import { mealTotal } from "../data/restaurant-nutrition";

describe("restaurant nutrition totals", () => {
  const grilled = chickFilAMenu.find(({ name }) => name === "8-count Grilled Nuggets")!;
  const fries = chickFilAMenu.find(({ name }) => name === "Medium Waffle Fries")!;
  const sandwich = chickFilAMenu.find(({ name }) => name === "Original Chicken Sandwich")!;

  it("sums separately published servings", () => {
    const meal = [{ item: grilled, quantity: 1 }, { item: fries, quantity: 1 }];
    expect(mealTotal(meal, "calories")).toMatchObject({ known: 550, complete: true });
    expect(mealTotal(meal, "sodium")).toMatchObject({ known: 680, complete: true });
  });

  it("labels an incomplete nutrient sum and retains the known subtotal", () => {
    const meal = [{ item: grilled, quantity: 2 }, { item: sandwich, quantity: 1 }];
    expect(mealTotal(meal, "calories")).toMatchObject({ known: 680, complete: true });
    expect(mealTotal(meal, "protein")).toEqual({ known: 50, complete: false, missing: [sandwich.name] });
  });
});

describe("Qdoba servings", () => {
  it("preserves the calories of each published guacamole size", async () => {
    const { qdobaMenu } = await import("../data/qdoba-menu");
    const small = qdobaMenu.find(({ name }) => name === "Hand Crafted Guacamole 2 oz")!;
    const large = qdobaMenu.find(({ name }) => name === "Hand Crafted Guacamole 4 oz")!;
    expect(large.nutrition.calories).toBe(170);
    expect(mealTotal([{ item: small, quantity: 2 }], "calories").known).toBe(160);
  });
});
