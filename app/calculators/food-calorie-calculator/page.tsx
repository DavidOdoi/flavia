import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/food-calorie-calculator-article";
import { Tool } from "./tool";
import "./food-calorie.css";

const details = {
  path: "/calculators/food-calorie-calculator",
  name: "Food Calorie Calculator",
  title: "Food Calorie Calculator – Calculate Calories & Macros.",
  description: "Use our free food calorie calculator to calculate calories, protein, carbs and fat in individual foods, ingredients and complete meals.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
