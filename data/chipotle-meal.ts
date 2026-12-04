import { dailyValues, ingredients, ingredientsById, isTacoMeal, mealTypes, servingLabel } from "./chipotle-menu";

export const portions = new Map([
  [0, "None"], [0.5, "Light · ½ serving"], [1, "Regular · 1 serving"],
  [1.5, "Extra · 1½ servings"], [2, "Double · 2 servings"],
]);

export const tacoCounts = [1, 2, 3, 4, 5, 6];

export type Meal = {
  type: keyof typeof mealTypes;
  tacos: number;
  selections: Record<string, number>;
};

export const chickenBowl: Meal = {
  type: "bowl",
  tacos: 3,
  selections: { chicken: 1, "white-rice": 1, "black-beans": 1, "fajita-vegetables": 1, "tomato-salsa": 1, lettuce: 1 },
};

export const steakBowl: Meal = {
  ...chickenBowl,
  selections: { steak: 1, "black-beans": 1, "fajita-vegetables": 1, "tomato-salsa": 1, lettuce: 1 },
};

export const guacamoleBowl: Meal = {
  ...chickenBowl,
  selections: { ...chickenBowl.selections, guacamole: 1 },
};

export const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function fiberLabel(low: number, trace: number) {
  if (!trace) return number.format(low);
  const upper = number.format(Math.ceil((low + trace) * 100) / 100);
  const lower = number.format(Math.floor(low * 100) / 100);
  return low === 0 ? `<${upper}` : `${lower} to <${upper}`;
}

export function calculateMeal(meal: Meal) {
  const base = mealTypes[meal.type]?.base;
  const rows = ingredients.flatMap((item) => {
    const selected = meal.selections[item.id];
    const multiplier = item.group === "Base"
      ? (item.id === base ? (isTacoMeal(meal.type) ? (tacoCounts.includes(meal.tacos) ? meal.tacos : 3) : 1) : 0)
      : (portions.has(selected) ? selected : 0);
    if (!multiplier) return [];

    const { calories, protein, carbs, fat, fiber, sodium } = item.nutrition;
    return [{
      item, multiplier,
      calories: calories * multiplier, protein: protein * multiplier, carbs: carbs * multiplier,
      fat: fat * multiplier, fiber: typeof fiber === "number" ? fiber * multiplier : 0,
      fiberTrace: typeof fiber === "number" ? 0 : fiber.lessThan * multiplier, sodium: sodium * multiplier,
    }];
  });

  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, fiberTrace: 0, sodium: 0 };
  for (const row of rows) {
    for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key] += row[key];
  }

  return { rows, totals, sodiumDv: totals.sodium / dailyValues.sodium * 100 };
}

export function serializeMeal(meal: Meal) {
  const { rows } = calculateMeal(meal);
  const selections = rows.filter(({ item }) => item.group !== "Base");
  return [
    "1", meal.type, String(isTacoMeal(meal.type) && tacoCounts.includes(meal.tacos) ? meal.tacos : 3),
    ...selections.map(({ item, multiplier }) => `${item.id}:${multiplier}`),
  ].join(",");
}

export function parseMeal(serialized: string | null): Meal | null {
  if (!serialized || serialized.length > 1024) return null;
  const [version, type, count, ...pairs] = serialized.split(",");
  if (version !== "1" || !Object.hasOwn(mealTypes, type) || !/^[1-6]$/.test(count)) return null;

  const selections: Meal["selections"] = {};
  for (const pair of pairs) {
    const [id, raw, ...remainder] = pair.split(":");
    const item = ingredientsById.get(id);
    if (!item || item.group === "Base" || raw === undefined || remainder.length || Object.hasOwn(selections, id)) return null;
    const multiplier = Number(raw);
    if (!portions.has(multiplier) || multiplier === 0 || String(multiplier) !== raw) return null;
    selections[id] = multiplier;
  }
  return { type: type as Meal["type"], tacos: Number(count), selections };
}

export function mealCsv(meal: Meal) {
  const { rows, totals, sodiumDv } = calculateMeal(meal);
  const lines = [
    ["Ingredient", "Published serving", "Servings", "Calories (kcal)", "Protein (g)", "Carbs (g)", "Fat (g)", "Fiber (g)", "Sodium (mg)"],
    ...rows.map((row) => [
      row.item.name, servingLabel(row.item), row.multiplier, row.calories, row.protein, row.carbs,
      row.fat, fiberLabel(row.fiber, row.fiberTrace), row.sodium,
    ]),
    [`Total (${mealTypes[meal.type].name})`, "", "", totals.calories, totals.protein, totals.carbs,
      totals.fat, fiberLabel(totals.fiber, totals.fiberTrace), totals.sodium],
    ["Sodium Daily Value (%)", sodiumDv.toFixed(1)],
  ];
  return lines.map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\r\n");
}
