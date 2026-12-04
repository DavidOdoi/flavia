"use client";

import { useState } from "react";
import Link from "next/link";
import {
  calculateRestingEnergy, cmToInches, feetAndInchesToCm, kcalToKilojoules, kgToPounds, poundsToKg,
  restingEnergyAge, restingEnergyBreakdown, restingEnergyNumber, restingMethods,
  type ResearchEquation, type RestingMethod,
} from "@/data/resting-energy";

const example = { age: "30", cm: "175", kg: "75", feet: "", inches: "", pounds: "" };
const fieldNumber = new Intl.NumberFormat("en-US", { useGrouping: false, maximumFractionDigits: 6 });
const whole = restingEnergyNumber.format;

function NumberField({ id, label, value, setValue, error, min = 0, max, step = "any" }: {
  id: string; label: string; value: string; setValue: (value: string) => void;
  error?: string; min?: number; max?: number; step?: string;
}) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className="field-control"><input id={id} type="number" inputMode={step === "1" ? "numeric" : "decimal"}
      min={min} max={max} step={step} required value={value} aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => setValue(event.target.value)} /></div>
    {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
  </div>;
}

export function BmrForm() {
  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [equation, setEquation] = useState<ResearchEquation>("male");
  const [method, setMethod] = useState<RestingMethod>("mifflin");
  const [fields, setFields] = useState(example);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(75);
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState("");
  const input = { heightCm, weightKg, age: Number(fields.age), equation };
  const { estimates, errors } = calculateRestingEnergy(input);
  const selected = estimates?.[method];
  const breakdown = estimates ? restingEnergyBreakdown(method, input) : null;
  const metric = units === "metric";

  function clearExport() {
    setNotice("");
    setFallback("");
  }

  function edit(field: keyof typeof example, value: string) {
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

  function changeUnits(next: typeof units) {
    if (units === next) return;
    const inches = cmToInches(heightCm);
    const feet = Math.floor(inches / 12);
    const inchesPart = Number(fieldNumber.format(inches - feet * 12));
    const validHeight = Number.isFinite(heightCm) && heightCm > 0;
    const validWeight = Number.isFinite(weightKg) && weightKg > 0;
    setFields(next === "metric" ? {
      ...fields, cm: validHeight ? fieldNumber.format(heightCm) : "", kg: validWeight ? fieldNumber.format(weightKg) : "",
    } : {
      ...fields,
      feet: validHeight ? String(inchesPart === 12 ? feet + 1 : feet) : "",
      inches: validHeight ? String(inchesPart === 12 ? 0 : inchesPart) : "",
      pounds: validWeight ? fieldNumber.format(kgToPounds(weightKg)) : "",
    });
    clearExport();
    setUnits(next);
  }

  function reset() {
    setFields(example);
    setHeightCm(175);
    setWeightKg(75);
    setUnits("metric");
    setEquation("male");
    setMethod("mifflin");
    clearExport();
  }

  function rows() {
    if (!estimates || selected === undefined) return [];
    return [
      ["Selected formula", restingMethods[method].name, ""],
      ["Estimated resting energy", whole(selected), "kcal/day"],
      ["Equivalent energy", whole(kcalToKilojoules(selected)), "kJ/day"],
      ["Mifflin-St Jeor", whole(estimates.mifflin), "kcal/day"],
      ["Revised Harris-Benedict", whole(estimates.harris), "kcal/day"],
      ["Formula difference", whole(estimates.difference), "kcal/day"],
    ];
  }

  async function copy() {
    const summary = rows().map(([label, value, unit]) => `${label}: ${value}${unit ? ` ${unit}` : ""}`).join("\n");
    clearExport();
    try {
      await navigator.clipboard.writeText(summary);
      setNotice("Results copied.");
    } catch {
      setFallback(summary);
      setNotice("Select and copy the text below.");
    }
  }

  function download() {
    const csv = [["Metric", "Value", "Unit"], ...rows()].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-bmr-estimate.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Results downloaded.");
  }

  return <section className="bmr-calculator" aria-label="Resting energy calculator">
    <div className="calculator-layout">
      <div className="panel bmr-inputs">
        <div className="form-heading"><h2>Your measurements</h2>
          <div className="units" role="group" aria-label="Measurement units">
            <button type="button" aria-pressed={metric} onClick={() => changeUnits("metric")}>Metric</button>
            <button type="button" aria-pressed={!metric} onClick={() => changeUnits("imperial")}>Imperial</button>
          </div>
        </div>
        <p className="bmr-note">For adults aged 19–78. The starting measurements are examples. Use specialized guidance for pregnancy, breastfeeding, or clinical nutrition.</p>
        <div className="field-grid bmr-fields">
          <div className="field field-wide">
            <label htmlFor="bmr-method">Calculation method</label>
            <div className="field-control"><select id="bmr-method" value={method} onChange={(event) => { clearExport(); setMethod(event.target.value as RestingMethod); }}>
              {Object.entries(restingMethods).map(([key, value]) => <option key={key} value={key}>{value.name}</option>)}
            </select></div>
          </div>
          <div className="field">
            <label htmlFor="bmr-equation">Research equation</label>
            <div className="field-control"><select id="bmr-equation" value={equation} onChange={(event) => { clearExport(); setEquation(event.target.value as ResearchEquation); }}>
              <option value="male">Male</option><option value="female">Female</option>
            </select></div>
          </div>
          <NumberField id="bmr-age" label="Age in years" value={fields.age} setValue={(value) => edit("age", value)}
            min={restingEnergyAge.min} max={restingEnergyAge.max} step="1" error={errors.age} />
          {metric ? <NumberField id="bmr-cm" label="Height (cm)" value={fields.cm} setValue={(value) => edit("cm", value)} error={errors.heightCm} />
            : <>
              <NumberField id="bmr-feet" label="Height (feet)" step="1" value={fields.feet} setValue={(value) => edit("feet", value)} />
              <NumberField id="bmr-inches" label="Height (inches)" value={fields.inches} setValue={(value) => edit("inches", value)}
                error={Number.isFinite(heightCm) ? errors.heightCm : "Enter whole feet and the remaining inches (0 up to 12)."} />
            </>}
          <NumberField id="bmr-weight" label={metric ? "Weight (kg)" : "Weight (lb)"} value={metric ? fields.kg : fields.pounds}
            setValue={(value) => edit(metric ? "kg" : "pounds", value)} error={errors.weightKg} />
        </div>
        <button type="button" className="button bmr-action" onClick={reset}>Reset calculator</button>
      </div>
      <div className="panel result-panel bmr-results">
        <h2>Estimated resting energy</h2>
        <div role="status">
          {selected === undefined ? <p className="result-summary">{errors.result ?? "Check the highlighted fields to see your estimate."}</p> : <>
            <p className="result-value" data-bmr-result>{whole(selected)} kcal/day</p>
            <p className="bmr-equivalent">{whole(kcalToKilojoules(selected))} kJ/day</p>
          </>}
        </div>
        <p className="bmr-note"><strong>Estimated resting energy expenditure, not a recommended daily calorie intake.</strong></p>
        {estimates && breakdown && <>
          <p className="bmr-note">Using <a href={restingMethods[method].source}>{restingMethods[method].name}</a>.</p>
          <h3 className="bmr-comparison-title">Formula Comparison</h3>
          <dl className="bmr-comparison">
            <div><dt>Mifflin-St Jeor</dt><dd>{whole(estimates.mifflin)} kcal/day</dd></div>
            <div><dt>Revised Harris-Benedict</dt><dd>{whole(estimates.harris)} kcal/day</dd></div>
          </dl>
          <p className="bmr-note">The two estimates differ by {whole(estimates.difference)} kcal/day.</p>
          <details className="bmr-details">
            <summary>Calculation breakdown</summary>
            <p>({breakdown.weight} × {fieldNumber.format(weightKg)} kg) + ({breakdown.height} × {fieldNumber.format(heightCm)} cm)
              {" − "}({breakdown.age} × {input.age} years) {breakdown.intercept < 0 ? "−" : "+"} {Math.abs(breakdown.intercept)}
              {" = "}{whole(breakdown.total)} kcal/day.</p>
            <p className="bmr-note">The calculation uses the full measurement precision. Kilojoules are calculated from the unrounded calorie estimate.</p>
          </details>
          <div className="bmr-actions">
            <button className="button bmr-action" type="button" onClick={() => void copy()}>Copy results</button>
            <button className="button bmr-action" type="button" onClick={download}>Download CSV</button>
            <button className="button bmr-action" type="button" onClick={() => window.print()}>Print summary</button>
          </div>
        </>}
        <p className="bmr-note bmr-status" role="status">{notice}</p>
        {fallback && <textarea className="bmr-copy" aria-label="Results text to copy" readOnly value={fallback} onFocus={(event) => event.target.select()} />}
      </div>
    </div>
    <p className="bmr-note bmr-resources">Calculation checks completed <time dateTime="2026-12-04">December 4, 2026</time>. Inputs stay in this page. The height and weight limits are technical bounds. <Link href="/calculators/tdee">Daily calorie calculator</Link> · <Link href="/calculators/macro">Macro calculator</Link> · <Link href="/calculators/body-fat-percentage-calculator">Body fat percentage calculator</Link></p>
  </section>;
}
