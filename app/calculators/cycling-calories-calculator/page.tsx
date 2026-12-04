import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/cycling-calories-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/cycling-calories-calculator",
  name: "Cycling Calories Calculator",
  title: "Cycling Calories Calculator – Estimate Calories Burned Biking",
  description: "Use our free cycling calories calculator to estimate calories burned biking outdoors or on a stationary bike based on weight, duration and intensity.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
