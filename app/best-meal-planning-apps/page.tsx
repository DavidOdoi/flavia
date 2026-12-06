import { BestGuideTemplate, bestGuideMetadata } from "@/components/best-guide/best-guide-template";
import { mealPlanningGuide } from "@/data/meal-planning-guide";

export const metadata = bestGuideMetadata(mealPlanningGuide);

export default function BestMealPlanningApps() {
  return <BestGuideTemplate guide={mealPlanningGuide} />;
}
