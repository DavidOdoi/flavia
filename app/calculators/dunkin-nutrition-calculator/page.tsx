import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/dunkin-nutrition-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/dunkin-nutrition-calculator",
  name: "Dunkin Nutrition Calculator",
  title: "Dunkin Nutrition Calculator – Calories & Macros",
  description: "Use our free Dunkin nutrition calculator to estimate calories, protein, carbs, sugar, fat and caffeine in your favorite drinks and food.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
