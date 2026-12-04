"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calculator, ChevronDown } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { getCalculatorBySlug, getDefaultValues, validateCalculatorInputs, type CalculatorResult, type UnitSystem } from "@/data/calculators";

const nextSteps = {
  tdee: ["/nutrition", "Explore nutrition guides"],
  macro: ["/nutrition/protein-first-framework", "Build a protein-first plate"],
  bmi: ["/workouts", "Explore workout plans"],
  "1rm": ["/workouts/barbell-foundation", "See the barbell strength plan"],
} as const;

export function CalculatorForm({ slug }: { slug: keyof typeof nextSteps }) {
  const calculator = getCalculatorBySlug(slug)!;
  const [units, setUnits] = useState<UnitSystem>("imperial");
  const [values, setValues] = useState(() => getDefaultValues(calculator, "imperial"));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const [nextHref, nextLabel] = nextSteps[slug];

  function changeUnits(next: UnitSystem) {
    if (next === units) return;
    const nextValues = { ...values };
    for (const field of calculator.fields) {
      const factor = field.unitImperial === "lbs" ? 0.45359237 : field.unitImperial === "in" ? 2.54 : null;
      const current = values[field.id];
      if (factor && current && Number.isFinite(Number(current))) {
        const converted = next === "metric" ? Number(current) * factor : Number(current) / factor;
        nextValues[field.id] = String(Number(converted.toFixed(2)));
      }
    }
    setUnits(next);
    setValues(nextValues);
    setErrors({});
    setResult(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCalculatorInputs(calculator, values, units);
    setErrors(validation);
    const firstError = Object.keys(validation)[0];
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }
    setResult(calculator.calculate(values, units));
    requestAnimationFrame(() => resultHeading.current?.focus());
  }

  return <div className="calculator-layout">
    <form className="calculator-form panel" onSubmit={submit} noValidate>
      <div className="form-heading"><h2>Your details</h2>
        <div className="units" role="group" aria-label="Units">
          <button type="button" aria-pressed={units === "imperial"} onClick={() => changeUnits("imperial")}>Imperial</button>
          <button type="button" aria-pressed={units === "metric"} onClick={() => changeUnits("metric")}>Metric</button>
        </div>
      </div>
      <div className="field-grid">
        {calculator.fields.map((field) => {
          const error = errors[field.id];
          const unit = units === "imperial" ? field.unitImperial : field.unitMetric;
          const onChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            setValues({ ...values, [field.id]: event.target.value });
            setErrors({ ...errors, [field.id]: "" });
            setResult(null);
          };

          return <div key={field.id} className={field.options && field.options.length > 2 ? "field field-wide" : "field"}>
            <label htmlFor={field.id}>{field.label}</label>
            <div className="field-control">
              {field.type === "select" ? <>
                <select id={field.id} value={values[field.id]} onChange={onChange}>
                  {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <ChevronDown className="control-icon" size={17} aria-hidden="true" />
              </> : <>
                <input id={field.id} type="number" inputMode={field.step === "1" || field.id === "age" ? "numeric" : "decimal"}
                  value={values[field.id]} onChange={onChange} step={field.id === "age" || field.id === "reps" ? 1 : "any"} required
                  min={units === "imperial" ? field.minImperial : field.minMetric}
                  max={units === "imperial" ? field.maxImperial : field.maxMetric}
                  aria-invalid={Boolean(error)} aria-describedby={error ? `${field.id}-error` : undefined} />
                {unit && <span className="field-unit">{unit}</span>}
              </>}
            </div>
            {error && <p className="field-error" id={`${field.id}-error`} role="alert">{error}</p>}
          </div>;
        })}
      </div>
      <button className="button button-primary calculate-button" type="submit">Calculate my result <ArrowRight size={18} /></button>
      <p className="formula">{calculator.formulaNote}</p>
    </form>
    <section className="result-panel panel" aria-labelledby="result-heading">
      <span className="tool-icon violet"><Calculator size={23} /></span>
      <h2 id="result-heading" ref={resultHeading} tabIndex={-1}>Your result</h2>
      {result ? <>
        <p className="result-label">{result.primaryLabel}</p>
        <p className="result-value">{result.primaryValue} <span>{result.primaryUnit}</span></p>
        <p className="result-summary">{result.interpretation}</p>
        <dl className="result-breakdown">
          {result.breakdown.map((metric) => <div key={metric.label}>
            <dt>{metric.label}{metric.note && <small>{metric.note}</small>}</dt><dd>{metric.value}</dd>
          </div>)}
        </dl>
        <Link className="text-link" href={nextHref}>{nextLabel} <ArrowUpRight size={17} /></Link>
      </> : <p className="result-summary">Enter your details and calculate to see your estimate and a breakdown here.</p>}
    </section>
  </div>;
}
