export const foodNutrients = [
  ["calories", "Calories", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrates", "g"], ["fat", "Total fat", "g"],
  ["fiber", "Dietary fiber", "g"], ["sugar", "Total sugar", "g"], ["addedSugar", "Added sugar", "g"],
  ["saturated", "Saturated fat", "g"], ["sodium", "Sodium", "mg"], ["potassium", "Potassium", "mg"],
  ["calcium", "Calcium", "mg"], ["iron", "Iron", "mg"],
] as const;

export type FoodNutrient = typeof foodNutrients[number][0];
export type NutrientValue = { value: number | null; below?: number; nutrientId?: number };
export type FoodValues = Partial<Record<FoodNutrient, NutrientValue>>;
export type FoodPortion = { id: number; amount: number; grams: number; label: string };
export type FoodRecord = {
  id: number;
  name: string;
  brand: string | null;
  category: string | null;
  dataType: string;
  preparation: string | null;
  release: string;
  source: string;
  archive: string;
  energyBasis?: string;
  nutrients: FoodValues;
  portions: FoodPortion[];
};

export const massUnits = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 } as const;
export type MassUnit = keyof typeof massUnits;

function nonnegative(value: number) {
  return Number.isFinite(value) && value >= 0;
}

export function foodGrams(quantity: number, unit: MassUnit | FoodPortion) {
  const multiplier = typeof unit === "string" ? massUnits[unit] : unit.grams / unit.amount;
  if (!nonnegative(quantity) || !Number.isFinite(multiplier) || multiplier <= 0) throw new RangeError("Enter a supported quantity and unit.");
  const grams = quantity * multiplier;
  if (!Number.isFinite(grams)) throw new RangeError("Enter a smaller quantity.");
  return grams;
}

export function scaleNutrients(nutrients: FoodValues, multiplier: number): FoodValues {
  if (!nonnegative(multiplier)) throw new RangeError("Enter a valid quantity.");
  return Object.fromEntries(foodNutrients.map(([key]) => {
    if (multiplier === 0) return [key, { value: 0 }];
    const nutrient = nutrients[key];
    if (!nutrient) return [key, { value: null }];
    const scaled = nutrient.value === null ? null : nutrient.value * multiplier;
    if (nutrient.value !== null && (!nonnegative(nutrient.value) || !Number.isFinite(scaled))) {
      throw new RangeError("Check the food nutrient values and quantity.");
    }
    const below = nutrient.below !== undefined ? nutrient.below * multiplier : undefined;
    if (below !== undefined && !nonnegative(below)) throw new RangeError("Check the nutrient measurement limit.");
    return [key, { ...nutrient, value: scaled, below }];
  }));
}

export function sumNutrient(portions: { name: string; nutrients: FoodValues }[], key: FoodNutrient) {
  let known = 0;
  const missing: string[] = [];
  const below: string[] = [];
  for (const portion of portions) {
    const nutrient = portion.nutrients[key];
    if (nutrient?.value !== null && nutrient?.value !== undefined) known += nutrient.value;
    else if (nutrient?.below !== undefined) below.push(portion.name);
    else missing.push(portion.name);
  }
  return { known, missing, below };
}

export function recipeMultiplier(basis: "servings" | "finished-weight", amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new RangeError("Enter a value above zero.");
  const factor = (basis === "servings" ? 1 : 100) / amount;
  if (!Number.isFinite(factor)) throw new RangeError("Enter a larger value.");
  return factor;
}
