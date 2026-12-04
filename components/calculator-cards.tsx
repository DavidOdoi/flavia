import { Activity, ArrowUpRight, Dumbbell, Flame, PieChart } from "lucide-react";
import Link from "next/link";

const tools = [
  { slug: "tdee", title: "Calorie Calculator", description: "Find your daily calorie needs for maintenance, fat loss, or muscle gain.", icon: Flame, color: "violet" },
  { slug: "macro", title: "Macro Calculator", description: "Set a daily protein, carb, and fat target that fits your goal.", icon: PieChart, color: "peach" },
  { slug: "bmi", title: "BMI Calculator", description: "Calculate your body mass index and see how to interpret it.", icon: Activity, color: "mint" },
  { slug: "1rm", title: "One-Rep Max", description: "Estimate your heaviest single lift and plan your training loads.", icon: Dumbbell, color: "blue" },
];

const directoryTools = [
  ...tools,
  { slug: "bench-press-calculator", title: "Bench Press Calculator", description: "Estimate your bench max, compare formulas, and calculate balanced plate loads.", icon: Dumbbell, color: "violet" },
  { slug: "body-fat-percentage-calculator", title: "Body Fat Percentage Calculator", description: "Compare waist- and BMI-based body composition estimates.", icon: Activity, color: "mint" },
  { slug: "basal-metabolic-rate-calculator", title: "Basal Metabolic Rate Calculator", description: "Compare two estimates of energy expenditure at rest.", icon: Flame, color: "peach" },
  {
    slug: "army-body-fat-calculator", title: "Army Body Fat Calculator",
    description: "Calculate your waist-to-height ratio and compare it with the Army’s numerical threshold.", icon: Activity, color: "mint",
  },
  { slug: "body-surface-area-calculator", title: "Body Surface Area Calculator", description: "Estimate body surface area and compare four formulas.", icon: Activity, color: "mint" },
  { slug: "dental-implant-cost-calculator", title: "Dental Implant Cost Calculator", description: "Estimate treatment costs, insurance contributions, and monthly payments.", icon: Activity, color: "peach" },
  { slug: "vo2-max-calculator", title: "VO2 Max Calculator", description: "Estimate aerobic fitness using heart rate, walking, or running test data.", icon: Activity, color: "mint" },
  { slug: "heart-rate-zone-calculator", title: "Heart Rate Zone Calculator", description: "Estimate five training zones using maximum heart rate or heart rate reserve.", icon: Activity, color: "mint" },
  { slug: "steps-to-calories-calculator", title: "Steps to Calories Calculator", description: "Estimate walking distance, active calories, and total calories from your step count.", icon: Flame, color: "mint" },
  { slug: "dots-calculator", title: "DOTS Calculator", description: "Calculate and compare powerlifting scores using body weight and lifting totals.", icon: Dumbbell, color: "mint" },
  { slug: "implantation-calculator", title: "Implantation Calculator", description: "Estimate an implantation window from an ovulation date or a predictable cycle.", icon: Activity, color: "mint" },
  { slug: "bmi-calculator-for-seniors", title: "BMI Calculator for Seniors", description: "Calculate adult BMI with guidance on interpreting it at age 65 and older.", icon: Activity, color: "mint" },
  { slug: "cycling-calories-calculator", title: "Cycling Calories Calculator", description: "Estimate active and total calories for outdoor, indoor, and electric bike rides.", icon: Flame, color: "mint" },
  { slug: "max-squat-calculator", title: "Max Squat Calculator", description: "Estimate your squat one-rep max, compare formulas, and calculate balanced plate loads.", icon: Dumbbell, color: "mint" },
  { slug: "pregnancy-due-date-calculator", title: "Pregnancy Due Date Calculator", description: "Estimate a due date and view pregnancy milestones using four supported dating methods.", icon: Activity, color: "mint" },
  { slug: "pregnancy-test-timing-calculator", title: "Pregnancy Test Timing Calculator", description: "Find a testing reference date from your cycle, estimated ovulation, or the most recent unprotected intercourse.", icon: Activity, color: "mint" },
];

export function CalculatorCards({ directory = false }: { directory?: boolean }) {
  return <div className="tool-grid">
    {(directory ? directoryTools : tools).map(({ slug, title, description, icon: Icon, color }) => (
      <Link key={slug} href={`/calculators/${slug}`} className="tool-card">
        <span className={`tool-icon ${color}`}><Icon size={24} strokeWidth={1.8} /></span>
        <ArrowUpRight className="card-arrow" size={20} aria-hidden="true" />
        <h3>{title}</h3>
        <p>{description}</p>
      </Link>
    ))}
  </div>;
}
