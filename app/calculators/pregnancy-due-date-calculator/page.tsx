import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/pregnancy-due-date-calculator-article";
import { Tool } from "./tool";
import "./pregnancy-due-date.css";

const details = {
  path: "/calculators/pregnancy-due-date-calculator",
  name: "Pregnancy Due Date Calculator",
  title: "Pregnancy Due Date Calculator – Estimate Your Due Date.",
  description: "Use our free pregnancy due date calculator to estimate your delivery date and pregnancy week based on your last period, conception date or ultrasound.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
