"use client";

import { useState } from "react";
import Link from "next/link";
import {
  bodyFatMethods, bodyFatNumber, bodyFatResultRows, bodyFatSources, calculateBodyFat, exampleMeasurements,
  fromMetric, measurementKeys, measurementUnit, toMetric,
  type BodyFatMethod, type Equation, type Measurement, type MeasurementUnit,
} from "@/data/body-fat";

const exampleFields = { height: "180", waist: "90", weight: "81" };
const labels = { height: "Height", waist: "Waist circumference", weight: "Weight" };
const fieldNumber = new Intl.NumberFormat("en-US", { useGrouping: false, maximumFractionDigits: 2 });

export function BodyFatForm() {
  const [units, setUnits] = useState<MeasurementUnit>("metric");
  const [method, setMethod] = useState<BodyFatMethod>("rfm");
  const [equation, setEquation] = useState<Equation>("male");
  const [age, setAge] = useState("30");
  const [fields, setFields] = useState(exampleFields);
  const [measurements, setMeasurements] = useState(exampleMeasurements);
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState("");
  const { result, errors } = calculateBodyFat({ ...measurements, age: Number(age), equation, method });

  function clearExport() {
    setNotice("");
    setFallback("");
  }

  function updateMeasurement(field: Measurement, value: string) {
    clearExport();
    setFields({ ...fields, [field]: value });
    setMeasurements({ ...measurements, [field]: value === "" ? null : toMetric(Number(value), field, units) });
  }

  function changeUnits(next: MeasurementUnit) {
    if (next === units) return;
    const converted = { ...fields };
    for (const field of measurementKeys) {
      const value = measurements[field];
      if (value !== null && Number.isFinite(value)) converted[field] = fieldNumber.format(fromMetric(value, field, next));
    }
    clearExport();
    setFields(converted);
    setUnits(next);
  }

  function reset() {
    clearExport();
    setUnits("metric");
    setMethod("rfm");
    setEquation("male");
    setAge("30");
    setMeasurements(exampleMeasurements);
    setFields(exampleFields);
  }

  async function copy() {
    if (!result) return;
    const text = [bodyFatMethods[method], ...bodyFatResultRows(result, units).map(([label, value, unit]) =>
      `${label}: ${value}${unit === "%" ? "%" : ` ${unit}`}`,
    )].join("\n");
    setFallback("");
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Results copied.");
    } catch {
      setFallback(text);
      setNotice("Select and copy the text below.");
    }
  }

  function download() {
    if (!result) return;
    const csv = [["Metric", "Value", "Unit"], ["Estimation method", bodyFatMethods[method], ""],
      ...bodyFatResultRows(result, units)].map((row) => row.join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-body-fat-estimate.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Results downloaded.");
  }

  return <section className="body-fat-calculator" aria-label="Body composition calculator">
    <div className="calculator-layout">
      <div className="panel">
        <div className="form-heading"><h2>Your measurements</h2>
          <div className="units" role="group" aria-label="Measurement units">
            <button type="button" aria-pressed={units === "metric"} onClick={() => changeUnits("metric")}>Metric</button>
            <button type="button" aria-pressed={units === "imperial"} onClick={() => changeUnits("imperial")}>Imperial</button>
          </div>
        </div>
        <p className="body-fat-note">For adults 20 and older. This calculator is unsuitable during pregnancy. Starting measurements are examples.</p>
        <div className="field-grid">
          <div className="field field-wide">
            <label htmlFor="body-fat-method">Calculation method</label>
            <div className="field-control"><select id="body-fat-method" value={method}
              onChange={(event) => { clearExport(); setMethod(event.target.value as BodyFatMethod); }}>
              {Object.entries(bodyFatMethods).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select></div>
          </div>
          <div className="field">
            <label htmlFor="body-fat-equation">Research equation</label>
            <div className="field-control"><select id="body-fat-equation" value={equation} aria-describedby="body-fat-equation-note"
              onChange={(event) => { clearExport(); setEquation(event.target.value as Equation); }}>
              <option value="male">Male</option><option value="female">Female</option>
            </select></div>
            <p id="body-fat-equation-note" className="body-fat-note">Categories used in the original research may only partly reflect individual physiology.</p>
          </div>
          <div className="field">
            <label htmlFor="body-fat-age">Age in years</label>
            <div className="field-control"><input id="body-fat-age" type="number" inputMode="numeric" min="20" max="125" step="1" required
              value={age} aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? "body-fat-age-error" : undefined}
              onChange={(event) => { clearExport(); setAge(event.target.value); }} /></div>
            {errors.age && <p className="field-error" id="body-fat-age-error">{errors.age}</p>}
          </div>
          {measurementKeys.map((field) => {
            const optional = (field === "weight" && method === "rfm") || (field === "waist" && method === "bmi");
            const unit = measurementUnit(field, units);
            return <div className="field" key={field}>
              <label htmlFor={`body-fat-${field}`}>{labels[field]} ({unit}){optional && <small> Optional</small>}</label>
              <div className="field-control"><input id={`body-fat-${field}`} type="number" inputMode="decimal" min="0" step="any"
                value={fields[field]} required={!optional} aria-invalid={Boolean(errors[field])}
                aria-describedby={errors[field] ? `body-fat-${field}-error` : undefined}
                onChange={(event) => updateMeasurement(field, event.target.value)} /></div>
              {errors[field] && <p className="field-error" id={`body-fat-${field}-error`}>{errors[field]}</p>}
            </div>;
          })}
        </div>
        <button type="button" className="button body-fat-action" onClick={reset}>Reset calculator</button>
      </div>
      <div className="panel result-panel">
        <h2>Estimated body composition</h2>
        <div role="status">
          {result ? <p className="result-value" data-body-fat-result>{bodyFatNumber.format(result.bodyFat)}%</p>
            : <p className="result-summary">{errors.result ?? "Check the highlighted fields to see your estimate."}</p>}
        </div>
        {result && <>
          <p className="body-fat-note">Using <a href={bodyFatSources[method]}>{bodyFatMethods[method]}</a>.</p>
          <div className="body-fat-bar" aria-hidden="true"><span style={{ width: `${result.bodyFat}%` }} /></div>
          <dl className="result-breakdown">
            {bodyFatResultRows(result, units).slice(1, result.fatMass === null ? 2 : 4).map(([label, value, unit]) =>
              <div key={label}><dt>{label}</dt><dd>{value}{unit === "%" ? "%" : ` ${unit}`}</dd></div>,
            )}
          </dl>
          {result.fatMass === null && <p className="body-fat-note">Add your weight to estimate fat mass and fat-free mass.</p>}
          {result.comparison && <div className="body-fat-comparison">
            <h3>Compare Methods</h3>
            <dl className="result-breakdown">
              <div><dt>Relative Fat Mass</dt><dd>{bodyFatNumber.format(result.comparison.rfm)}%</dd></div>
              <div><dt>Deurenberg BMI-based</dt><dd>{bodyFatNumber.format(result.comparison.bmi)}%</dd></div>
            </dl>
            <p className="body-fat-note">Difference: {bodyFatNumber.format(result.comparison.difference)} percentage points. This is the gap between estimates.</p>
          </div>}
          {result.bmiOutsideSample && (method === "bmi" || result.comparison) &&
            <p className="body-fat-note">The BMI-based estimate extends beyond the original study’s reported adult age or overall BMI range. Its upper age was 83 and overall BMI range was approximately 13.9–40.9.</p>}
          <p className="body-fat-note">Results are rounded to one decimal place for readability. This is an educational estimate, and its accuracy varies by individual.</p>
          <div className="body-fat-actions">
            <button className="button body-fat-action" type="button" onClick={() => void copy()}>Copy results</button>
            <button className="button body-fat-action" type="button" onClick={download}>Download CSV</button>
          </div>
        </>}
        <p className="body-fat-note" role="status">{notice}</p>
        {fallback && <textarea className="body-fat-copy" aria-label="Results text to copy" value={fallback} readOnly onFocus={(event) => event.target.select()} />}
      </div>
    </div>
    <details className="panel body-fat-guide">
      <summary>How to measure your waist for RFM</summary>
      <ol>
        <li>Stand upright and relax your abdomen.</li>
        <li>Locate the upper edge of your right hip bone.</li>
        <li>Wrap a flexible tape horizontally around your waist at that level.</li>
        <li>Keep the tape snug without pressing into the skin.</li>
        <li>Take the measurement at the end of a normal breath out.</li>
      </ol>
      <p className="body-fat-note"><a href={bodyFatSources.waist}>CDC NHANES body measurement procedures</a></p>
    </details>
    <p className="body-fat-note">Calculations checked <time dateTime="2026-12-04">December 4, 2026</time>. Your entries stay in this page while you use it. <Link href="/calculators/bmi">BMI Calculator</Link> · <Link href="/calculators/tdee">Daily Calorie Calculator</Link></p>
  </section>;
}
