import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/qdoba-nutrition-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/qdoba-nutrition-calculator",
  name: "Qdoba Nutrition Calculator",
  title: "Qdoba Nutrition Calculator – Calories & Macros",
  description: "Use our free Qdoba nutrition calculator to build your burrito, bowl or tacos and calculate calories, protein, carbs, fat and sodium.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
