"use client";

import Link from "next/link";
import { EstimateForm, format, type Calculation, type Field, type Values } from "@/components/estimate-form";
import {
  heartRateMethods, isHeartRateAge, maximumHeartRateChartAges, maximumHeartRateEstimates, type HeartRateMethod,
} from "@/data/maximum-heart-rate";

const initial = { age: "35", method: "tanaka", recorded: "" };

const models = {
  traditional: {
    name: "Traditional", color: "#533d79", dash: undefined, expression: (age: number) => `220 − ${age}`,
    source: "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates",
  },
  tanaka: {
    name: "Tanaka", color: "#126a77", dash: "8 4", expression: (age: number) => `208 − 0.7 × ${age}`,
    source: "https://pubmed.ncbi.nlm.nih.gov/11153730/",
  },
  gulati: {
    name: "Gulati", color: "#92522d", dash: "2 5", expression: (age: number) => `206 − 0.88 × ${age}`,
    source: "https://pubmed.ncbi.nlm.nih.gov/20585008/",
  },
};

const fields: Field[] = [
  { id: "age", label: "Age in completed years", min: 18, max: 100, step: 1 },
  { id: "method", label: "Prediction formula", options: heartRateMethods.map((key) => [key, key === "gulati" ? "Gulati (study of asymptomatic women)" : models[key].name]) },
  { id: "recorded", label: "Previously recorded heart rate peak (bpm)", min: 0, optional: true },
];

function calculate(values: Values): Calculation {
  const age = Number(values.age);
  const estimates = maximumHeartRateEstimates(age);
  const method = values.method as HeartRateMethod;
  if (!estimates || !heartRateMethods.includes(method)) return { error: "Enter a whole age from 18 to 100 and choose a supported formula." };
  const selected = estimates[method];
  const bpm = (value: number) => `${format(value, 1)} bpm`;
  const rows: [string, string][] = [
    ["Selected formula", models[method].name],
    ["Calculation", `${models[method].expression(age)} = ${bpm(selected)}`],
    ...heartRateMethods.map((name): [string, string] => [models[name].name, bpm(estimates[name])]),
    ["Spread between formula estimates", bpm(Math.max(...Object.values(estimates)) - Math.min(...Object.values(estimates)))],
  ];
  if (values.recorded) {
    const recorded = Number(values.recorded);
    if (!Number.isFinite(recorded) || recorded <= 0) return { error: "Enter a previously recorded heart rate above zero or leave the field blank." };
    const difference = recorded - selected;
    rows.push(["Previously recorded peak", bpm(recorded)], ["Recorded peak minus prediction", `${difference > 0 ? "+" : ""}${bpm(difference)}`]);
  }
  return {
    label: "Predicted maximum heart rate", value: `${format(selected)} bpm`, rows,
    note: "These are population estimates. A recorded exercise peak can differ from a clinically measured maximum. Medications and cardiovascular conditions can affect your heart rate response. Discuss exercise intensity with a qualified healthcare professional if you have concerns.",
  };
}

function ReferenceChart({ age }: { age: number }) {
  const ages = maximumHeartRateChartAges(age);
  const points = ages.map((point) => ({ age: point, values: maximumHeartRateEstimates(point)! }));
  const first = ages[0];
  const last = ages[ages.length - 1];
  const minBpm = Math.floor(Math.min(...points.flatMap(({ values }) => Object.values(values))) / 10) * 10;
  const maxBpm = Math.ceil(Math.max(...points.flatMap(({ values }) => Object.values(values))) / 10) * 10;
  const x = (years: number) => 46 + (years - first) / (last - first) * 372;
  const y = (bpm: number) => 25 + (maxBpm - bpm) / (maxBpm - minBpm) * 155;
  const highlight = isHeartRateAge(age) ? maximumHeartRateEstimates(age) : null;
  const grid = Array.from({ length: Math.floor((maxBpm - minBpm) / 20) + 1 }, (_, index) => minBpm + index * 20);
  return <details className="estimate-actions heart-rate-chart">
    <summary>Show maximum heart rate chart by age</summary>
    <figure>
      <svg viewBox="0 0 440 225" role="img" aria-label="Predicted maximum heart rate declines with age in all three formulas. Exact values are listed in the following table.">
        {grid.map((tick) => <g key={tick}><line x1="46" x2="418" y1={y(tick)} y2={y(tick)} stroke="#d9cede" />
          <text x="38" y={y(tick) + 4} textAnchor="end">{tick}</text></g>)}
        <text x="46" y="16">bpm</text>
        <text x={x(first)} y="205" textAnchor="middle">{first}</text>
        <text x={x(last)} y="205" textAnchor="middle">{last}</text>
        <text x="232" y="218" textAnchor="middle">Age (years)</text>
        {highlight && <line x1={x(age)} x2={x(age)} y1="25" y2="180" stroke="#79688c" strokeDasharray="3 3" />}
        {heartRateMethods.map((method) => <g key={method}>
          <polyline points={points.map((point) => `${x(point.age)},${y(point.values[method])}`).join(" ")}
            fill="none" stroke={models[method].color} strokeWidth="2.8" strokeLinecap="round" strokeDasharray={models[method].dash} />
          {highlight && <circle cx={x(age)} cy={y(highlight[method])} r="4" fill={models[method].color} stroke="#fff" />}
        </g>)}
      </svg>
      <figcaption>Traditional uses a solid line, Tanaka uses dashes, and Gulati uses dots. The Gulati study involved asymptomatic women.
        {highlight && ` The vertical line marks the selected age of ${age}.`}</figcaption>
    </figure>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Maximum heart rate predictions by age">
      <table><caption>Age-based predictions in bpm</caption>
        <thead><tr><th scope="col">Age</th>{heartRateMethods.map((method) => <th scope="col" key={method}>{models[method].name}</th>)}</tr></thead>
        <tbody>{points.map(({ age: years, values }) => <tr key={years} className={years === age ? "current-age" : undefined}>
          <th scope="row">{years}{years === age ? " (selected)" : ""}</th>
          {heartRateMethods.map((method) => <td key={method}>{format(values[method], 1)}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={() => fields} calculate={calculate}
    description="Replace the example age with a whole number from 18 to 100. Use an existing exercise reading if you want to compare it with the prediction.">
    {(values) => <>
      <ReferenceChart age={Number(values.age)} />
      <p className="formula">Formula sources include the <a href={models.traditional.source}>American Heart Association</a>,
        {" "}<a href={models.tanaka.source}>Tanaka’s healthy-adult study</a>, and <a href={models.gulati.source}>Gulati’s study of asymptomatic women</a>.</p>
      <p className="formula">See the <Link href="/calculators/heart-rate-zone-calculator">Heart Rate Zone Calculator</Link> for zone comparisons or
        the <Link href="/calculators/vo2-max-calculator">VO2 Max Calculator</Link> for aerobic fitness estimates.</p>
    </>}
  </EstimateForm>;
}
