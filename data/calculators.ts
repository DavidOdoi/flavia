import { inchesToCm, mifflinStJeor, poundsToKg } from "./resting-energy";

export type UnitSystem = "imperial" | "metric";

export type CalculatorCategory =
  | "Energy & Calories"
  | "Macros & Nutrition"
  | "Body Composition"
  | "Strength & Lifting";

export interface CalculatorFieldOption {
  label: string;
  value: string;
}

export interface CalculatorField {
  id: string;
  label: string;
  type: "number" | "select";
  unitImperial?: string;
  unitMetric?: string;
  defaultImperial: string;
  defaultMetric: string;
  minImperial?: number;
  maxImperial?: number;
  minMetric?: number;
  maxMetric?: number;
  step?: string;
  options?: CalculatorFieldOption[];
}

export interface ResultMetric {
  label: string;
  value: string;
  note?: string;
}

export interface CalculatorResult {
  primaryLabel: string;
  primaryValue: string;
  primaryUnit: string;
  interpretation: string;
  breakdown: ResultMetric[];
}

export interface CalculatorDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  category: CalculatorCategory;
  summary: string;
  formulaNote: string;
  supportsUnits: boolean;
  fields: CalculatorField[];
  calculate: (values: Record<string, string>, units: UnitSystem) => CalculatorResult;
}

export function getDefaultValues(calc: CalculatorDefinition, units: UnitSystem): Record<string, string> {
  const result: Record<string, string> = {};
  for (const field of calc.fields) {
    result[field.id] = units === "imperial" ? field.defaultImperial : field.defaultMetric;
  }
  return result;
}

export function validateCalculatorInputs(
  calc: CalculatorDefinition,
  values: Record<string, string>,
  units: UnitSystem,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of calc.fields) {
    if (field.type !== "number") continue;
    const raw = (values[field.id] ?? "").trim();
    if (!raw) {
      errors[field.id] = `Enter a value for ${field.label.toLowerCase()}.`;
      continue;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      errors[field.id] = "Enter a valid number.";
      continue;
    }
    if ((field.id === "age" || field.id === "reps") && !Number.isInteger(num)) {
      errors[field.id] = "Enter a whole number.";
      continue;
    }
    const min = units === "imperial" ? field.minImperial : field.minMetric;
    const max = units === "imperial" ? field.maxImperial : field.maxMetric;
    if (min !== undefined && num < min) {
      errors[field.id] = `Must be at least ${min}.`;
    } else if (max !== undefined && num > max) {
      errors[field.id] = `Must be ${max} or less.`;
    }
  }
  return errors;
}

function toKg(weight: number, units: UnitSystem): number {
  return units === "imperial" ? poundsToKg(weight) : weight;
}

function toCm(height: number, units: UnitSystem): number {
  return units === "imperial" ? inchesToCm(height) : height;
}

function mifflinBmr(sex: string, weightKg: number, heightCm: number, age: number): number {
  return mifflinStJeor({ equation: sex === "male" ? "male" : "female", weightKg, heightCm, age });
}

const ACTIVITY_OPTIONS: CalculatorFieldOption[] = [
  { label: "Sedentary (desk job, little exercise)", value: "1.2" },
  { label: "Lightly active (1–3 workouts/week)", value: "1.375" },
  { label: "Moderately active (3–5 workouts/week)", value: "1.55" },
  { label: "Very active (6–7 hard workouts/week)", value: "1.725" },
  { label: "Athlete (twice-daily training)", value: "1.9" },
];

const SEX_OPTIONS: CalculatorFieldOption[] = [
  { label: "Female", value: "female" },
  { label: "Male", value: "male" },
];

export const CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "tdee",
    title: "TDEE & Daily Calorie Calculator",
    shortTitle: "TDEE Calculator",
    category: "Energy & Calories",
    summary: "Estimate your Total Daily Energy Expenditure, Basal Metabolic Rate, and estimated calorie targets for fat loss or lean muscle gain.",
    formulaNote: "Mifflin-St Jeor equation multiplied by your weekly activity factor.",
    supportsUnits: true,
    fields: [
      { id: "sex", label: "Biological Sex", type: "select", defaultImperial: "female", defaultMetric: "female", options: SEX_OPTIONS },
      { id: "age", label: "Age", type: "number", unitImperial: "yrs", unitMetric: "yrs", defaultImperial: "32", defaultMetric: "32", minImperial: 18, maxImperial: 95, minMetric: 18, maxMetric: 95 },
      { id: "weight", label: "Body Weight", type: "number", unitImperial: "lbs", unitMetric: "kg", defaultImperial: "145", defaultMetric: "66", minImperial: 65, maxImperial: 500, minMetric: 30, maxMetric: 230, step: "0.5" },
      { id: "height", label: "Height", type: "number", unitImperial: "in", unitMetric: "cm", defaultImperial: "65", defaultMetric: "165", minImperial: 48, maxImperial: 88, minMetric: 120, maxMetric: 225, step: "0.5" },
      { id: "activity", label: "Activity Level", type: "select", defaultImperial: "1.55", defaultMetric: "1.55", options: ACTIVITY_OPTIONS },
    ],
    calculate: (values, units) => {
      const sex = values["sex"] ?? "female";
      const age = Number(values["age"]);
      const weightKg = toKg(Number(values["weight"]), units);
      const heightCm = toCm(Number(values["height"]), units);
      const activity = Number(values["activity"] ?? "1.55");
      const bmr = Math.round(mifflinBmr(sex, weightKg, heightCm, age));
      const tdee = Math.round(bmr * activity);
      const fatLoss = Math.max(1200, tdee - 450);
      const leanGain = tdee + 250;
      return {
        primaryLabel: "Maintenance Calories (TDEE)",
        primaryValue: tdee.toLocaleString("en-US"),
        primaryUnit: "kcal / day",
        interpretation: "Eating near your TDEE maintains your current weight. Use the targets below to shift gradually toward fat loss or lean muscle.",
        breakdown: [
          { label: "Basal Metabolic Rate (BMR)", value: `${bmr.toLocaleString("en-US")} kcal`, note: "Calories burned at complete rest" },
          { label: "Sustainable Fat Loss", value: `${fatLoss.toLocaleString("en-US")} kcal`, note: "~450 kcal daily deficit" },
          { label: "Lean Muscle Gain", value: `${leanGain.toLocaleString("en-US")} kcal`, note: "+250 kcal modest surplus" },
        ],
      };
    },
  },
  {
    slug: "macro",
    title: "Daily Macro Calculator",
    shortTitle: "Macro Calculator",
    category: "Macros & Nutrition",
    summary: "Turn your daily calorie goal into balanced grams of protein, carbohydrates, and healthy fats tailored to your fitness goal.",
    formulaNote: "Protein anchored to bodyweight with carbs and fats scaled to your selected goal split.",
    supportsUnits: true,
    fields: [
      { id: "sex", label: "Biological Sex", type: "select", defaultImperial: "female", defaultMetric: "female", options: SEX_OPTIONS },
      { id: "age", label: "Age", type: "number", unitImperial: "yrs", unitMetric: "yrs", defaultImperial: "30", defaultMetric: "30", minImperial: 18, maxImperial: 95, minMetric: 18, maxMetric: 95 },
      { id: "weight", label: "Body Weight", type: "number", unitImperial: "lbs", unitMetric: "kg", defaultImperial: "150", defaultMetric: "68", minImperial: 65, maxImperial: 500, minMetric: 30, maxMetric: 230, step: "0.5" },
      { id: "height", label: "Height", type: "number", unitImperial: "in", unitMetric: "cm", defaultImperial: "66", defaultMetric: "168", minImperial: 48, maxImperial: 88, minMetric: 120, maxMetric: 225, step: "0.5" },
      { id: "activity", label: "Activity Level", type: "select", defaultImperial: "1.55", defaultMetric: "1.55", options: ACTIVITY_OPTIONS },
      {
        id: "goal",
        label: "Primary Goal",
        type: "select",
        defaultImperial: "cut",
        defaultMetric: "cut",
        options: [
          { label: "Fat Loss (high protein, -400 kcal)", value: "cut" },
          { label: "Maintenance (balanced split)", value: "maintain" },
          { label: "Lean Muscle Gain (+250 kcal)", value: "gain" },
        ],
      },
    ],
    calculate: (values, units) => {
      const sex = values["sex"] ?? "female";
      const age = Number(values["age"]);
      const weightKg = toKg(Number(values["weight"]), units);
      const heightCm = toCm(Number(values["height"]), units);
      const activity = Number(values["activity"] ?? "1.55");
      const goal = values["goal"] ?? "cut";
      const tdee = Math.round(mifflinBmr(sex, weightKg, heightCm, age) * activity);
      const calories = goal === "cut" ? Math.max(1250, tdee - 400) : goal === "gain" ? tdee + 250 : tdee;
      const proteinG = Math.round(weightKg * (goal === "cut" ? 2.0 : 1.8));
      const fatPct = goal === "cut" ? 0.25 : 0.28;
      const fatG = Math.round((calories * fatPct) / 9);
      const remainingCals = Math.max(0, calories - proteinG * 4 - fatG * 9);
      const carbsG = Math.round(remainingCals / 4);
      return {
        primaryLabel: "Daily Calorie & Macro Target",
        primaryValue: calories.toLocaleString("en-US"),
        primaryUnit: "kcal / day",
        interpretation: `Aim for ${proteinG}g protein daily to protect lean muscle, paired with ${carbsG}g carbs for training energy and ${fatG}g fats for hormone health.`,
        breakdown: [
          { label: "Protein", value: `${proteinG} g`, note: `${Math.round(((proteinG * 4) / calories) * 100)}% of daily calories` },
          { label: "Carbohydrates", value: `${carbsG} g`, note: `${Math.round(((carbsG * 4) / calories) * 100)}% of daily calories` },
          { label: "Healthy Fats", value: `${fatG} g`, note: `${Math.round(((fatG * 9) / calories) * 100)}% of daily calories` },
        ],
      };
    },
  },
  {
    slug: "bmi",
    title: "BMI & Healthy Weight Range Calculator",
    shortTitle: "BMI Calculator",
    category: "Body Composition",
    summary: "Estimate your adult body mass index and see the reference weight range for your height.",
    formulaNote: "Standard WHO formula: weight (kg) divided by height squared (m²).",
    supportsUnits: true,
    fields: [
      { id: "weight", label: "Body Weight", type: "number", unitImperial: "lbs", unitMetric: "kg", defaultImperial: "148", defaultMetric: "67", minImperial: 65, maxImperial: 500, minMetric: 30, maxMetric: 230, step: "0.5" },
      { id: "height", label: "Height", type: "number", unitImperial: "in", unitMetric: "cm", defaultImperial: "65", defaultMetric: "165", minImperial: 48, maxImperial: 88, minMetric: 120, maxMetric: 225, step: "0.5" },
    ],
    calculate: (values, units) => {
      const weightKg = toKg(Number(values["weight"]), units);
      const heightM = toCm(Number(values["height"]), units) / 100;
      const bmi = weightKg / (heightM * heightM);
      const rounded = Number(bmi.toFixed(1));
      const category =
        rounded < 18.5 ? "Underweight" : rounded < 25 ? "Healthy Weight" : rounded < 30 ? "Overweight" : "Obese";
      const minKg = 18.5 * heightM * heightM;
      const maxKg = 24.9 * heightM * heightM;
      const rangeText =
        units === "imperial"
          ? `${Math.round(minKg * 2.20462)} – ${Math.round(maxKg * 2.20462)} lbs`
          : `${Math.round(minKg)} – ${Math.round(maxKg)} kg`;
      return {
        primaryLabel: "Body Mass Index (BMI)",
        primaryValue: rounded.toFixed(1),
        primaryUnit: category,
        interpretation: "BMI is a quick population screening tool and does not separate lean muscle from body fat. Pair it with waist measurements and strength progress.",
        breakdown: [
          { label: "BMI Category", value: category, note: "WHO adult reference scale" },
          { label: "Healthy Weight Range", value: rangeText, note: "Corresponds to BMI 18.5 – 24.9" },
          { label: "Next Metric to Track", value: "Waist-to-Height", note: "Keep waist under half your height" },
        ],
      };
    },
  },
  {
    slug: "1rm",
    title: "1RM (One-Rep Max) Strength Calculator",
    shortTitle: "1RM Calculator",
    category: "Strength & Lifting",
    summary: "Estimate your one-rep max from a recent set and see working loads from 70% to 90%.",
    formulaNote: "Averaged Epley & Brzycki strength estimation formulas for sets of 1–15 reps.",
    supportsUnits: true,
    fields: [
      { id: "weight", label: "Weight Lifted", type: "number", unitImperial: "lbs", unitMetric: "kg", defaultImperial: "135", defaultMetric: "60", minImperial: 5, maxImperial: 1200, minMetric: 2, maxMetric: 550, step: "2.5" },
      { id: "reps", label: "Repetitions Completed", type: "number", unitImperial: "reps", unitMetric: "reps", defaultImperial: "6", defaultMetric: "6", minImperial: 1, maxImperial: 15, minMetric: 1, maxMetric: 15, step: "1" },
    ],
    calculate: (values, units) => {
      const lifted = Number(values["weight"]);
      const reps = Math.round(Number(values["reps"]));
      const unitLabel = units === "imperial" ? "lbs" : "kg";
      const oneRm =
        reps === 1
          ? lifted
          : (lifted * (1 + reps / 30) + lifted * (36 / (37 - reps))) / 2;
      const rounded = Math.round(oneRm);
      return {
        primaryLabel: "Estimated One-Rep Max",
        primaryValue: rounded.toLocaleString("en-US"),
        primaryUnit: unitLabel,
        interpretation: "Use these percentage zones to structure progressive overload safely without testing maximal single reps every week.",
        breakdown: [
          { label: "Strength Zone (90%)", value: `${Math.round(oneRm * 0.9)} ${unitLabel}`, note: "2–4 reps • Heavy strength" },
          { label: "Hypertrophy Zone (80%)", value: `${Math.round(oneRm * 0.8)} ${unitLabel}`, note: "6–8 reps • Muscle building" },
          { label: "Volume Zone (70%)", value: `${Math.round(oneRm * 0.7)} ${unitLabel}`, note: "10–12 reps • Conditioning" },
        ],
      };
    },
  },
];

export const CALCULATOR_CATEGORIES: CalculatorCategory[] = [
  "Energy & Calories",
  "Macros & Nutrition",
  "Body Composition",
  "Strength & Lifting",
];

export function getCalculatorBySlug(slug: string): CalculatorDefinition | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}
