import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/steps-to-calories-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/steps-to-calories-calculator",
  name: "Steps to Calories Calculator",
  title: "Steps to Calories Calculator – Estimate Calories Burned",
  description: "Use our free steps to calories calculator to estimate calories burned while walking based on your steps, weight, walking speed and step length.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
