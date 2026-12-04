import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { dentalImplantArticle, dentalImplantIntroduction } from "@/data/dental-implant-article";
import { DentalImplantForm } from "./dental-implant-form";
import "./dental-implant.css";

const details = {
  path: "/calculators/dental-implant-cost-calculator",
  name: "Dental Implant Cost Calculator",
  title: "Dental Implant Cost Calculator – Estimate Your Total Cost",
  description: "Use our free dental implant cost calculator to estimate implant, crown, bone graft, insurance and monthly financing costs in the USA.",
};

export const metadata = calculatorMetadata(details);

export default function DentalImplantCostCalculator() {
  return <CalculatorPage details={details} introduction={dentalImplantIntroduction} article={dentalImplantArticle}>
    <DentalImplantForm />
  </CalculatorPage>;
}
