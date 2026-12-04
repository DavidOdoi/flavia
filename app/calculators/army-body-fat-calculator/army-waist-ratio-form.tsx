"use client";

import { useState } from "react";
import Link from "next/link";
import { armyCompositionPolicy as policy } from "@/data/army-composition-policy";
import {
  armyThresholdLabel, calculateArmyRatio, displayDistance, exampleDraft, parseHeight, parseWaist,
  type MeasurementUnit,
} from "@/data/army-waist-ratio";

function MeasurementInput({ id, label, value, error, onChange }: {
  id: string; label: string; value: string; error?: string; onChange: (value: string) => void;
}) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className="field-control">
      <input id={id} type="text" inputMode="decimal" value={value} required maxLength={64} aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)} />
    </div>
    {error && <p id={`${id}-error`} className="field-error">{error}</p>}
  </div>;
}

const unitLabels = { inches: "Inches", "feet-inches": "Feet and inches", centimeters: "Centimeters" };

export function ArmyWaistRatioForm() {
  const [unit, setUnit] = useState<MeasurementUnit>("inches");
  const [fields, setFields] = useState(exampleDraft);
  const [height, setHeight] = useState(() => parseHeight(exampleDraft, "inches"));
  const [waist, setWaist] = useState(() => parseWaist(exampleDraft.waist, "inches"));
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState("");
  const { result, heightError, waistError } = calculateArmyRatio(height, waist);
  const label = unit === "centimeters" ? "cm" : "in";
  const splitHeight = unit === "feet-inches";

  function clearExport() {
    setStatus("");
    setFallback("");
  }

  function edit(field: keyof typeof fields, value: string) {
    const next = { ...fields, [field]: value };
    clearExport();
    setFields(next);
    if (field === "waist") setWaist(parseWaist(value, unit));
    else setHeight(parseHeight(next, unit));
  }

  function changeUnits(next: MeasurementUnit) {
    clearExport();
    setFields({ ...displayDistance(height, next, true), waist: displayDistance(waist, next).height });
    setUnit(next);
  }

  function reset() {
    clearExport();
    setFields(exampleDraft);
    setHeight(parseHeight(exampleDraft, "inches"));
    setWaist(parseWaist(exampleDraft.waist, "inches"));
    setUnit("inches");
  }

  function summaryRows() {
    if (!result) return [];
    return [
      ["Recorded ratio", result.recorded],
      ["Approximate unrecorded ratio", result.approximate],
      ["Numerical threshold in the directive", armyThresholdLabel],
      ["Comparison", `${result.comparison} the published numerical threshold`],
      ["Policy reference", policy.directive],
      ["Policy review", policy.lastVerified ?? "Based on the supplied policy research"],
    ];
  }

  async function copyResults() {
    const text = summaryRows().map(([key, value]) => `${key}: ${value}`).join("\n");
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
    const csv = [["Metric", "Value"], ...summaryRows()].map((row) => row.join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-waist-to-height-ratio.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Results downloaded.");
  }

  return <section className="army-ratio-tool" aria-label="Waist-to-height ratio calculator">
    <div className="calculator-layout">
      <div className="panel army-inputs">
        <h2>Your measurements</h2>
        <p className="army-note">The starting measurements are examples. Official Army assessments use inches.</p>
        <div className="field army-unit-field">
          <label htmlFor="army-units">Measurement units</label>
          <div className="field-control"><select id="army-units" value={unit} onChange={(event) => changeUnits(event.target.value as MeasurementUnit)}>
            {Object.entries(unitLabels).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select></div>
        </div>
        <div className="field-grid">
          {splitHeight ? <>
            <MeasurementInput id="army-height-feet" label="Height (feet)" value={fields.feet} onChange={(value) => edit("feet", value)} />
            <MeasurementInput id="army-height-inches" label="Remaining inches" value={fields.inches} onChange={(value) => edit("inches", value)}
              error={heightError ? "Enter whole feet and 0 to less than 12 remaining inches. Total height must be 60–300 cm equivalent." : undefined} />
          </> : <MeasurementInput id="army-height" label={`Standing height (${label})`} value={fields.height} onChange={(value) => edit("height", value)}
            error={heightError ? "Enter a height between 60 and 300 cm equivalent." : undefined} />}
          <MeasurementInput id="army-waist" label={`Waist at navel level (${label})`} value={fields.waist} onChange={(value) => edit("waist", value)}
            error={waistError ? "Enter a waist measurement between 20 and 400 cm equivalent." : undefined} />
        </div>
        <p className="army-note">The input ranges are technical limits for this tool. Unit conversions keep the original measurements for the ratio.</p>
        <button type="button" className="button army-action" onClick={reset}>Reset calculator</button>
      </div>
      <div className="panel result-panel army-results">
        <h2>Waist-to-height ratio</h2>
        <div role="status">
          {result ? <>
            <p className="result-value" data-army-ratio>{result.recorded}</p>
            <p>{result.comparison} the published numerical threshold.</p>
          </> : <p className="result-summary">Check the highlighted measurements to see your ratio.</p>}
        </div>
        {result && <>
          <dl className="result-breakdown">
            <div><dt>Approximate unrecorded ratio</dt><dd>{result.approximate}</dd></div>
            <div><dt>Published threshold</dt><dd>{armyThresholdLabel}</dd></div>
          </dl>
          <p className="army-note">The directive’s numerical requirement is strictly below {armyThresholdLabel}.</p>
          <details className="army-breakdown">
            <summary>Calculation breakdown</summary>
            <p>Waist circumference ÷ standing height. The calculator uses exact decimal inputs and discards digits after the third decimal place for the recorded ratio.</p>
          </details>
          <div className="army-actions">
            <button className="button army-action" type="button" onClick={() => void copyResults()}>Copy results</button>
            <button className="button army-action" type="button" onClick={download}>Download CSV</button>
            <button className="button army-action" type="button" onClick={() => window.print()}>Print summary</button>
          </div>
        </>}
        <p role="status" className="army-note army-status">{status}</p>
        {fallback && <textarea className="army-copy" aria-label="Results text to copy" value={fallback} readOnly onFocus={(event) => event.target.select()} />}
        <p className="army-note">Unofficial educational result. Flavia Wellness is independent of the U.S. Army. <a href={policy.sources.policy}>{policy.directive} policy resources</a></p>
        <p className="army-note">{policy.lastVerified ? `Official policy last checked ${policy.lastVerified}.` : "Based on the cited July 2026 policy. Consult Army guidance for updates."}</p>
      </div>
    </div>
    <p className="army-note army-related">Measurements stay in this page while you use it. <Link href="/calculators/body-fat-percentage-calculator">Body Fat Percentage Calculator</Link> · <Link href="/calculators">Calculator directory</Link></p>
  </section>;
}
