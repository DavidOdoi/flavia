"use client";

import { EstimateForm, format, type Field, type Values } from "@/components/estimate-form";
import { kgToPounds, poundsToKg } from "@/data/resting-energy";
import { walkingEnergy, walkingPresets } from "@/data/walking-energy";

const initial = { steps: "10000", weight: "70", weightUnit: "kg", speed: "3", method: "default",
  stepLength: "76.2", height: "175", sampleMeters: "20", sampleSteps: "26", population: "adult" };

function fields(values: Values): Field[] {
  const measurement: Field[] = [];
  if (values.method === "height") measurement.push({ id: "height", label: "Height (cm)", min: 1, max: 300 });
  if (values.method === "measured") measurement.push({ id: "stepLength", label: "Measured step length (cm)", min: 1, max: 300 });
  if (values.method === "assistant") measurement.push(
    { id: "sampleMeters", label: "Measured walking distance (m)", min: 0.1, max: 100000 },
    { id: "sampleSteps", label: "Steps counted over that distance", min: 1, max: 1000000, step: 1 },
  );
  return [
    { id: "population", label: "Age group", options: [["adult", "Adults aged 19–59"], ["other", "Outside the 19–59 age range"]] },
    { id: "steps", label: "Walking steps", min: 0, max: 1000000, step: 1 },
    { id: "weight", label: "Body weight", min: 1, max: 1500 },
    { id: "weightUnit", label: "Weight unit", options: [["kg", "Kilograms"], ["lb", "Pounds"]] },
    { id: "speed", label: "Average walking speed", options: walkingPresets.map(({ mph, met }) => [String(mph), `${mph} mph · ${met} MET`]) },
    { id: "method", label: "Step length method", options: [
      ["default", "Example assumption (76.2 cm)"], ["height", "Height-based approximation"],
      ["measured", "Measured step length"], ["assistant", "Distance ÷ counted steps"],
    ] },
    ...measurement,
  ];
}

function measurements(values: Values) {
  const preset = walkingPresets.find(({ mph }) => mph === Number(values.speed))!;
  const kg = values.weightUnit === "kg" ? Number(values.weight) : poundsToKg(Number(values.weight));
  const stepMeters = {
    default: 0.762, height: Number(values.height) * 0.415 / 100, measured: Number(values.stepLength) / 100,
    assistant: Number(values.sampleMeters) / Number(values.sampleSteps),
  }[values.method] ?? 0;
  return { preset, kg, stepMeters };
}

function calculate(values: Values) {
  if (values.population !== "adult") return { error: "These walking presets are intended for adults aged 19–59." };
  const { preset, kg, stepMeters } = measurements(values);
  if (!Number.isFinite(stepMeters) || stepMeters <= 0 || stepMeters > 3) return { error: "Enter a step length between zero and three meters." };
  const steps = Number(values.steps);
  const result = walkingEnergy(steps, kg, stepMeters, preset.mph, preset.met);
  const rows: [string, string][] = [
    ["Total calories", `${format(result.total)} kcal`], ["Resting component", `${format(result.resting)} kcal`],
    ["Distance", `${format(result.miles, 2)} mi · ${format(result.km, 2)} km`], ["Duration", `${format(result.minutes, 1)} min`],
    ["Walking speed", `${preset.mph} mph`], ["Step length", `${format(stepMeters * 100, 1)} cm`],
    ["2024 Adult Compendium", `${preset.met} MET · code ${preset.code}`],
    ["Active calories per step", steps ? format(result.active / steps, 4) : "Unavailable at zero steps"],
  ];
  return { label: "Estimated active calories", value: `${format(result.active)} kcal`, rows,
    note: "These are population estimates for level, firm-surface walking. Active calories subtract one standardized resting MET from the total." };
}

function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  if (id === "weightUnit" && values.weight) {
    next.weight = String(Number((value === "kg" ? poundsToKg : kgToPounds)(Number(values.weight)).toFixed(6)));
  }
  return next;
}

function ReferenceTable({ values }: { values: Values }) {
  const { preset, kg, stepMeters } = measurements(values);
  if (values.population !== "adult" || !kg || !stepMeters || stepMeters > 3 || kg > 1500) return null;
  return <details className="estimate-actions">
    <summary>Show step-count comparison</summary>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Walking energy by step count">
      <table><thead><tr><th>Steps</th><th>Miles</th><th>Active kcal</th><th>Total kcal</th></tr></thead>
        <tbody>{[1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 15000, 20000].map((steps) => {
          const result = walkingEnergy(steps, kg, stepMeters, preset.mph, preset.met);
          return <tr key={steps}><th scope="row">{format(steps)}</th><td>{format(result.miles, 2)}</td>
            <td>{format(result.active)}</td><td>{format(result.total)}</td></tr>;
        })}</tbody></table>
    </div>
  </details>;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Replace the example values with your walking measurements. A measured step length gives you a more personal estimate. The height method is a planning heuristic.">
    {(values) => <ReferenceTable values={values} />}
  </EstimateForm>;
}
