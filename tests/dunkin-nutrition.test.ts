import { describe, expect, it } from "vitest";
import { dunkinMenu } from "../data/dunkin-menu";
import { mealTotal } from "../data/restaurant-nutrition";

describe("Dunkin menu-calorie draft", () => {
  const americano = dunkinMenu.find(({ id }) => id === "iced-americano")!;
  const matcha = dunkinMenu.find(({ id }) => id === "iced-matcha")!;

  it("sums the menu examples by item and quantity", () => {
    expect(mealTotal([{ item: americano, quantity: 2 }], "calories")).toMatchObject({ known: 20, complete: true });
    expect(mealTotal([{ item: americano, quantity: 1 }, { item: matcha, quantity: 1 }], "calories")).toMatchObject({ known: 260, complete: true });
  });

  it("marks caffeine and other unsupplied values incomplete", () => {
    const order = [{ item: americano, quantity: 1 }];
    for (const metric of ["caffeine", "sugar", "protein"] as const) {
      expect(mealTotal(order, metric)).toEqual({ known: 0, complete: false, missing: ["Iced Americano"] });
    }
  });
});
