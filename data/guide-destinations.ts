import type { Destination } from "./best-guides";

export const guideDestinations: Readonly<Record<string, Destination>> = {
  mealime: { official: "https://www.mealime.com/", merchant: "Mealime", country: "US" },
  "eat-this-much": { official: "https://www.eatthismuch.com/", merchant: "Eat This Much", country: "US" },
  "plan-to-eat": { official: "https://www.plantoeat.com/", merchant: "Plan to Eat", country: "US" },
  paprika: { official: "https://www.paprikaapp.com/", merchant: "Paprika Recipe Manager", country: "US" },
  "samsung-food": { official: "https://samsungfood.com/", merchant: "Samsung Food", country: "US" },
};
