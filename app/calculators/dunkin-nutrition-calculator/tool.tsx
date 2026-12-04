import { RestaurantBuilder } from "@/components/restaurant-builder";
import { dunkinMenu, dunkinNutritionGuide } from "@/data/dunkin-menu";

export function Tool() {
  return <RestaurantBuilder menu={dunkinMenu} source={dunkinNutritionGuide} includeCaffeine
    notice="Draft preview. The example drinks use menu-listed calories. Serving sizes, full nutrition, caffeine, and customizations are pending the current U.S. nutrition guide."
    note="Flavia Wellness is independent of Dunkin. Open the official nutrition and allergen information for current product details, including cross-contact guidance." />;
}
