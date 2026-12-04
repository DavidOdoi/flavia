import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/maximum-heart-rate-calculator-article";
import { Tool } from "./tool";
import "./maximum-heart-rate.css";

const details = {
  path: "/calculators/maximum-heart-rate-calculator",
  name: "Maximum Heart Rate Calculator",
  title: "Maximum Heart Rate Calculator – Estimate Max HR by Age.",
  description: "Use our free maximum heart rate calculator to estimate your max heart rate by age, compare established formulas and understand your results.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
