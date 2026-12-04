import Image from "next/image";
import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { chipotleArticle, chipotleIntroduction } from "@/data/chipotle-article";
import { MealBuilder } from "./meal-builder";
import "./chipotle.css";

const details = {
  path: "/calculators/chipotle-calorie-calculator",
  name: "Chipotle Calorie Calculator",
  title: "Chipotle Calorie Calculator – Free Nutrition & Macro Tool",
  description: "Use our free Chipotle calorie calculator to build your meal and calculate calories, protein, carbs, fat, fiber and sodium for bowls, burritos and tacos.",
};

export const metadata = calculatorMetadata(details);

export default function ChipotleCalorieCalculator() {
  return <CalculatorPage details={details} introduction={chipotleIntroduction} article={chipotleArticle} className="chipotle-page"
    featured={<div className="chipotle-featured">
      <Image src="/images/chipotle-burrito-bowl.webp" alt="Chicken burrito bowl with rice, black beans, peppers, lettuce, and tomato salsa"
        fill preload sizes="(max-width: 720px) calc(100vw - 32px), 1280px" />
    </div>}>
    <MealBuilder />
  </CalculatorPage>;
}
