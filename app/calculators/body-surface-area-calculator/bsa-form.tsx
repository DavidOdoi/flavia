"use client";

import { useState } from "react";
import Link from "next/link";
import {
  bsaComparison, bsaExamples, bsaMethods, bsaPrimary, bsaSubstitution, bsaToSquareCm, bsaToSquareFeet,
  calculateBsa, estimateBsa, type BsaMethod,
} from "@/data/body-surface-area";
import { cmToInches, feetAndInchesToCm, kgToPounds, poundsToKg } from "@/data/resting-energy";

const methods = Object.keys(bsaMethods) as BsaMethod[];
const example = { cm: "180", kg: "80", feet: "", inches: "", pounds: "" };
const editNumber = new Intl.NumberFormat("en-US", { useGrouping: false, maximumFractionDigits: 6 }).format;
const squareCm = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format;

function MeasurementField({ id, label, value, onChange, error, step = "any" }: {
  id: string; label: string; value: string; onChange: (value: string) => void; error?: string; step?: string;
}) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className="field-control"><input id={id} type="number" inputMode={step === "1" ? "numeric" : "decimal"}
      min="0" step={step} required value={value} aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined} onChange={event => onChange(event.target.value)} /></div>
    {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
  </div>;
}

export function BsaForm() {
  const [metric, setMetric] = useState(true);
  const [method, setMethod] = useState<BsaMethod>("mosteller");
  const [fields, setFields] = useState(example);
  const [heightCm, setHeightCm] = useState(180);
  const [weightKg, setWeightKg] = useState(80);
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  const { estimates, spread, heightError, weightError } = calculateBsa(heightCm, weightKg);
  const selected = estimates?.[method];

  function clearExport() {
    setStatus("");
    setFallback("");
  }

  function edit(field: keyof typeof fields, value: string) {
    const next = { ...fields, [field]: value };
    const parsed = value === "" ? NaN : Number(value);
    setFields(next);
    clearExport();
    if (field === "cm") setHeightCm(parsed);
    if (field === "kg") setWeightKg(parsed);
    if (field === "pounds") setWeightKg(poundsToKg(parsed));
    if (field === "feet" || field === "inches") {
      const feet = Number(next.feet);
      const inches = Number(next.inches);
      const valid = next.feet !== "" && next.inches !== "" && Number.isInteger(feet) && feet >= 0
        && Number.isFinite(inches) && inches >= 0 && inches < 12;
      setHeightCm(valid ? feetAndInchesToCm(feet, inches) : NaN);
    }
  }

  function changeUnits(nextMetric: boolean) {
    if (metric === nextMetric) return;
    const validHeight = Number.isFinite(heightCm) && heightCm > 0;
    const validWeight = Number.isFinite(weightKg) && weightKg > 0;
    const inches = cmToInches(heightCm);
    const feet = Math.floor(inches / 12);
    const remainder = Number(editNumber(inches - feet * 12));
    setFields(nextMetric ? {
      ...fields, cm: validHeight ? editNumber(heightCm) : "", kg: validWeight ? editNumber(weightKg) : "",
    } : {
      ...fields, feet: validHeight ? String(remainder === 12 ? feet + 1 : feet) : "",
      inches: validHeight ? String(remainder === 12 ? 0 : remainder) : "",
      pounds: validWeight ? editNumber(kgToPounds(weightKg)) : "",
    });
    clearExport();
    setMetric(nextMetric);
  }

  function reset() {
    setFields(example);
    setHeightCm(180);
    setWeightKg(80);
    setMetric(true);
    setMethod("mosteller");
    clearExport();
  }

  function rows() {
    if (!estimates || spread === null || selected === undefined) return [];
    return [
      ["Selected method", bsaMethods[method].name, ""],
      ["Estimated surface area", bsaPrimary(selected), "m²"],
      ["Equivalent surface area", squareCm(bsaToSquareCm(selected)), "cm²"],
      ["Equivalent surface area", bsaPrimary(bsaToSquareFeet(selected)), "ft²"],
      ...methods.map((key) => [bsaMethods[key].name, bsaComparison(estimates[key]), "m²"]),
      ["Formula spread", bsaComparison(spread), "m²"],
    ];
  }

  async function copy() {
    const text = rows().map(([title, value, unit]) => `${title}: ${value}${unit ? ` ${unit}` : ""}`).join("\n");
    clearExport();
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Results copied.");
    } catch {
      setFallback(text);
      setStatus("Select and copy the text below.");
    }
  }

  function download() {
    const csv = [["Metric", "Value", "Unit"], ...rows()].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-bsa-estimate.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Results downloaded.");
  }

  return <section className="bsa-calculator" aria-label="Body surface area calculator">
    <div className="calculator-layout">
      <div className="panel bsa-inputs">
        <div className="form-heading"><h2>Your measurements</h2>
          <div className="units" role="group" aria-label="Measurement units">
            <button type="button" aria-pressed={metric} onClick={() => changeUnits(true)}>Metric</button>
            <button type="button" aria-pressed={!metric} onClick={() => changeUnits(false)}>Imperial</button>
          </div>
        </div>
        <p className="bsa-note">For adult educational use. The starting measurements are examples.</p>
        <div className="field-grid bsa-fields">
          <div className="field field-wide">
            <label htmlFor="bsa-method">Calculation method</label>
            <div className="field-control"><select id="bsa-method" value={method}
              onChange={(event) => { clearExport(); setMethod(event.target.value as BsaMethod); }}>
              {methods.map((key) => <option key={key} value={key}>{bsaMethods[key].name}</option>)}
            </select></div>
          </div>
          {metric ? <MeasurementField id="bsa-height" label="Height (cm)" value={fields.cm} onChange={(value) => edit("cm", value)}
            error={heightError ? "Enter a height between 60 and 300 cm." : undefined} /> : <>
            <MeasurementField id="bsa-feet" label="Height (feet)" value={fields.feet} step="1" onChange={(value) => edit("feet", value)} />
            <MeasurementField id="bsa-inches" label="Remaining inches" value={fields.inches} onChange={(value) => edit("inches", value)}
              error={heightError ? "Enter whole feet and 0 to less than 12 remaining inches. Total height must be 60–300 cm equivalent." : undefined} />
          </>}
          <MeasurementField id="bsa-weight" label={metric ? "Weight (kg)" : "Weight (lb)"} value={metric ? fields.kg : fields.pounds}
            onChange={(value) => edit(metric ? "kg" : "pounds", value)}
            error={weightError ? "Enter a weight between 10 and 800 kg equivalent." : undefined} />
        </div>
        <p className="bsa-note">These measurement limits are technical bounds for the calculator.</p>
        <button className="button bsa-action" type="button" onClick={reset}>Reset calculator</button>
      </div>
      <div className="panel result-panel bsa-results">
        <h2>Estimated body surface area</h2>
        <div role="status">
          {selected === undefined ? <p className="result-summary">Check your measurements to see an estimate.</p> :
            <p className="result-value" data-bsa-result>{bsaPrimary(selected)} m²</p>}
        </div>
        <p className="bsa-note"><strong>Educational estimate. Do not use it to determine medication doses or clinical treatment.</strong></p>
        {estimates && selected !== undefined && spread !== null && <>
          <p className="bsa-note">Using <a href={bsaMethods[method].source}>{bsaMethods[method].name}</a>.</p>
          <p className="bsa-equivalents">{squareCm(bsaToSquareCm(selected))} cm² · {bsaPrimary(bsaToSquareFeet(selected))} ft²</p>
          <h3>Compare formulas</h3>
          <dl className="result-breakdown">{methods.map((key) => <div key={key}>
            <dt>{bsaMethods[key].name}</dt><dd>{bsaComparison(estimates[key])} m²</dd>
          </div>)}</dl>
          <p className="bsa-note">Formula spread: {bsaComparison(spread)} m². The extra digits show differences between formulas. They do not establish clinical accuracy.</p>
          <details className="bsa-breakdown">
            <summary>Calculation breakdown</summary>
            <p>Using {editNumber(heightCm)} cm and {editNumber(weightKg)} kg:</p>
            <p>{bsaSubstitution(method, editNumber(heightCm), editNumber(weightKg))} ≈ {bsaPrimary(selected)} m².</p>
          </details>
          <div className="bsa-actions">
            <button className="button bsa-action" type="button" onClick={() => void copy()}>Copy results</button>
            <button className="button bsa-action" type="button" onClick={download}>Download CSV</button>
            <button className="button bsa-action" type="button" onClick={() => window.print()}>Print summary</button>
          </div>
        </>}
        <p className="bsa-note bsa-status" role="status">{status}</p>
        {fallback && <textarea className="bsa-copy" aria-label="Results text to copy" readOnly value={fallback} onFocus={(event) => event.target.select()} />}
      </div>
    </div>
    <details className="panel bsa-reference">
      <summary>Formula reference table</summary>
      <div className="calculator-table" tabIndex={0} role="region" aria-label="Illustrative body surface area reference table">
        <table>
          <caption>Hypothetical measurements using {bsaMethods[method].name}</caption>
          <thead><tr><th scope="col">Height</th><th scope="col">Weight</th><th scope="col">Estimated BSA</th></tr></thead>
          <tbody>{bsaExamples.map(([height, weight]) => <tr key={height}><th scope="row">{height} cm</th><td>{weight} kg</td><td>{bsaPrimary(estimateBsa(height, weight)[method])} m²</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <p className="bsa-note bsa-related">Measurements stay in this page while you use it. <Link href="/calculators/bmi">BMI Calculator</Link> · <Link href="/calculators/body-fat-percentage-calculator">Body Fat Percentage Calculator</Link> · <Link href="/calculators/basal-metabolic-rate-calculator">Basal Metabolic Rate Calculator</Link></p>
  </section>;
}
