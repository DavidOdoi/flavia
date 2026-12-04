import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/vo2-max-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/vo2-max-calculator",
  name: "VO2 Max Calculator",
  title: "VO2 Max Calculator – Estimate Your Aerobic Fitness",
  description: "Use our free VO2 max calculator to estimate aerobic fitness using heart rate, the Rockport walking test or the Cooper 12-minute run test.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
