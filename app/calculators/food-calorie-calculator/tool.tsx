"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { downloadCalculatorCsv } from "@/components/calculator-download";
import { foodGrams, foodNutrients, massUnits, recipeMultiplier, scaleNutrients, sumNutrient,
  type FoodNutrient, type FoodRecord, type FoodValues, type MassUnit, type NutrientValue,
} from "@/data/food-nutrition";

type FoodBasis = "100g" | "serving";
type Mode = "food" | "meal" | "recipe";
type Entry = { id: number; name: string; quantity: string; unit: string; basis: FoodBasis; values: FoodValues; food?: FoodRecord };
type Search = { available: boolean; records: FoodRecord[]; more: boolean; categories: string[] };
const emptySearch: Search = { available: true, records: [], more: false, categories: [] };
const formatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const primaryNutrients = foodNutrients.slice(0, 4);

function numberInput(value: string, label: string) {
  const number = Number(value);
  if (!value.trim() || !Number.isFinite(number) || number < 0 || number > 1_000_000_000) {
    throw new RangeError(`Enter ${label} from 0 to 1,000,000,000.`);
  }
  return number;
}

function nutrientLabel(nutrient: NutrientValue | undefined, unit: string) {
  if (nutrient?.value !== null && nutrient?.value !== undefined) return `${formatter.format(nutrient.value)} ${unit}`;
  if (nutrient?.below !== undefined) return `Below ${formatter.format(nutrient.below)} ${unit}`;
  return "Unavailable";
}

function estimate(entry: Entry) {
  const quantity = numberInput(entry.quantity, "a food quantity");
  if (entry.basis === "serving") return scaleNutrients(entry.values, quantity);
  const portion = entry.food?.portions.find(({ id }) => entry.unit === `portion-${id}`);
  const grams = foodGrams(quantity, portion ?? (entry.unit as MassUnit));
  return scaleNutrients(entry.values, grams / 100);
}

const unitNames: Record<MassUnit, string> = { g: "Grams (g)", kg: "Kilograms (kg)", oz: "Ounces (mass)", lb: "Pounds (lb)" };

export function Tool() {
  const sequence = useRef(0);
  const [mode, setMode] = useState<Mode>("meal");
  const [single, setSingle] = useState<Entry[]>([]);
  const [meal, setMeal] = useState<Entry[]>([]);
  const entries = mode === "food" ? single : meal;
  const setEntries = mode === "food" ? setSingle : setMeal;
  const [sourceMode, setSourceMode] = useState<"usda" | "label">("usda");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const [preparation, setPreparation] = useState("all");
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState<Search>(emptySearch);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [labelName, setLabelName] = useState("");
  const [labelBasis, setLabelBasis] = useState<FoodBasis>("serving");
  const [labelValues, setLabelValues] = useState<Partial<Record<FoodNutrient, string>>>({});
  const [servings, setServings] = useState("1");
  const [recipeWeight, setRecipeWeight] = useState("");
  const [message, setMessage] = useState("");
  const [entryError, setEntryError] = useState("");

  useEffect(() => {
    if (sourceMode !== "usda") return;
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const queryParams = new URLSearchParams({ q: query, source, preparation, category, page: String(page) });
        const response = await fetch(`/api/food-data?${queryParams}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        setSearch(await response.json() as Search);
      } catch {
        if (!controller.signal.aborted) setSearch({ ...emptySearch, available: false });
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [query, source, preparation, category, page, sourceMode]);

  const calculated = entries.map((entry) => {
    try {
      return { entry, name: entry.name, nutrients: estimate(entry), valid: true };
    } catch {
      return { entry, name: entry.name, nutrients: {}, valid: false };
    }
  });
  const ready = calculated.length > 0 && calculated.every(({ valid }) => valid);
  const totals = foodNutrients.map(([key, label, unit]) => ({ key, label, unit, value: sumNutrient(calculated, key) }));
  const categories = search.categories;
  const foods = search.records;

  function summary(item: typeof totals[number], multiplier = 1) {
    if (!ready) return "—";
    const { known, missing, below } = item.value;
    const gaps = missing.length + below.length;
    const scaled = known * multiplier;
    if (!Number.isFinite(scaled)) return "Outside the supported numeric range";
    const value = `${formatter.format(scaled)} ${item.unit}`;
    if (!gaps) return value;
    if (gaps === entries.length) return below.length ? "Below measurement limits or unavailable" : "Unavailable";
    return `${value} known · incomplete`;
  }

  function add(entry: Omit<Entry, "id">) {
    const added = { ...entry, id: sequence.current++ };
    setEntries((previous) => mode === "food" ? [added] : [...previous, added]);
    setMessage(`${entry.name} added.`);
  }

  function addLabel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!labelName.trim()) {
      setEntryError("Enter a food name from the package.");
      return;
    }
    try {
      const values: FoodValues = {};
      for (const [key, label] of foodNutrients) {
        const value = labelValues[key];
        if (value?.trim()) values[key] = { value: numberInput(value, label.toLowerCase()) };
      }
      if (!Object.keys(values).length) throw new RangeError("Enter at least one published nutrient value from the label.");
      add({ name: labelName.trim(), basis: labelBasis, quantity: labelBasis === "100g" ? "100" : "1",
        unit: labelBasis === "100g" ? "g" : "serving", values });
      setEntryError("");
    } catch (error) {
      setEntryError(error instanceof RangeError ? error.message : "Check the package label measurements.");
    }
  }

  const servingNumber = Number(servings);
  const finishedWeight = Number(recipeWeight);
  function portionMultiplier(basis: "servings" | "finished-weight", value: number) {
    if (mode !== "recipe") return undefined;
    try {
      return recipeMultiplier(basis, value);
    } catch {
      return undefined;
    }
  }
  const perServing = portionMultiplier("servings", servingNumber);
  const per100g = portionMultiplier("finished-weight", finishedWeight);

  const largestMacro = totals.slice(1, 4).reduce((max, { value }) => Math.max(max, value.known), 0);

  function rows(): [string, string][] {
    return [
      ...totals.map((item): [string, string] => [item.label, summary(item)]),
      ...(perServing !== undefined ? totals.map((item): [string, string] => [`Per serving · ${item.label}`, summary(item, perServing)]) : []),
      ...(per100g !== undefined ? totals.map((item): [string, string] => [`Per 100 g cooked recipe · ${item.label}`, summary(item, per100g)]) : []),
      ...calculated.map(({ entry, nutrients }, index): [string, string] => [
        `Ingredient ${index + 1} · ${entry.name}`,
        foodNutrients.map(([key, label, unit]) => `${label}: ${nutrientLabel(nutrients[key], unit)}`).join(" · "),
      ]),
    ];
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(rows().map(([label, value]) => `${label}: ${value}`).join("\n"));
      setMessage("Copied to clipboard.");
    } catch {
      setMessage("Clipboard unavailable. Download the CSV or copy the results manually.");
    }
  }

  return <div className="calculator-layout printable-calculator food-calculator">
    <section className="panel" aria-label="Food and recipe inputs">
      <div className="form-heading"><h2>Build your food record</h2></div>
      <div className="field-grid">
        <label className="field food-field">Calculation mode
          <span className="field-control"><select value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
            <option value="food">Single food</option><option value="meal">Meal</option><option value="recipe">Recipe</option>
          </select></span>
        </label>
        <label className="field food-field">Food data source
          <span className="field-control"><select value={sourceMode} onChange={(event) => setSourceMode(event.target.value as "usda" | "label")}>
            <option value="usda">USDA FoodData Central</option><option value="label">Enter a package label</option>
          </select></span>
        </label>
      </div>

      {sourceMode === "usda" ? <section className="food-entry-area" aria-label="USDA food search">
        <div className="field-grid">
          <label className="field food-field field-wide">Search USDA foods
            <span className="field-control"><input type="search" value={query} maxLength={100} onChange={(event) => {
              setQuery(event.target.value); setPage(0); setCategory("");
            }} /></span>
          </label>
          <label className="field food-field">Food type
            <span className="field-control"><select value={source} onChange={(event) => { setSource(event.target.value); setPage(0); setCategory(""); }}>
              <option value="all">Generic and branded</option><option value="generic">Generic foods</option><option value="branded">Branded foods</option>
            </select></span>
          </label>
          <label className="field food-field">Preparation
            <span className="field-control"><select value={preparation} onChange={(event) => { setPreparation(event.target.value); setPage(0); setCategory(""); }}>
              <option value="all">Any preparation</option><option value="raw">Raw</option><option value="cooked">Cooked</option>
            </select></span>
          </label>
          {!!categories.length && <label className="field food-field">Food category
            <span className="field-control"><select value={category} onChange={(event) => { setCategory(event.target.value); setPage(0); }}>
              <option value="">All categories</option>{categories.map((value) => <option key={value}>{value}</option>)}
            </select></span>
          </label>}
        </div>
        <p className="formula" role="status">{loading ? "Searching USDA foods…" : !search.available
          ? "The USDA index is unavailable. Choose package-label entry to keep calculating."
          : query.trim().length < 2 ? "Enter at least two characters to search the imported USDA foods."
            : foods.length ? `${foods.length} matches on this page.` : "No matching foods on this page."}</p>
        {!loading && foods.length > 0 && <ul className="food-matches">{foods.map((food) => <li key={food.id}>
          <div>
            <strong>{food.name}</strong>
            <small>{food.brand || food.dataType.replaceAll("_", " ")} · {food.release}</small>
          </div>
          <button type="button" className="button button-outline" aria-label={`Add ${food.name}`} onClick={() =>
            add({ name: food.name, food, quantity: "100", unit: "g", basis: "100g", values: food.nutrients })}>Add</button>
        </li>)}</ul>}
        {(page > 0 || search.more) && <div className="estimate-actions">
          <button className="button button-outline" type="button" disabled={loading || page === 0} onClick={() => { setPage(page - 1); }}>Previous</button>
          <button className="button button-outline" type="button" disabled={loading || !search.more} onClick={() => { setPage(page + 1); }}>Next</button>
        </div>}
        {!search.available && <button className="button button-outline" type="button" onClick={() => setSourceMode("label")}>Enter a package label</button>}
      </section> : <form className="food-entry-area" noValidate onSubmit={addLabel}>
        <div className="field-grid">
          <label className="field food-field">Food name
            <span className="field-control"><input value={labelName} maxLength={120} onChange={(event) => setLabelName(event.target.value)} /></span>
          </label>
          <label className="field food-field">Nutrition values are listed
            <span className="field-control"><select value={labelBasis} onChange={(event) => setLabelBasis(event.target.value as FoodBasis)}>
              <option value="serving">Per labeled serving</option><option value="100g">Per 100 grams</option>
            </select></span>
          </label>
          {primaryNutrients.map(([key, label, unit]) => <label key={key} className="field food-field">{label} ({unit})
            <span className="field-control"><input type="number" min="0" step="any" value={labelValues[key] ?? ""}
              onChange={(event) => setLabelValues({ ...labelValues, [key]: event.target.value })} /></span>
          </label>)}
        </div>
        <details className="estimate-actions"><summary>Other nutrients on the package</summary>
          <div className="field-grid">{foodNutrients.slice(4).map(([key, label, unit]) => <label key={key} className="field food-field">{label} ({unit})
            <span className="field-control"><input type="number" min="0" step="any" value={labelValues[key] ?? ""}
              onChange={(event) => setLabelValues({ ...labelValues, [key]: event.target.value })} /></span>
          </label>)}</div>
        </details>
        <p className="formula">Leave a nutrient blank when the label doesn’t provide it.</p>
        {entryError && <p role="alert" className="field-error">{entryError}</p>}
        <button type="submit" className="button button-primary">Add label entry</button>
      </form>}

      {!!entries.length && <ul className="food-entries">{calculated.map(({ entry, nutrients, valid }, index) => <li key={entry.id}>
        <strong>{entry.name}</strong>
        <p className="formula">{entry.food ? <>
          <a href={entry.food.source}>USDA record {entry.food.id}</a> · <a href={entry.food.archive}>{entry.food.release}</a>
          {entry.food.energyBasis ? ` · ${entry.food.energyBasis}` : ""}
        </> : "Package label entered by you"}</p>
        <div className="field-grid">
          <label className="field food-field">Ingredient {index + 1} quantity
            <span className="field-control"><input type="number" min="0" step="any" value={entry.quantity} aria-invalid={!valid || undefined}
              onChange={(event) => {
                const quantity = event.target.value;
                setEntries((previous) => previous.map((selected) => selected.id === entry.id ? { ...selected, quantity } : selected));
              }} /></span>
          </label>
          <label className="field food-field">Ingredient {index + 1} unit
            <span className="field-control"><select value={entry.unit} onChange={(event) => {
              const unit = event.target.value;
              setEntries((previous) => previous.map((selected) => selected.id === entry.id ? { ...selected, unit, quantity: "1" } : selected));
            }}>
              {entry.basis === "serving" ? <option value="serving">Labeled servings</option> : <>
                {Object.entries(unitNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                {entry.food?.portions.map((item) => <option key={item.id} value={`portion-${item.id}`}>
                  {item.label} ({formatter.format(item.grams / item.amount)} g per unit)
                </option>)}
              </>}
            </select></span>
          </label>
        </div>
        {valid ? <details className="estimate-actions">
          <summary>Ingredient nutrition · {nutrientLabel(nutrients.calories, "kcal")}</summary>
          <dl className="result-breakdown">{foodNutrients.map(([key, label, unit]) =>
            <div key={key}><dt>{label}</dt><dd>{nutrientLabel(nutrients[key], unit)}</dd></div>)}</dl>
        </details> : <p className="field-error">Enter a quantity of zero or more in the selected unit.</p>}
        <div className="estimate-actions">
          {mode !== "food" && <button type="button" className="button button-outline" onClick={() => {
            const duplicate = { ...entry, id: sequence.current++ };
            setEntries((previous) => [...previous, duplicate]);
          }}>Duplicate</button>}
          <button type="button" className="button button-outline" aria-label={`Remove ${entry.name}, ingredient ${index + 1}`}
            onClick={() => setEntries((previous) => previous.filter((selected) => selected.id !== entry.id))}>Remove</button>
        </div>
      </li>)}</ul>}

      {mode === "recipe" && <div className="field-grid food-entry-area">
        <label className="field food-field">Recipe servings
          <span className="field-control"><input type="number" step="any" min="0" value={servings}
            aria-invalid={perServing === undefined} onChange={(event) => setServings(event.target.value)} /></span>
        </label>
        <label className="field food-field">Finished recipe weight (g, optional)
          <span className="field-control"><input type="number" step="any" min="0" value={recipeWeight}
            aria-invalid={recipeWeight !== "" && per100g === undefined} onChange={(event) => setRecipeWeight(event.target.value)} /></span>
        </label>
        {perServing === undefined && <p className="field-error">Enter a serving count above zero.</p>}
        {recipeWeight !== "" && per100g === undefined && <p className="field-error">Enter a finished weight above zero.</p>}
      </div>}
      <div className="estimate-actions"><button type="button" className="button button-outline" onClick={() => {
        setSingle([]); setMeal([]); setServings("1"); setRecipeWeight(""); setLabelName(""); setLabelValues({}); setEntryError(""); setMessage("Food record reset.");
      }}>Reset</button></div>
      <small role="status">{message}</small>
    </section>

    <section className="panel result-panel" aria-label="Food nutrition results">
      <div aria-live="polite">
        <h2>{mode === "recipe" ? "Recipe totals" : mode === "food" ? "Food nutrition" : "Meal nutrition"}</h2>
        <p className="result-value">{summary(totals[0])}</p>
        <p>{entries.length ? `${entries.length} recorded ${entries.length === 1 ? "ingredient" : "ingredients"}` : "Add a food to see its nutrition."}</p>
      </div>
      {!!entries.length && <dl className="result-breakdown">
        {totals.slice(1, 4).map((item) => <div key={item.key}><dt>{item.label}
          {ready && largestMacro > 0 && <span className="food-macro-track" aria-hidden="true">
            <span style={{ width: `${item.value.known / largestMacro * 100}%` }} />
          </span>}</dt><dd>{summary(item)}</dd></div>)}
      </dl>}
      {ready && <>
        <details><summary>Detailed nutrition and data gaps</summary><dl className="result-breakdown">
          {totals.slice(4).map((item) => <div key={item.key}><dt>{item.label}</dt><dd>{summary(item)}</dd></div>)}
        </dl>
          {totals.some(({ value }) => value.missing.length || value.below.length) && <ul>
            {totals.map(({ key, label, value }) => value.missing.length || value.below.length ? <li key={key}>
              {label}{value.missing.length ? ` unavailable for ${value.missing.join(", ")}.` : "."}
              {value.below.length ? ` Below the measurement limit for ${value.below.join(", ")}.` : ""}
            </li> : null)}
          </ul>}
        </details>
        {mode === "recipe" && (perServing !== undefined || per100g !== undefined) && <div className="calculator-table" tabIndex={0} role="region" aria-label="Recipe nutrition portions">
          <table><caption>Estimated nutrition by recipe portion</caption>
            <thead><tr><th>Nutrient</th>{perServing !== undefined && <th>Per serving</th>}{per100g !== undefined && <th>Per 100 g</th>}</tr></thead>
            <tbody>{totals.map((item) => <tr key={item.key}><th scope="row">{item.label}</th>
              {perServing !== undefined && <td>{summary(item, perServing)}</td>}{per100g !== undefined && <td>{summary(item, per100g)}</td>}
            </tr>)}</tbody>
          </table>
        </div>}
        <div className="estimate-actions">
          <button type="button" className="button button-outline" onClick={copy}>Copy results</button>
          <button type="button" className="button button-outline" onClick={() => downloadCalculatorCsv(rows())}>Download CSV</button>
          <button type="button" className="button button-outline" onClick={() => window.print()}>Print summary</button>
        </div>
      </>}
      <p className="formula">Food quantities and calculated totals stay in this browser session. USDA search sends the food search terms to the site.</p>
    </section>
  </div>;
}
