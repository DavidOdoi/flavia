import type { Metadata } from "next";
import { CalculatorCards } from "@/components/calculator-cards";

export const metadata: Metadata = { title: "Fitness Calculators" };

export default function Calculators() {
  return <div className="shell inner-page">
    <p className="eyebrow">FREE FITNESS TOOLS</p>
    <h1>FITNESS CALCULATORS</h1>
    <p className="page-intro">Estimate the numbers that can guide your training and nutrition. Choose a calculator to get started.</p>
    <CalculatorCards />
  </div>;
}
