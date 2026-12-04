"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { downloadCalculatorCsv } from "./calculator-download";

export type Values = Record<string, string>;
export type Field = {
  id: string;
  label: string;
  options?: [string, string][];
  type?: "number" | "date";
  min?: number | string;
  max?: number | string;
  step?: number;
  optional?: boolean;
};
type Estimate = { label: string; value: string; rows?: [string, string][]; note?: string };
export type Calculation = Estimate | { error: string };

export const format = (value: number, digits = 0) => value.toLocaleString("en-US", {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
});

export function EstimateForm({ initial, fields, calculate, description, children, resultDetails, change, csv = true }: {
  initial: Values;
  fields: (values: Values) => Field[];
  calculate: (values: Values) => Calculation;
  description?: string;
  csv?: boolean;
  children?: (values: Values) => ReactNode;
  resultDetails?: (values: Values, ready: boolean) => ReactNode;
  change?: (values: Values, id: string, value: string) => Values;
}) {
  const [values, setValues] = useState(initial);
  const [copyStatus, setCopyStatus] = useState("");
  const id = useId();
  const activeFields = fields(values);
  const invalid = activeFields.find((field) => {
    const value = values[field.id] ?? "";
    if (!value) return !field.optional;
    if (field.options || field.type === "date") return false;
    const number = Number(value);
    return !Number.isFinite(number) || (field.min !== undefined && number < Number(field.min)) ||
      (field.max !== undefined && number > Number(field.max)) || (field.step === 1 && !Number.isInteger(number));
  });
  const result = invalid ? { error: `Enter a valid value for ${invalid.label.toLowerCase()}.` } : calculate(values);
  const rows: [string, string][] = "error" in result ? [] : [[result.label, result.value], ...(result.rows ?? [])];
  const ready = rows.length > 0;

  function update(key: string, value: string) {
    setValues((previous) => change ? change(previous, key, value) : { ...previous, [key]: value });
    setCopyStatus("");
  }

  async function copy() {
    const lines = rows.map(([label, value]) => `${label}: ${value}`);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopyStatus("Copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard access is unavailable. You can select and copy the result.");
    }
  }

  return <>
    <div className="calculator-layout printable-calculator">
      <section className="panel" aria-label="Calculator inputs">
        {description && <p>{description}</p>}
        <div className="field-grid">
          {activeFields.map((field) => <div className="field" key={field.id}>
            <label htmlFor={`${id}-${field.id}`}>{field.label}{field.optional ? " (optional)" : ""}</label>
            <div className="field-control">
              {field.options ? <>
                <select id={`${id}-${field.id}`} value={values[field.id]} onChange={(event) => update(field.id, event.target.value)}>
                  {field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <ChevronDown size={17} className="control-icon" aria-hidden="true" />
              </> : <input id={`${id}-${field.id}`} type={field.type ?? "number"} value={values[field.id] ?? ""}
                min={field.min} max={field.max} step={field.step ?? "any"} aria-invalid={invalid?.id === field.id || undefined}
                onChange={(event) => update(field.id, event.target.value)} />}
            </div>
          </div>)}
        </div>
        {children?.(values)}
        <div className="estimate-actions">
          <button type="button" className="button button-outline" onClick={() => { setValues(initial); setCopyStatus(""); }}>Reset</button>
          <button type="button" className="button button-outline" disabled={!ready} onClick={copy}>Copy result</button>
          {csv && <button type="button" className="button button-outline" disabled={!ready} onClick={() => downloadCalculatorCsv(rows)}>Download CSV</button>}
          <button type="button" className="button button-outline" disabled={!ready} onClick={() => window.print()}>Print summary</button>
        </div>
        <small role="status">{copyStatus}</small>
      </section>
      <section className="panel result-panel" aria-label="Calculator results" aria-live="polite">
        {"error" in result ? <p>{result.error}</p> : <>
          <h2>{result.label}</h2>
          <p className="result-value">{result.value}</p>
          {!!result.rows?.length && <dl className="result-breakdown">
            {result.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>}
          {result.note && <p>{result.note}</p>}
        </>}
        {resultDetails?.(values, ready)}
      </section>
    </div>
  </>;
}
