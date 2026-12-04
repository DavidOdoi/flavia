import type { MenuItem } from "./restaurant-nutrition";

type Row = [string, number, number, number, number, number, number, number, number, number, number, number];

const servings: Row[] = [
  ["12-count Nuggets", 170, 380, 17, 3.5, 0, 125, 1820, 16, 0, 1, 40],
  ["30-count Nuggets", 425, 950, 43, 9, 0, 315, 4550, 41, 0, 4, 100],
  ["8-count Grilled Nuggets", 95, 130, 3, 0.5, 0, 85, 440, 1, 0, 1, 25],
  ["12-count Grilled Nuggets", 142, 200, 4.5, 1, 0, 130, 660, 2, 0, 1, 38],
  ["30-count Grilled Nuggets", 369, 510, 11, 3, 0, 335, 1710, 4, 1, 3, 98],
  ["Small Waffle Fries", 96, 320, 19, 3, 0, 0, 190, 35, 4, 1, 4],
  ["Medium Waffle Fries", 125, 420, 24, 4, 0, 0, 240, 45, 5, 1, 5],
  ["Large Waffle Fries", 179, 600, 35, 5, 0, 0, 340, 65, 7, 1, 7],
  ["Small Fruit Cup", 107, 60, 0, 0, 0, 0, 0, 14, 2, 11, 1],
  ["Medium Fruit Cup", 125, 70, 0, 0, 0, 0, 0, 16, 2, 12, 1],
  ["Large Fruit Cup", 215, 120, 0, 0, 0, 0, 0, 28, 4, 21, 1],
  ["Small Mac & Cheese", 136, 270, 17, 10, 0, 40, 710, 17, 2, 2, 12],
  ["Medium Mac & Cheese", 227, 450, 29, 16, 0, 70, 1190, 28, 3, 3, 20],
];

const calorieOnly: [string, number, string][] = [
  ["Original Chicken Sandwich", 420, "Sandwiches"],
  ["Spicy Chicken Sandwich", 450, "Sandwiches"],
  ["Deluxe Sandwich", 490, "Sandwiches"],
  ["Spicy Deluxe Sandwich", 540, "Sandwiches"],
  ["Grilled Chicken Sandwich", 390, "Sandwiches"],
  ["Grilled Chicken Club Sandwich", 520, "Sandwiches"],
  ["Cool Wrap", 660, "Wraps"],
  ["Nuggets (standard entrée listing)", 250, "Nuggets"],
  ["Chick-n-Strips (standard entrée listing)", 310, "Strips"],
];

export const chickFilAMenu: MenuItem[] = [
  ...servings.map(([name, grams, calories, fat, saturated, trans, cholesterol, sodium, carbs, fiber, sugar, protein], index) => ({
    id: `serving-${index}`, name, serving: `${grams} g`,
    category: name.includes("Nuggets") ? "Nuggets" : "Sides",
    nutrition: { calories, fat, saturated, trans, cholesterol, sodium, carbs, fiber, sugar, protein },
  })),
  ...calorieOnly.map(([name, calories, category], index) => ({
    id: `entree-${index}`, name, category, serving: "Standard listing · calories only", nutrition: { calories },
  })),
];
