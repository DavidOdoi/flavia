import { Activity, ArrowUpRight, Dumbbell, Flame, PieChart } from "lucide-react";
import Link from "next/link";

const tools = [
  { slug: "tdee", title: "Calorie Calculator", description: "Find your daily calorie needs for maintenance, fat loss, or muscle gain.", icon: Flame, color: "violet" },
  { slug: "macro", title: "Macro Calculator", description: "Set a daily protein, carb, and fat target that fits your goal.", icon: PieChart, color: "peach" },
  { slug: "bmi", title: "BMI Calculator", description: "Calculate your body mass index and see how to interpret it.", icon: Activity, color: "mint" },
  { slug: "1rm", title: "One-Rep Max", description: "Estimate your heaviest single lift and plan your training loads.", icon: Dumbbell, color: "blue" },
];

export function CalculatorCards() {
  return <div className="tool-grid">
    {tools.map(({ slug, title, description, icon: Icon, color }) => (
      <Link key={slug} href={`/calculators/${slug}`} className="tool-card">
        <span className={`tool-icon ${color}`}><Icon size={24} strokeWidth={1.8} /></span>
        <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{description}</p>
      </Link>
    ))}
  </div>;
}
