"use client";

import { EstimateForm, format, type Field, type Values } from "@/components/estimate-form";
import { dotsCoefficient } from "@/data/dots";
import { poundsToKg, kgToPounds } from "@/data/resting-energy";

const initial = { unit: "kg", category: "men", weight: "83", mode: "lifts", squat: "220", bench: "140",
  deadlift: "240", total: "600", target: "405", context: "competition", otherUnit: "kg", otherCategory: "women",
  otherWeight: "63", otherTotal: "400", otherContext: "gym" };
const categories: [string, string][] = [["men", "Men’s coefficients"], ["women", "Women’s coefficients"]];
const units: [string, string][] = [["kg", "Kilograms"], ["lb", "Pounds"]];
const contexts: [string, string][] = [["competition", "Competition"], ["gym", "Informal gym lift"]];

function fields(values: Values): Field[] {
  const measurements: Field[] = values.mode === "lifts" ? [
    { id: "squat", label: "Squat", min: 0, max: 2500 },
    { id: "bench", label: "Bench press", min: 0, max: 2500 },
    { id: "deadlift", label: "Deadlift", min: 0, max: 2500 },
  ] : values.mode === "reverse" ? [{ id: "target", label: "Hypothetical DOTS score", min: 0, max: 5000 }] :
    [{ id: "total", label: "Combined lifting total", min: 0, max: 7500 }];
  if (values.mode === "compare") measurements.push(
    { id: "otherCategory", label: "Performance B scoring category", options: categories },
    { id: "otherUnit", label: "Performance B weight unit", options: units },
    { id: "otherWeight", label: "Performance B body weight", min: 1, max: 1000 },
    { id: "otherTotal", label: "Performance B lifting total", min: 0, max: 7500 },
    { id: "otherContext", label: "Performance B setting", options: contexts },
  );
  return [
    { id: "mode", label: "Calculation mode", options: [
      ["lifts", "Enter individual lifts"], ["total", "Enter combined total"], ["reverse", "Find total for a score"], ["compare", "Compare two totals"],
    ] },
    { id: "category", label: "Scoring category", options: categories },
    { id: "unit", label: "Weight unit", options: units },
    { id: "weight", label: "Recorded body weight", min: 1, max: 1000 },
    ...(values.mode === "reverse" ? [] : [{ id: "context", label: "Performance setting", options: contexts }]),
    ...measurements,
  ];
}

const toKg = (value: number, unit: string) => unit === "lb" ? poundsToKg(value) : value;
const scoringCategory = (key: string) => key === "women" ? "women" : "men";
const setting = (key: string) => key === "competition" ? "Competition" : "Informal gym lift";

function calculate(values: Values) {
  const weightKg = toKg(Number(values.weight), values.unit);
  const { coefficient, scoringWeight } = dotsCoefficient(scoringCategory(values.category), weightKg);
  const labelWeight = (kg: number) => `${format(values.unit === "lb" ? kgToPounds(kg) : kg, 2)} ${values.unit}`;
  const rows: [string, string][] = [
    ["Recorded body weight", labelWeight(weightKg)], ["Scoring body weight", `${format(scoringWeight, 2)} kg`],
    ["DOTS coefficient", format(coefficient, 6)],
  ];
  const note = scoringWeight !== weightKg ? "The DOTS formula uses the category boundary for scoring because the entered weight falls outside its bounds." : undefined;
  if (values.mode === "reverse") return { label: "Hypothetical total", value: labelWeight(Number(values.target) / coefficient), rows, note };
  const enteredTotal = values.mode === "lifts" ? Number(values.squat) + Number(values.bench) + Number(values.deadlift) : Number(values.total);
  const totalKg = toKg(enteredTotal, values.unit);
  const result = totalKg * coefficient;
  rows.push(["Lifting total", labelWeight(totalKg)], ["Performance setting", setting(values.context)]);
  if (values.mode === "compare") {
    const otherWeight = toKg(Number(values.otherWeight), values.otherUnit);
    const other = dotsCoefficient(scoringCategory(values.otherCategory), otherWeight);
    const otherScore = toKg(Number(values.otherTotal), values.otherUnit) * other.coefficient;
    rows.push(["Performance B DOTS", format(otherScore, 2)], ["Performance B scoring weight", `${format(other.scoringWeight, 2)} kg`],
      ["Performance B setting", setting(values.otherContext)], ["Score difference", `${format(Math.abs(result - otherScore), 2)} points`]);
    if (otherWeight !== other.scoringWeight) rows.push(["Performance B adjustment", "Category weight boundary applied"]);
  }
  return { label: values.mode === "compare" ? "Performance A DOTS" : "DOTS score", value: format(result, 2), rows, note };
}

function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  const keys = id === "unit" ? ["weight", "squat", "bench", "deadlift", "total"] : id === "otherUnit" ? ["otherWeight", "otherTotal"] : [];
  const convert = value === "kg" ? poundsToKg : kgToPounds;
  for (const key of keys) if (values[key]) next[key] = String(Number(convert(Number(values[key])).toFixed(7)));
  return next;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Replace the illustrative results with recorded lifts. Both competition totals and informal gym totals use the same equation." />;
}
