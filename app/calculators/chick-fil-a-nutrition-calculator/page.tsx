import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/chick-fil-a-nutrition-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/chick-fil-a-nutrition-calculator",
  name: "Chick-fil-A Nutrition Calculator",
  title: "Chick-fil-A Nutrition Calculator – Calories & Macros",
  description: "Use our free Chick-fil-A nutrition calculator to build your meal and estimate calories, protein, carbs, fat, sugar and sodium.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
