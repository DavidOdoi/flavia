import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/implantation-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/implantation-calculator",
  name: "Implantation Calculator",
  title: "Implantation Calculator – Estimate Your Implantation Date",
  description: "Use our free implantation calculator to estimate your possible implantation date range based on your ovulation date or menstrual cycle.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
