import { RestaurantBuilder } from "@/components/restaurant-builder";
import { chickFilAMenu } from "@/data/chick-fil-a-menu";

export function Tool() {
  return <RestaurantBuilder menu={chickFilAMenu} source="https://www.chick-fil-a.com/nutrition-allergens"
    note="This builder covers selected U.S. menu items. It uses standard servings and does not calculate ingredient substitutions. For allergies, use Chick-fil-A’s current guidance." />;
}
