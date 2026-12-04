import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/dots-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/dots-calculator",
  name: "DOTS Calculator",
  title: "DOTS Calculator – Free Powerlifting Score Calculator",
  description: "Use our free DOTS calculator to calculate your powerlifting score using body weight, squat, bench press and deadlift totals.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
