import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { bsaArticle, bsaIntroduction } from "@/data/bsa-article";
import { BsaForm } from "./bsa-form";
import "./bsa.css";

const details = {
  path: "/calculators/body-surface-area-calculator",
  name: "Body Surface Area Calculator",
  title: "Body Surface Area Calculator – Free BSA Calculator",
  description: "Use our free body surface area calculator to calculate BSA in square meters using the Mosteller, Du Bois, Haycock and Gehan-George formulas.",
};

export const metadata = calculatorMetadata(details);

export default function BodySurfaceAreaCalculator() {
  return <CalculatorPage details={details} introduction={bsaIntroduction} article={bsaArticle}>
    <BsaForm />
  </CalculatorPage>;
}
