import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/heart-rate-zone-calculator-article";
import { Tool } from "./tool";

const details = {
  path: "/calculators/heart-rate-zone-calculator",
  name: "Heart Rate Zone Calculator",
  title: "Heart Rate Zone Calculator – Calculate Your 5 Training Zones",
  description: "Use our free heart rate zone calculator to estimate your five training zones using maximum heart rate or the Karvonen heart rate reserve method.",
};

export const metadata = calculatorMetadata(details);

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
