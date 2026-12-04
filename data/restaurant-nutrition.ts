export const nutrients = [
  ["calories", "Calories", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrates", "g"],
  ["fat", "Total fat", "g"], ["sodium", "Sodium", "mg"], ["sugar", "Total sugar", "g"],
  ["fiber", "Dietary fiber", "g"], ["saturated", "Saturated fat", "g"], ["trans", "Trans fat", "g"],
  ["cholesterol", "Cholesterol", "mg"], ["addedSugar", "Added sugar", "g"], ["potassium", "Potassium", "mg"],
] as const;
export const caffeine = ["caffeine", "Caffeine", "mg"] as const;
export type Nutrient = (typeof nutrients[number] | typeof caffeine)[0];
export type MenuItem = {
  id: string;
  name: string;
  category: string;
  serving?: string;
  nutrition: Partial<Record<Nutrient, number>>;
};
export type Portion = { item: MenuItem; quantity: number };

export function mealTotal(portions: Portion[], nutrient: Nutrient) {
  let known = 0;
  let complete = true;
  const missing: string[] = [];
  for (const { item, quantity } of portions) {
    const amount = item.nutrition[nutrient];
    if (amount === undefined) {
      complete = false;
      missing.push(item.name);
    } else known += amount * quantity;
  }
  return { known, complete, missing };
}
