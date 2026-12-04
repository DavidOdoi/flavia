import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { bmrArticle, bmrIntroduction } from "@/data/bmr-article";
import { BmrForm } from "./bmr-form";
import "./bmr.css";

const details = {
  path: "/calculators/basal-metabolic-rate-calculator",
  name: "Basal Metabolic Rate Calculator",
  title: "Basal Metabolic Rate Calculator – Free BMR Calculator",
  description: "Use our free basal metabolic rate calculator to estimate how many calories your body burns at rest using established BMR formulas.",
};

export const metadata = calculatorMetadata(details);

export default function BasalMetabolicRateCalculator() {
  return <CalculatorPage details={details} introduction={bmrIntroduction} article={bmrArticle}>
    <BmrForm />
  </CalculatorPage>;
}
