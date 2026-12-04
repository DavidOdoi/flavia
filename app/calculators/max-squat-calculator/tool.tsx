"use client";

import Link from "next/link";
import { EstimateForm, format, type Calculation, type Field, type Values } from "@/components/estimate-form";
import {
  balancedPlates, benchEstimates, convertWeight, formulas, maxPlatePairs, plateSizes, trainingPercentages, trainingWeight,
  type BenchFormula, type WeightUnit,
} from "@/data/bench-press";

const variations: [string, string][] = [
  ["standard", "Unspecified"], ["high", "High-bar back squat"], ["low", "Low-bar back squat"],
  ["front", "Front squat"], ["safety", "Safety bar squat"], ["smith", "Smith machine squat"], ["other", "Other"],
];
const initial: Values = {
  unit: "kg", formula: "Epley", lift: "100", liftKg: "100", reps: "5", variation: "standard",
  compare: "off", previous: "90", previousKg: "90", previousReps: "5", plates: "off", bar: "", barKg: "", percent: "80",
};
const available: [string, string][] = [["off", "Hide"], ["on", "Show"]];
const unitOf = (values: Values): WeightUnit => values.unit === "lb" ? "lb" : "kg";
const plateKey = (unit: WeightUnit, size: number) => `plate-${unit}-${size}`;

function fields(values: Values): Field[] {
  const unit = unitOf(values);
  const list: Field[] = [
    { id: "unit", label: "Weight unit", options: [["kg", "Kilograms"], ["lb", "Pounds"]] },
    { id: "formula", label: "Prediction formula", options: formulas.map((name) => [name, name]) },
    { id: "lift", label: `Total weight lifted (${unit})`, min: 0 },
    { id: "reps", label: "Completed repetitions", min: 1, max: 10, step: 1 },
    { id: "variation", label: "Squat variation", options: variations },
    { id: "compare", label: "Previous-set comparison", options: available },
    { id: "plates", label: "Balanced plate calculation", options: available },
  ];
  if (values.compare === "on") list.push(
    { id: "previous", label: `Previous set weight, same squat variation (${unit})`, min: 0 },
    { id: "previousReps", label: "Previous set repetitions", min: 1, max: 10, step: 1 },
  );
  if (values.plates === "on") list.push(
    { id: "bar", label: `Actual empty bar weight (${unit})`, min: 0, optional: true },
    { id: "percent", label: "Percentage for plate calculation", options: trainingPercentages.map((percent) => [String(percent), `${percent}%`]) },
    ...plateSizes[unit].map((size) => ({
      id: plateKey(unit, size), label: `Available ${size} ${unit} plate pairs`, min: 0, max: maxPlatePairs, step: 1, optional: true,
    })),
  );
  return list;
}

const weightFields = ["lift", "previous", "bar"];
function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  if (id === "unit") {
    for (const key of weightFields) {
      const kg = values[`${key}Kg`];
      next[key] = kg && String(Number(convertWeight(Number(kg), "kg", unitOf(next)).toPrecision(12)));
    }
  } else if (weightFields.includes(id)) {
    next[`${id}Kg`] = value && String(convertWeight(Number(value), unitOf(values), "kg"));
  }
  return next;
}

function estimate(values: Values, weightKey: string, repKey: string) {
  return benchEstimates(convertWeight(Number(values[`${weightKey}Kg`]), "kg", unitOf(values)), Number(values[repKey]));
}

function plateRows(values: Values, selected: number): [string, string][] {
  const unit = unitOf(values);
  const target = trainingWeight(selected, Number(values.percent));
  const bar = convertWeight(Number(values.barKg), "kg", unit);
  const load = (value: number) => `${format(value, 2)} ${unit}`;
  if (!Number.isFinite(bar) || bar <= 0) return [["Balanced plate calculation", "Enter the actual empty bar weight."]];
  if (target < bar) return [["Balanced plate calculation", "The reference weight is below the empty bar weight."]];
  const counts = plateSizes[unit].map((size) => Number(values[plateKey(unit, size)] ?? 0));
  const plan = balancedPlates(target, bar, 0, unit, counts);
  if (!plan) return [["Balanced plate calculation", "Check the plate inventory and reference weight."]];
  return [
    [`${values.percent}% reference weight`, load(target)],
    ["Empty bar weight", load(bar)],
    ["Achievable balanced load", load(plan.combined)],
    ["Plates per side", plan.perSide.map(({ size, count }) => `${count} × ${size} ${unit}`).join(" + ") || "No plates"],
    ["Below reference weight", plan.difference > 0 && plan.difference < 0.005 ? `Less than 0.01 ${unit}` : load(plan.difference)],
  ];
}

function calculate(values: Values): Calculation {
  const estimates = estimate(values, "lift", "reps");
  const formula = values.formula as BenchFormula;
  if (!estimates || !formulas.includes(formula)) {
    return { error: "Enter a positive weight, one to ten completed repetitions, and a supported formula." };
  }
  const selected = estimates[formula];
  const unit = unitOf(values);
  const numbers = Object.values(estimates);
  const load = (weight: number) => `${format(weight, 1)} ${unit}`;
  const rows: [string, string][] = [
    ["Prediction formula", formula], ["Squat variation", variations.find(([id]) => id === values.variation)?.[1] ?? "Unspecified"],
    ...formulas.map((name): [string, string] => [name, load(estimates[name])]),
    ["Formula comparison range", `${format(Math.min(...numbers), 1)}–${load(Math.max(...numbers))}`],
  ];
  if (values.compare === "on") {
    const previous = estimate(values, "previous", "previousReps")?.[formula];
    if (previous === undefined) rows.push(["Previous set", "Enter a positive weight and one to ten completed repetitions."]);
    else {
      const difference = selected - previous;
      rows.push(["Previous estimated max", load(previous)], ["Estimated change", `${load(difference)} (${format(difference / previous * 100, 1)}%)`]);
    }
  }
  if (values.plates === "on") rows.push(...plateRows(values, selected));
  return {
    label: "Estimated squat one-rep max", value: load(selected), rows,
    note: "Compare sets using the same squat variation, depth, and equipment. Formula estimates and percentage weights are mathematical references for previously completed lifts.",
  };
}

function Chart({ values }: { values: Values }) {
  const max = estimate(values, "lift", "reps")?.[values.formula as BenchFormula];
  if (max === undefined) return null;
  const unit = unitOf(values);
  return <details className="estimate-actions">
    <summary>Show squat percentage chart</summary>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Squat percentage reference weights">
      <table><caption>Reference weights using the {values.formula} estimate</caption>
        <thead><tr><th scope="col">Percentage of estimated max</th><th scope="col">Weight ({unit})</th></tr></thead>
        <tbody>{trainingPercentages.map((percent) => <tr key={percent}>
          <th scope="row">{percent}%</th><td>{format(trainingWeight(max, percent), 1)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Replace the example with a previously completed squat set. Use the total weight of the bar and plates. Blank plate pair counts mean zero available pairs.">
    {(values) => <>
      <Chart values={values} />
      <p className="formula">For related strength estimates, see the <Link href="/calculators/bench-press-calculator">Bench Press Calculator</Link> or
        compare powerlifting performances with the <Link href="/calculators/dots-calculator">DOTS Calculator</Link>.</p>
    </>}
  </EstimateForm>;
}
