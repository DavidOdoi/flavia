export const chipotleSource = {
  url: "https://www.chipotle.com/content/dam/chipotle/menu/nutrition/US-Nutrition-Facts-Paper-Menu-3-2025.pdf",
  version: "March 2025 U.S. nutrition guide",
  reviewDate: "December 4, 2026",
} as const;

export const fdaDailyValuesUrl = "https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels";

export const ingredientGroups = ["Protein", "Rice", "Beans", "Vegetables", "Salsa", "Toppings", "Sides", "Drinks"] as const;

type Group = (typeof ingredientGroups)[number];
type MealType = "bowl" | "burrito" | "salad" | "soft-tacos" | "crispy-tacos";

type PublishedNutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | { lessThan: number };
  sodium: number;
  saturatedFat?: number;
  sugars?: number;
  cholesterol?: number;
};

function ingredient(
  id: string,
  name: string,
  group: Group | "Base",
  quantity: number,
  unit: "oz" | "fl oz" | "piece",
  nutrition: PublishedNutrition,
  compatibility?: MealType,
) {
  return { id, name, group, serving: { quantity, unit }, nutrition, compatibility, source: chipotleSource };
}

export const ingredients = [
  ingredient("burrito-tortilla", "Burrito tortilla", "Base", 1, "piece", { calories: 320, protein: 8, carbs: 50, fat: 9, fiber: 3, sodium: 600 }, "burrito"),
  ingredient("soft-tortilla", "Soft taco tortilla", "Base", 1, "piece", { calories: 80, protein: 2, carbs: 13, fat: 2.5, fiber: { lessThan: 1 }, sodium: 160 }, "soft-tacos"),
  ingredient("crispy-shell", "Crispy taco shell", "Base", 1, "piece", { calories: 70, protein: 1, carbs: 10, fat: 3, fiber: 1, sodium: 0 }, "crispy-tacos"),
  ingredient("white-rice", "White rice", "Rice", 4, "oz", { calories: 210, protein: 4, carbs: 40, fat: 4, fiber: 1, sodium: 350 }),
  ingredient("brown-rice", "Brown rice", "Rice", 4, "oz", { calories: 210, protein: 4, carbs: 36, fat: 6, fiber: 2, sodium: 190 }),
  ingredient("black-beans", "Black beans", "Beans", 4, "oz", { calories: 130, protein: 8, carbs: 22, fat: 1.5, fiber: 7, sodium: 210 }),
  ingredient("pinto-beans", "Pinto beans", "Beans", 4, "oz", { calories: 130, protein: 8, carbs: 21, fat: 1.5, fiber: 8, sodium: 210 }),
  ingredient("chicken", "Chicken", "Protein", 4, "oz", { calories: 180, protein: 32, carbs: 0, fat: 7, fiber: 0, sodium: 310 }),
  ingredient("steak", "Steak", "Protein", 4, "oz", { calories: 150, protein: 21, carbs: 1, fat: 6, fiber: 1, sodium: 330 }),
  ingredient("barbacoa", "Barbacoa", "Protein", 4, "oz", { calories: 170, protein: 24, carbs: 2, fat: 7, fiber: 1, sodium: 530 }),
  ingredient("carnitas", "Carnitas", "Protein", 4, "oz", { calories: 210, protein: 23, carbs: 0, fat: 12, fiber: 0, sodium: 450 }),
  ingredient("sofritas", "Sofritas", "Protein", 4, "oz", { calories: 150, protein: 8, carbs: 9, fat: 10, fiber: 3, sodium: 560 }),
  ingredient("fajita-vegetables", "Fajita vegetables", "Vegetables", 2, "oz", { calories: 20, protein: 1, carbs: 5, fat: 0, fiber: 1, sodium: 150 }),
  ingredient("tomato-salsa", "Fresh tomato salsa", "Salsa", 4, "oz", { calories: 25, protein: 0, carbs: 4, fat: 0, fiber: 1, sodium: 550 }),
  ingredient("corn-salsa", "Corn salsa", "Salsa", 4, "oz", { calories: 80, protein: 3, carbs: 16, fat: 1.5, fiber: 3, sodium: 330 }),
  ingredient("green-salsa", "Green chili salsa", "Salsa", 2, "fl oz", { calories: 15, protein: 0, carbs: 4, fat: 0, fiber: 0, sodium: 260 }),
  ingredient("red-salsa", "Red chili salsa", "Salsa", 2, "fl oz", { calories: 30, protein: 0, carbs: 4, fat: 0, fiber: 1, sodium: 500 }),
  ingredient("cheese", "Cheese", "Toppings", 1, "oz", { calories: 110, protein: 6, carbs: 1, fat: 8, fiber: 0, sodium: 190 }),
  ingredient("sour-cream", "Sour cream", "Toppings", 2, "oz", { calories: 110, protein: 2, carbs: 2, fat: 9, fiber: 0, sodium: 30 }),
  ingredient("guacamole", "Guacamole", "Toppings", 4, "oz", { calories: 230, protein: 2, carbs: 8, fat: 22, fiber: 6, sodium: 370 }),
  ingredient("large-guacamole", "Large guacamole", "Sides", 8, "oz", { calories: 460, protein: 4, carbs: 16, fat: 44, fiber: 12, sodium: 740 }),
  ingredient("queso", "Queso Blanco topping", "Toppings", 2, "oz", { calories: 120, protein: 5, carbs: 4, fat: 9, fiber: 0, sodium: 250 }),
  ingredient("side-queso", "Queso Blanco side", "Sides", 4, "oz", { calories: 240, protein: 10, carbs: 7, fat: 18, fiber: 0, sodium: 490 }),
  ingredient("large-queso", "Large Queso Blanco side", "Sides", 8, "oz", { calories: 480, protein: 20, carbs: 14, fat: 37, fiber: { lessThan: 1 }, sodium: 980 }),
  ingredient("supergreens", "Supergreens salad mix", "Base", 3, "oz", { calories: 15, protein: 1, carbs: 3, fat: 0, fiber: 2, sodium: 15 }, "salad"),
  ingredient("lettuce", "Romaine lettuce", "Vegetables", 1, "oz", { calories: 5, protein: 0, carbs: 1, fat: 0, fiber: 1, sodium: 0 }),
  ingredient("chips", "Regular chips", "Sides", 4, "oz", { calories: 540, protein: 7, carbs: 73, fat: 25, fiber: 7, sodium: 390 }),
  ingredient("large-chips", "Large chips", "Sides", 6, "oz", { calories: 810, protein: 11, carbs: 110, fat: 38, fiber: 11, sodium: 590 }),
  ingredient("vinaigrette", "Honey vinaigrette", "Toppings", 2, "fl oz", { calories: 220, protein: 1, carbs: 18, fat: 16, fiber: 1, sodium: 850 }),
];

export const ingredientsById = new Map(ingredients.map((item) => [item.id, item]));

export const mealTypes = {
  bowl: { name: "Burrito bowl", base: null },
  burrito: { name: "Burrito", base: "burrito-tortilla" },
  salad: { name: "Salad", base: "supergreens" },
  "soft-tacos": { name: "Soft tacos", base: "soft-tortilla" },
  "crispy-tacos": { name: "Crispy tacos", base: "crispy-shell" },
} satisfies Record<MealType, { name: string; base: string | null }>;

export const dailyValues = { sodium: 2300, fiber: 28, fat: 78, carbs: 275 };

export function isTacoMeal(type: MealType) {
  return type === "soft-tacos" || type === "crispy-tacos";
}

export function servingLabel(item: (typeof ingredients)[number]) {
  return `${item.serving.quantity} ${item.serving.unit}`;
}
