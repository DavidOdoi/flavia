import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/bmi-calculator-for-seniors-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/bmi-calculator-for-seniors",
  name: "BMI Calculator for Seniors",
  title: "BMI Calculator for Seniors – Free BMI Tool for Older Adults",
  description: "Use our free BMI calculator for seniors to calculate body mass index and understand what BMI means for adults aged 65 and older.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
