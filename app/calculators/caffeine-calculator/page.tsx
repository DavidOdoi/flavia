import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/caffeine-calculator-article";
import { Tool } from "./tool";
import "./caffeine.css";

const details = {
  path: "/calculators/caffeine-calculator",
  name: "Caffeine Calculator",
  title: "Caffeine Calculator – Calculate Your Daily Caffeine Intake.",
  description: "Use our free caffeine calculator to estimate your daily caffeine intake from coffee, tea, energy drinks, soda and other caffeinated products.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
