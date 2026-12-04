"use client";

import { EstimateForm, format, type Field, type Values } from "@/components/estimate-form";
import { poundsToKg, kgToPounds } from "@/data/resting-energy";
import { adultBmi, adultBmiCategory, bmiDecimals } from "@/data/senior-bmi";

const initial = { age: "70", unit: "metric", height: "165", kg: "70", feet: "5", inches: "4.96", pounds: "154.323584",
  canonicalHeight: "165", canonicalKg: "70" };

function fields(values: Values): Field[] {
  const shared: Field[] = [
    { id: "age", label: "Age in years", min: 65, max: 120, step: 1 },
    { id: "unit", label: "Measurement units", options: [["metric", "Metric (cm and kg)"], ["imperial", "Imperial (ft, in and lb)"]] },
  ];
  return values.unit === "metric" ? [...shared,
    { id: "height", label: "Height (cm)", min: 1, max: 300 },
    { id: "kg", label: "Weight (kg)", min: 1, max: 750 },
  ] : [...shared,
    { id: "feet", label: "Height (feet)", min: 0, max: 9, step: 1 },
    { id: "inches", label: "Additional inches", min: 0, max: 11.999999999 },
    { id: "pounds", label: "Weight (lb)", min: 1, max: 1654 },
  ];
}

function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  if (id === "height") next.canonicalHeight = value;
  if (id === "kg") next.canonicalKg = value;
  if (id === "feet" || id === "inches") {
    next.canonicalHeight = next.feet && next.inches ? String((Number(next.feet) * 12 + Number(next.inches)) * 2.54) : "";
  }
  if (id === "pounds") next.canonicalKg = value ? String(poundsToKg(Number(value))) : "";
  const asInput = (number: number) => String(Number(number.toFixed(6)));
  if (id === "unit" && value === "imperial") {
    if (next.canonicalHeight) {
      const inches = Number(asInput(Number(next.canonicalHeight) / 2.54));
      next.feet = String(Math.floor(inches / 12));
      next.inches = asInput(inches % 12);
    } else {
      next.feet = "";
      next.inches = "";
    }
    next.pounds = next.canonicalKg ? asInput(kgToPounds(Number(next.canonicalKg))) : "";
  }
  if (id === "unit" && value === "metric") {
    next.height = next.canonicalHeight ? asInput(Number(next.canonicalHeight)) : "";
    next.kg = next.canonicalKg ? asInput(Number(next.canonicalKg)) : "";
  }
  return next;
}

function calculate(values: Values) {
  const cm = Number(values.canonicalHeight);
  const kg = Number(values.canonicalKg);
  if (cm < 1 || cm > 300 || kg < 1 || kg > 750) return { error: "Enter a height of 1–300 cm and a weight of 1–750 kg, or their imperial equivalents." };
  const value = adultBmi(kg, cm);
  const digits = bmiDecimals(value);
  const metric = values.unit === "metric";
  const rows: [string, string][] = [
    ["CDC adult classification", adultBmiCategory(value)!],
    ["Age", `${values.age} years`],
    ["Height", metric ? `${format(cm, 2)} cm` : `${values.feet} ft ${values.inches} in`],
    ["Weight", metric ? `${format(kg, 2)} kg` : `${values.pounds} lb`],
    ["Metric calculation", `${format(kg, 2)} kg ÷ (${format(cm / 100, 4)} m)²`],
  ];
  if (digits > 1) rows.push(["Display precision", "Extra decimal places preserve the category boundary."]);
  return { label: "Body mass index", value: format(value, digits), rows,
    note: "BMI is an educational screening measure. In adults aged 65 and older, muscle strength, nutritional status, and recent weight changes provide additional context. Seek professional assessment for unexpected weight loss, persistent appetite problems, or increasing weakness." };
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Replace the example measurements with yours. This calculator applies the standard adult BMI formula and explains how to interpret it at age 65 or older.">
    {({ unit }) => {
      const imperial = unit === "imperial";
      const heights = imperial ? [60, 63, 66, 69, 72] : [150, 160, 170, 180];
      const weights = imperial ? [110, 132, 154, 176, 198] : [50, 60, 70, 80, 90];
      return <details className="estimate-actions"><summary>Show BMI reference table</summary>
        <div className="calculator-table" tabIndex={0} role="region" aria-label="Illustrative BMI by height and weight">
          <table>
            <caption>Examples only. Heights in {imperial ? "inches" : "cm"} and weights in {imperial ? "lb" : "kg"}.</caption>
            <thead><tr><th scope="col">Height</th>{weights.map((weight) => <th scope="col" key={weight}>{weight}</th>)}</tr></thead>
            <tbody>{heights.map((height) => <tr key={height}><th scope="row">{height}</th>{weights.map((weight) =>
              <td key={weight}>{format(adultBmi(imperial ? poundsToKg(weight) : weight, imperial ? height * 2.54 : height), 1)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>;
    }}
  </EstimateForm>;
}
