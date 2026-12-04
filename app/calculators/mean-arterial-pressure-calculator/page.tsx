import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/mean-arterial-pressure-calculator-article";
import { Tool } from "./tool";
import "./mean-arterial-pressure.css";

const details = {
  path: "/calculators/mean-arterial-pressure-calculator",
  name: "Mean Arterial Pressure Calculator",
  title: "Mean Arterial Pressure Calculator – Calculate MAP.",
  description: "Use our free mean arterial pressure calculator to estimate MAP from systolic and diastolic blood pressure and understand your calculation.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
