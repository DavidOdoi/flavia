import type { MenuItem } from "./restaurant-nutrition";

export const dunkinNutritionGuide = "https://www.dunkindonuts.com/nutrition/?redirect=false";

// These examples are from the supplied menu brief. Serving sizes and full profiles need the current guide.
const examples: [id: string, name: string, category: string, calories: number][] = [
  ["iced-americano", "Iced Americano", "Espresso", 10],
  ["cold-brew-cold-foam", "Cold Brew with Cold Foam", "Cold brew", 90],
  ["iced-macchiato", "Iced Macchiato", "Espresso", 120],
  ["dunkin-refreshers", "Dunkin Refreshers", "Refreshers", 130],
  ["lemonade-refreshers", "Dunkin Lemonade Refreshers", "Refreshers", 230],
  ["sparkling-refreshers", "Dunkin Sparkling Refreshers", "Refreshers", 130],
  ["light-refreshers", "Light Dunkin Refreshers", "Refreshers", 70],
  ["daydream-refreshers", "Daydream Refreshers", "Refreshers", 290],
  ["iced-matcha", "Iced Matcha Latte", "Matcha and chai", 250],
  ["iced-chai", "Iced Chai Latte", "Matcha and chai", 290],
  ["cookie-butter-cloud", "Cookie Butter Cloud Latte", "Featured drinks · availability varies", 280],
  ["sugar-cookie-milk", "Sugar Cookie Milk Iced Latte", "Featured drinks · availability varies", 290],
  ["sugar-cookie-cloud", "Sugar Cookie Cloud Latte", "Featured drinks · availability varies", 360],
  ["raspberry-sugar-cookie-cloud", "Raspberry Sugar Cookie Cloud Latte", "Featured drinks · availability varies", 370],
  ["toasted-white-chocolate-cloud", "Toasted White Chocolate Cloud Latte", "Featured drinks · availability varies", 300],
];

export const dunkinMenu: MenuItem[] = examples.map(([id, name, category, calories]) => ({
  id, name, category, serving: "Menu listing · size unconfirmed", nutrition: { calories },
}));
