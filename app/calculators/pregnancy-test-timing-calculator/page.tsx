import { CalculatorPage, calculatorMetadata } from "@/components/calculator-page";
import { article, introduction } from "@/data/pregnancy-test-timing-calculator-article";
import { Tool } from "./tool";
import "./pregnancy-test-timing.css";

const details = {
  path: "/calculators/pregnancy-test-timing-calculator",
  name: "Pregnancy Test Timing Calculator",
  title: "Pregnancy Test Timing Calculator – When to Take a Test.",
  description: "Use our pregnancy test timing calculator to estimate when to take a home pregnancy test based on your menstrual cycle or unprotected intercourse date.",
};

export const metadata = { ...calculatorMetadata(details), robots: { index: false, follow: false } };

export default function Page() {
  return <CalculatorPage details={details} introduction={introduction} article={article}>
    <Tool />
  </CalculatorPage>;
}
