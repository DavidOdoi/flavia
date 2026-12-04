import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { benchPressArticle, benchPressIntroduction } from "@/data/bench-press-article";
import { BenchPressForm } from "./bench-press-form";
import "./bench-press.css";

const details = {
  path: "/calculators/bench-press-calculator",
  name: "Bench Press Calculator",
  title: "Bench Press Calculator – Free 1 Rep Max & Weight Chart",
  description: "Use our free bench press calculator to estimate your one-rep max, calculate training weights, compare strength formulas and plan your workouts.",
};

export const metadata = calculatorMetadata(details);

export default function BenchPressCalculator() {
  return <CalculatorPage details={details} introduction={benchPressIntroduction} article={benchPressArticle}>
    <BenchPressForm />
  </CalculatorPage>;
}
