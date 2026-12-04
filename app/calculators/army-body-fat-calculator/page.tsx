import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { armyBodyFatArticle, armyBodyFatIntroduction } from "@/data/army-body-fat-article";
import { ArmyWaistRatioForm } from "./army-waist-ratio-form";
import "./army-body-fat.css";

const details = {
  path: "/calculators/army-body-fat-calculator",
  name: "Army Body Fat Calculator",
  title: "Army Body Fat Calculator – Updated 2026 Army WHtR Test",
  description: "Use our Army body fat calculator to calculate your waist-to-height ratio and understand the updated 2026 Army body composition assessment.",
};

export const metadata = calculatorMetadata(details);

export default function ArmyBodyFatCalculator() {
  return <CalculatorPage details={details} introduction={armyBodyFatIntroduction} article={armyBodyFatArticle}>
    <ArmyWaistRatioForm />
  </CalculatorPage>;
}
