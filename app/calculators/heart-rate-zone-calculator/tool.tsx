"use client";

import { EstimateForm, format, type Field, type Values } from "@/components/estimate-form";

import { tanakaMaxHeartRate, traditionalMaxHeartRate } from "@/data/maximum-heart-rate";

const initial = { age: "30", source: "tanaka", maximum: "", resting: "60", method: "maximum", intensity: "65" };

function fields(values: Values): Field[] {
  return [
    { id: "source", label: "Maximum heart rate", options: [
      ["tanaka", "Tanaka (208 − 0.7 × age)"], ["traditional", "Traditional (220 − age)"], ["measured", "Previously measured"],
    ] },
    values.source === "measured"
      ? { id: "maximum", label: "Measured maximum (bpm)", min: 1, max: 300 }
      : { id: "age", label: "Age in years", min: 18, max: 100, step: 1 },
    { id: "method", label: "Zone calculation method", options: [
      ["maximum", "Maximum heart rate %"], ["reserve", "Karvonen heart rate reserve"], ["both", "Compare both methods"],
    ] },
    ...(values.method === "maximum" ? [] : [{ id: "resting", label: "Resting heart rate (bpm)", min: 1, max: 300 }]),
    { id: "intensity", label: "Custom intensity (%)", min: 50, max: 100 },
  ];
}

function calculate(values: Values) {
  const age = Number(values.age);
  const maximum = values.source === "measured" ? Number(values.maximum) : values.source === "tanaka" ? tanakaMaxHeartRate(age) : traditionalMaxHeartRate(age);
  const resting = Number(values.resting);
  const reserve = maximum - resting;
  const intensity = Number(values.intensity);
  if (values.method !== "maximum" && reserve <= 0) return { error: "Resting heart rate must be lower than maximum heart rate." };

  const byMaximum = (percent: number) => maximum * percent / 100;
  const byReserve = (percent: number) => resting + reserve * percent / 100;
  const range = (estimate: typeof byMaximum, lower: number, upper: number) =>
    `${format(estimate(lower))}–${format(estimate(upper))} bpm`;
  const zoneRange = (lower: number, upper: number) => {
    if (values.method === "both") return `Max ${range(byMaximum, lower, upper)} · Reserve ${range(byReserve, lower, upper)}`;
    return range(values.method === "reserve" ? byReserve : byMaximum, lower, upper);
  };
  const zone = Math.min(5, Math.floor((intensity - 50) / 10) + 1);
  const rows: [string, string][] = [[values.source === "measured" ? "Measured maximum" : "Estimated maximum", `${format(maximum)} bpm`]];
  if (values.method !== "maximum") rows.push(["Resting heart rate", `${format(resting)} bpm`], ["Heart rate reserve", `${format(reserve)} bpm`]);
  for (const [index, lower] of [50, 60, 70, 80, 90].entries()) {
    rows.push([`Zone ${index + 1} · ${lower}–${lower + 10}%`, zoneRange(lower, lower + 10)]);
  }
  rows.push([`Custom target · ${intensity}% (Zone ${zone})`, values.method === "both"
    ? `Max ${format(byMaximum(intensity))} bpm · Reserve ${format(byReserve(intensity))} bpm`
    : `${format((values.method === "reserve" ? byReserve : byMaximum)(intensity))} bpm`]);

  return { label: "Estimated Zone 2", value: zoneRange(60, 70), rows,
    note: values.method === "maximum" ? "Zone definitions vary by training system." :
      "Applying the same bands to heart rate reserve provides a mathematical comparison. The methods can represent different exercise intensities." };
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate}
    description="Replace the example values with your measurements. Medications and cardiovascular conditions can change your heart rate response. Ask a healthcare professional about appropriate exercise intensity if this applies to you." />;
}
