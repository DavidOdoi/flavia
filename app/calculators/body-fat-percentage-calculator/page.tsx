import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { bodyFatArticle, bodyFatIntroduction } from "@/data/body-fat-article";
import { BodyFatForm } from "./body-fat-form";
import "./body-fat.css";

const details = {
  path: "/calculators/body-fat-percentage-calculator",
  name: "Body Fat Percentage Calculator",
  title: "Body Fat Percentage Calculator – Free Body Composition Tool",
  description: "Use our free body fat percentage calculator to estimate body composition using circumference measurements or BMI, with fat mass and lean mass results.",
};

export const metadata = calculatorMetadata(details);

export default function BodyFatCalculator() {
  return <CalculatorPage details={details} introduction={bodyFatIntroduction} article={bodyFatArticle}>
    <BodyFatForm />
  </CalculatorPage>;
}
