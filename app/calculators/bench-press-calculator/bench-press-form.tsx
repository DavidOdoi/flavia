"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { balancedPlates, benchCsv, benchDefaults, benchEstimates, benchNumber, convertWeight, defaultBarbells,
  formulas, isTrainingPercent, maxPlatePairs, parseBenchShare, plateSizes, trainingPercentages, trainingWeight,
  type BenchFormula, type WeightUnit } from "@/data/bench-press";

const display = (value: number, unit: WeightUnit) => `${benchNumber.format(value)} ${unit}`;

function PlateCalculator({ unit }: { unit: WeightUnit }) {
  const [equipment, setEquipment] = useState({
    lb: { target: "185", barbell: String(defaultBarbells.lb), collars: "0", pairs: plateSizes.lb.map(() => "4") },
    kg: { target: "85", barbell: String(defaultBarbells.kg), collars: "0", pairs: plateSizes.kg.map(() => "4") },
  });
  const { target, barbell, collars, pairs } = equipment[unit];
  const sizes = plateSizes[unit];

  function changeEquipment(fields: Partial<(typeof equipment)[WeightUnit]>) {
    setEquipment({ ...equipment, [unit]: { ...equipment[unit], ...fields } });
  }

  const [submitted, setSubmitted] = useState<{
    target: string; barbell: string; collars: string; pairs: string[]; unit: WeightUnit;
  } | null>(null);
  const current = submitted?.target === target && submitted.barbell === barbell && submitted.collars === collars
    && submitted.pairs === pairs && submitted.unit === unit;
  const targetWeight = Number(target);
  const barbellWeight = Number(barbell);
  const collarWeight = Number(collars);
  const validNumbers = Boolean(target && barbell && collars) && [targetWeight, barbellWeight, collarWeight].every(Number.isFinite)
    && barbellWeight > 0 && collarWeight >= 0 && targetWeight > 0;
  const validInventory = pairs.every((count) => count !== "" && Number.isInteger(Number(count)) && Number(count) >= 0 && Number(count) <= maxPlatePairs);
  const error = !validNumbers ? "Enter a positive target and barbell weight, and a collar weight of zero or more."
    : targetWeight < barbellWeight + collarWeight ? "The target must be at least the combined barbell and collar weight."
      : !validInventory ? `Enter a whole number from 0 to ${maxPlatePairs} for each available plate size.`
        : "";
  const plan = current && !error ? balancedPlates(targetWeight, barbellWeight, collarWeight, unit, pairs.map(Number)) : null;

  return <details className="panel bench-details">
    <summary>Barbell plate calculator</summary>
    <p className="bench-note">Enter the total weight you want on the bar. One plate pair means one plate on each side. Use zero pairs for sizes you don’t have.</p>
    <form className="bench-plates" noValidate onSubmit={(event) => {
      event.preventDefault();
      setSubmitted({ target, barbell, collars, pairs, unit });
    }}>
      <div className="field-grid">
        {([
          ["Target weight", "target"],
          ["Barbell weight", "barbell"],
          ["Total collar weight", "collars"],
        ] as const).map(([label, field]) => <label className="field bench-field" key={label}>
          {label} ({unit})<input type="number" inputMode="decimal" step="any" min="0" value={equipment[unit][field]}
            onChange={(event) => changeEquipment({ [field]: event.target.value })} />
        </label>)}
      </div>
      <fieldset className="bench-stock">
        <legend>Available plate pairs</legend>
        <div>
          {sizes.map((size, index) => <label className="field bench-field" key={size}>
            {size} {unit}<input type="number" inputMode="numeric" min="0" max={maxPlatePairs} step="1" value={pairs[index]}
              onChange={(event) => changeEquipment({ pairs: pairs.map((count, i) => i === index ? event.target.value : count) })} />
          </label>)}
        </div>
      </fieldset>
      <button className="button button-primary" type="submit">Calculate plates</button>
      {current && error && <p className="field-error" role="alert">{error}</p>}
      {plan && <div className="bench-plate-results" role="status">
        <p><strong>{plan.difference ? "Closest load at or below target" : "Exact load"}:</strong> {display(plan.combined, unit)}</p>
        <p><strong>Per side:</strong> {plan.perSide.length ? plan.perSide.map(({ count, size }) => `${count} × ${size} ${unit}`).join(" + ") : "No plates needed"}</p>
        <p><strong>Total plates:</strong> {plan.plateCount} · <strong>Below target:</strong> {plan.difference > 0 && plan.difference < 0.05 ? `less than 0.1 ${unit}` : display(plan.difference, unit)}</p>
      </div>}
    </form>
  </details>;
}

export function BenchPressForm() {
  const [inputs, setInputs] = useState(benchDefaults);
  const [notice, setNotice] = useState("");
  const [resetVersion, setResetVersion] = useState(0);
  const [fallback, setFallback] = useState("");
  const { unit, weight, reps, formula, percent } = inputs;
  const lifted = Number(weight);
  const repetitions = Number(reps);
  const percentage = Number(percent);
  const weightError = !Number.isFinite(lifted) || lifted <= 0 ? "Enter a positive lifting weight." : "";
  const repsError = !Number.isInteger(repetitions) || repetitions < 1 || repetitions > 10 ? "Enter a whole number from 1 to 10." : "";
  const estimates = benchEstimates(lifted, repetitions);
  const selected = estimates?.[formula];
  const validPercent = isTrainingPercent(percentage);

  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("bench");
    if (shared === null) return;
    const parsed = parseBenchShare(shared);
    if (parsed) setInputs(parsed);
    else setNotice("This share link could not be read. The default example is shown.");
  }, []);

  function update(next: typeof benchDefaults) {
    setInputs(next);
    setNotice("");
    setFallback("");
  }

  function changeUnit(next: WeightUnit) {
    if (next === unit) return;
    update({ ...inputs, unit: next, weight: weight && Number.isFinite(lifted) ? String(convertWeight(lifted, unit, next)) : weight });
  }

  async function copy(text: string, message: string) {
    setFallback("");
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setFallback(text);
      setNotice("Select and copy the text below.");
    }
  }

  function share() {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("bench", [unit, String(lifted), String(repetitions), formula, String(percentage)].join(","));
    void copy(url.href, "Calculator link copied.");
  }

  function download() {
    const url = URL.createObjectURL(new Blob([benchCsv(unit, lifted, repetitions, formula, percentage)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-bench-press.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Results downloaded.");
  }

  return <section className="bench-calculator" aria-label="Bench press calculator">
    <div className="calculator-layout">
      <div className="panel">
        <div className="form-heading"><h2>Your lift</h2>
          <div className="units" role="group" aria-label="Weight unit">
            <button type="button" aria-pressed={unit === "lb"} onClick={() => changeUnit("lb")}>Pounds</button>
            <button type="button" aria-pressed={unit === "kg"} onClick={() => changeUnit("kg")}>Kilograms</button>
          </div>
        </div>
        <div className="field-grid">
          <label className="field bench-field">Total weight lifted ({unit})
            <input type="number" inputMode="decimal" step="any" min="0" value={weight}
              onChange={(event) => update({ ...inputs, weight: event.target.value })}
              aria-invalid={Boolean(weightError)} aria-describedby={weightError ? "bench-weight-error" : undefined} />
            {weightError && <span id="bench-weight-error" className="field-error">{weightError}</span>}
          </label>
          <label className="field bench-field">Completed repetitions
            <input type="number" inputMode="numeric" step="1" min="1" max="10" value={reps}
              onChange={(event) => update({ ...inputs, reps: event.target.value })}
              aria-invalid={Boolean(repsError)} aria-describedby={repsError ? "bench-reps-error" : undefined} />
            {repsError && <span id="bench-reps-error" className="field-error">{repsError}</span>}
          </label>
          <label className="field bench-field field-wide">Estimation formula
            <select value={formula} onChange={(event) => update({ ...inputs, formula: event.target.value as BenchFormula })}>
              {formulas.map((method) => <option key={method}>{method}</option>)}
            </select>
          </label>
        </div>
        <button type="button" className="button bench-reset" onClick={() => { update(benchDefaults); setResetVersion((version) => version + 1); }}>Reset calculator</button>
      </div>
      <div className="panel result-panel">
        <h2>Estimated one-rep max</h2>
        <div role="status">
          {selected !== undefined ? <p className="result-value" data-bench-result>{display(selected, unit)}</p>
            : <p className="bench-note">{weightError || repsError ? "Enter a valid weight and rep count to see your estimate." : "This weight is too large to estimate."}</p>}
        </div>
        {estimates && selected !== undefined && <>
          <p className="bench-note">Using the {formula} formula.</p>
          <dl className="result-breakdown">
            {formulas.map((method) => <div key={method}><dt>{method}</dt><dd>{display(estimates[method], unit)}</dd></div>)}
          </dl>
          <p className="bench-note">Formula spread: {display(Math.max(...Object.values(estimates)) - Math.min(...Object.values(estimates)), unit)}. This shows how far apart the formulas are. It does not measure prediction uncertainty.</p>
          <div className="bench-actions">
            <button type="button" className="button" onClick={() => void copy(
              `Bench Press Calculator\n${lifted} ${unit} × ${repetitions} reps\nEstimated 1RM (${formula}): ${display(selected, unit)}\n${formulas.map((method) => `${method}: ${display(estimates[method], unit)}`).join("\n")}`,
              "Results copied.",
            )}>Copy results</button>
            <button type="button" className="button" onClick={download}>Download CSV</button>
            <button type="button" className="button" disabled={!validPercent} onClick={share}>Share calculator</button>
          </div>
        </>}
        <p className="bench-note" role="status">{notice}</p>
        {fallback && <textarea className="bench-copy" aria-label="Text to copy" readOnly value={fallback} onFocus={(event) => event.target.select()} />}
      </div>
    </div>
    <section className="panel bench-training" aria-labelledby="bench-training-title">
      <h2 id="bench-training-title">Training Weight Chart</h2>
      <p className="bench-note">These percentages are mathematical training references.</p>
      <div className="bench-custom">
        <label className="field bench-field">Custom percentage
          <input type="number" inputMode="decimal" min="0" max="100" step="any" value={percent}
            onChange={(event) => update({ ...inputs, percent: event.target.value })}
            aria-invalid={!validPercent} aria-describedby={!validPercent ? "bench-percent-error" : undefined} />
        </label>
        <output>{validPercent && selected !== undefined ? display(trainingWeight(selected, percentage), unit) : "—"}</output>
      </div>
      {!validPercent && <p id="bench-percent-error" className="field-error">Enter a percentage greater than 0 and no more than 100.</p>}
      {selected !== undefined && <div className="bench-percentages">
        <dl>{trainingPercentages.map((value) => <div key={value}><dt>{value}%</dt><dd>{display(trainingWeight(selected, value), unit)}</dd></div>)}</dl>
      </div>}
    </section>
    <PlateCalculator key={resetVersion} unit={unit} />
    <p className="bench-note bench-method">Calculations checked <time dateTime="2026-12-04">December 4, 2026</time>. A single rep returns the entered load by convention. <Link href="/calculators/1rm">General one-rep max calculator</Link> · <Link href="/workouts/barbell-foundation">Barbell strength plan</Link></p>
  </section>;
}
