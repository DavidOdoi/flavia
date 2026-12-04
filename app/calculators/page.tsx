import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Utensils } from "lucide-react";
import { CalculatorCards } from "@/components/calculator-cards";

export const metadata: Metadata = { title: "Fitness Calculators" };

export default function Calculators() {
  return <div className="shell inner-page">
    <p className="eyebrow">Free Fitness Tools</p>
    <h1>Fitness Calculators</h1>
    <p className="page-intro">Estimate the numbers that can guide your training and nutrition. Choose a calculator to get started.</p>
    <CalculatorCards directory />
    <section className="home-section" aria-labelledby="restaurant-calculators">
      <div className="section-heading"><h2 id="restaurant-calculators">Restaurant Nutrition Calculators</h2></div>
      <div className="tool-grid">
        <Link href="/calculators/chipotle-calorie-calculator" className="tool-card">
          <span className="tool-icon peach"><Utensils size={23} strokeWidth={1.8} /></span>
          <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
          <h3>Chipotle Calorie Calculator</h3>
          <p>Build your order and see calories, protein, carbs, fat, fiber, and sodium.</p>
        </Link>
        <Link href="/calculators/chick-fil-a-nutrition-calculator" className="tool-card">
          <span className="tool-icon peach"><Utensils size={23} strokeWidth={1.8} /></span>
          <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
          <h3>Chick-fil-A Nutrition Calculator</h3>
          <p>Build and compare orders using published nutrition for selected Chick-fil-A items.</p>
        </Link>
        <Link href="/calculators/qdoba-nutrition-calculator" className="tool-card">
          <span className="tool-icon peach"><Utensils size={23} strokeWidth={1.8} /></span>
          <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
          <h3>Qdoba Nutrition Calculator</h3>
          <p>Build custom Qdoba orders or compare nutrition for two meals.</p>
        </Link>
        <Link href="/calculators/dunkin-nutrition-calculator" className="tool-card">
          <span className="tool-icon peach"><Utensils size={23} strokeWidth={1.8} /></span>
          <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
          <h3>Dunkin Nutrition Calculator</h3>
          <p>Compare calories and available nutrition for selected Dunkin drinks and food.</p>
        </Link>
      </div>
    </section>
  </div>;
}
