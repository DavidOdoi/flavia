import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/max-squat-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/max-squat-calculator",
  name: "Max Squat Calculator",
  title: "Max Squat Calculator – Estimate Your Squat 1RM.",
  description: "Use our free max squat calculator to estimate your one-rep max from weight and repetitions, compare formulas and explore squat strength percentages.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
