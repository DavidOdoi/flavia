"use client";

import { EstimateForm, format, type Field, type Values } from "@/components/estimate-form";
import { poundsToKg, kgToPounds } from "@/data/resting-energy";

const initial = {
  method: "ratio", resting: "60", maximum: "180", age: "35", equation: "female",
  weight: "", rockportWeight: "70", weightUnit: "kg", minutes: "14", seconds: "30",
  end: "140", distance: "2400", distanceUnit: "m",
};
const metersPerUnit: Record<string, number> = { m: 1, km: 1000, mi: 1609.344 };

function fields(values: Values): Field[] {
  const method: Field = { id: "method", label: "Estimation method", options: [
    ["ratio", "Heart rate ratio"], ["rockport", "Rockport one-mile walk"], ["cooper", "Cooper 12-minute run"],
  ] };
  const unit: Field = { id: "weightUnit", label: "Weight unit", options: [["kg", "Kilograms"], ["lb", "Pounds"]] };
  if (values.method === "rockport") return [method,
    { id: "equation", label: "Research equation", options: [["female", "Female"], ["male", "Male"]] },
    { id: "age", label: "Age", min: 30, max: 69, step: 1 }, unit,
    { id: "rockportWeight", label: "Body weight", min: 1, max: 1500 },
    { id: "end", label: "Finishing heart rate (bpm)", min: 1, max: 300, step: 1 },
    { id: "minutes", label: "Walk time (minutes)", min: 0, max: 60, step: 1 },
    { id: "seconds", label: "Walk time (seconds)", min: 0, max: 59, step: 1 },
  ];
  const measurements: Field[] = values.method === "cooper" ? [
    { id: "distance", label: "Distance covered", min: 0.001 },
    { id: "distanceUnit", label: "Distance unit", options: [["m", "Meters"], ["km", "Kilometers"], ["mi", "Miles"]] },
  ] : [
    { id: "resting", label: "Resting heart rate (bpm)", min: 1, max: 300, step: 1 },
    { id: "maximum", label: "Measured maximum heart rate (bpm)", min: 1, max: 300, step: 1 },
  ];
  return [method, ...measurements, unit, { id: "weight", label: "Body weight", min: 1, max: 1500, optional: true }];
}

function calculate(values: Values) {
  const rows: [string, string][] = [];
  const weight = Number(values.method === "rockport" ? values.rockportWeight : values.weight);
  const kg = values.weightUnit === "lb" ? poundsToKg(weight) : weight;
  let estimate: number;
  let limitation: string;
  if (values.method === "rockport") {
    const time = Number(values.minutes) + Number(values.seconds) / 60;
    if (time <= 0) return { error: "Enter a walk time greater than zero." };
    estimate = 132.853 - 0.0769 * kgToPounds(kg) - 0.3877 * Number(values.age) +
      6.315 * Number(values.equation === "male") - 3.2649 * time - 0.1565 * Number(values.end);
    rows.push(["Walk time", `${format(time, 2)} min`]);
    limitation = "The original Rockport study evaluated adults aged 30–69.";
  } else if (values.method === "cooper") {
    const meters = Number(values.distance) * metersPerUnit[values.distanceUnit];
    estimate = (meters - 504.9) / 44.73;
    rows.push(["Distance in 12 minutes", `${format(meters, 1)} m`], ["Average speed", `${format(meters / 200, 1)} km/h`],
      ["Average pace", `${format(12000 / meters, 2)} min/km`]);
    limitation = "Use a distance from a standardized 12-minute assessment.";
  } else {
    const resting = Number(values.resting);
    const maximum = Number(values.maximum);
    if (maximum <= resting) return { error: "Maximum heart rate must be higher than resting heart rate." };
    estimate = 15.3 * maximum / resting;
    rows.push(["Maximum ÷ resting heart rate", format(maximum / resting, 2)]);
    limitation = "The original heart rate ratio study involved well-trained men aged 21–51.";
  }
  if (!Number.isFinite(estimate) || estimate <= 0) return { error: "These measurements produce an estimate outside the equation’s useful range. Check your recorded values." };
  if (kg > 0) rows.push(["Absolute VO2 max", `${format(estimate * kg / 1000, 2)} L/min`]);
  return { label: "Estimated VO2 max", value: `${format(estimate, 1)} mL/kg/min`, rows, note: limitation };
}

function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  if (id === "weightUnit") {
    const convert = value === "kg" ? poundsToKg : kgToPounds;
    for (const key of ["weight", "rockportWeight"]) {
      if (values[key]) next[key] = String(Number(convert(Number(values[key])).toFixed(6)));
    }
  }
  if (id === "distanceUnit" && values.distance) {
    next.distance = String(Number((Number(values.distance) * metersPerUnit[values.distanceUnit] / metersPerUnit[value]).toFixed(6)));
  }
  return next;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Choose a method and enter measurements you have already recorded. These equations estimate aerobic fitness." />;
}
