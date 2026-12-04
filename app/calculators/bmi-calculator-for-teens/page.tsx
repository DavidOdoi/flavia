import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/bmi-calculator-for-teens-article";
import { cdcCalculatorUrl, Tool } from "./tool";

const details = {
  externalCalculator: cdcCalculatorUrl,
  path: "/calculators/bmi-calculator-for-teens",
  name: "BMI Calculator for Teens",
  title: "BMI Calculator for Teens – BMI-for-Age Calculator",
  description: "Use our BMI calculator for teens to understand BMI-for-age percentiles, CDC growth charts and how teenage BMI differs from adult BMI.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
