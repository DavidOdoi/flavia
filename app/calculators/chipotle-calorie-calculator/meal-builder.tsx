"use client";

import { useEffect, useState } from "react";
import { Clipboard, Download, Link2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { chipotleSource, dailyValues, ingredientGroups, ingredients, isTacoMeal, mealTypes, servingLabel } from "@/data/chipotle-menu";
import { calculateMeal, chickenBowl, fiberLabel, mealCsv, number, parseMeal, portions, serializeMeal, tacoCounts, type Meal } from "@/data/chipotle-meal";

type Results = ReturnType<typeof calculateMeal>;

function nutrientRows({ totals, sodiumDv }: Results) {
  return [
    ["Calories", `${number.format(totals.calories)} kcal`],
    ["Protein", `${number.format(totals.protein)} g`],
    ["Carbohydrates", `${number.format(totals.carbs)} g`],
    ["Total fat", `${number.format(totals.fat)} g`],
    ["Dietary fiber", `${fiberLabel(totals.fiber, totals.fiberTrace)} g`],
    ["Sodium", `${number.format(totals.sodium)} mg`],
    ["Sodium Daily Value", `${sodiumDv.toFixed(1)}%`],
  ];
}

function Comparison({ meal, saved }: { meal: Meal; saved: Meal }) {
  const current = nutrientRows(calculateMeal(meal));
  const reference = nutrientRows(calculateMeal(saved));
  return <div className="calculator-table">
    <table>
      <caption>Saved meal compared with your current meal</caption>
      <thead><tr><th scope="col">Nutrient</th><th scope="col">Saved: {mealTypes[saved.type].name}</th><th scope="col">Current: {mealTypes[meal.type].name}</th></tr></thead>
      <tbody>{current.map(([label, value], index) => <tr key={label}>
        <th scope="row">{label}</th><td>{reference[index][1]}</td><td>{value}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function NutritionSummary({ result }: { result: Results }) {
  const { totals, sodiumDv, rows } = result;
  const [calories, ...nutrients] = nutrientRows(result);
  const energy = [totals.protein * 4, totals.carbs * 4, totals.fat * 9];
  const totalEnergy = energy[0] + energy[1] + energy[2];
  const labels = ["Protein", "Carbs", "Fat"];

  return <>
    <p className="eyebrow">Estimated Meal Total</p>
    <p className="chipotle-calories">{number.format(totals.calories)} <span>kcal</span></p>
    <dl className="chipotle-nutrients">
      {nutrients.slice(0, 5).map(([label, value]) => <div key={label}>
        <dt>{label}</dt><dd>{value}
          {label === "Sodium" && <small>{sodiumDv.toFixed(1)}% Daily Value</small>}
        </dd>
      </div>)}
    </dl>
    {totalEnergy > 0 && <div className="chipotle-energy">
      <h3>Estimated macro energy</h3>
      <div className="chipotle-bar" aria-hidden="true">
        {energy.map((amount, index) => <span key={labels[index]} style={{ flexGrow: amount }} />)}
      </div>
      <ul>{energy.map((amount, index) => <li key={labels[index]}>{labels[index]} {Math.round(amount / totalEnergy * 100)}%</li>)}</ul>
      <p>Uses 4 kcal/g for protein and carbs and 9 kcal/g for fat. The calorie total uses Chipotle’s published values.</p>
    </div>}
    <details className="chipotle-details">
      <summary>Ingredient breakdown &amp; Daily Values</summary>
      {rows.length > 0 ? <div className="calculator-table" tabIndex={0} role="region" aria-label="Ingredient nutrition breakdown">
        <table>
          <caption>{calories[1]} across {rows.length} selected ingredients</caption>
          <thead><tr>{["Ingredient", "Servings", "kcal", "Protein (g)", "Carbs (g)", "Fat (g)", "Fiber (g)", "Sodium (mg)"].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.item.id}>
            <th scope="row">{row.item.name}{row.item.group === "Base" && <small> · Base</small>}</th>
            <td>{row.multiplier}</td><td>{number.format(row.calories)}</td><td>{number.format(row.protein)}</td>
            <td>{number.format(row.carbs)}</td><td>{number.format(row.fat)}</td><td>{fiberLabel(row.fiber, row.fiberTrace)}</td><td>{number.format(row.sodium)}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p>Choose ingredients to see the breakdown.</p>}
      <p>FDA reference Daily Values: carbs {(totals.carbs / dailyValues.carbs * 100).toFixed(1)}%, fat {(totals.fat / dailyValues.fat * 100).toFixed(1)}% and fiber {fiberLabel(totals.fiber / dailyValues.fiber * 100, totals.fiberTrace / dailyValues.fiber * 100)}%.</p>
    </details>
  </>;
}

export function MealBuilder() {
  const [meal, setMeal] = useState<Meal>(chickenBowl);
  const [saved, setSaved] = useState<Meal | null>(null);
  const [notice, setNotice] = useState("");
  const [copyFallback, setCopyFallback] = useState("");
  const result = calculateMeal(meal);
  const { totals } = result;

  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("meal");
    if (shared === null) return;
    const restored = parseMeal(shared);
    if (restored) setMeal(restored);
    else setNotice("This meal link could not be read. The example chicken bowl is shown.");
  }, []);

  function update(next: Meal) {
    setMeal(next);
    setNotice("");
    setCopyFallback("");
  }

  async function copy(value: string, message: string) {
    setCopyFallback("");
    try {
      await navigator.clipboard.writeText(value);
      setNotice(message);
    } catch {
      setCopyFallback(value);
      setNotice("Select and copy the text below.");
    }
  }

  function share() {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("meal", serializeMeal(meal));
    void copy(url.href, "Meal link copied.");
  }

  function download() {
    const url = URL.createObjectURL(new Blob([mealCsv(meal)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-chipotle-meal.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Meal summary downloaded.");
  }

  return <section className="chipotle-builder" aria-labelledby="chipotle-builder-title">
    <div className="panel chipotle-controls">
      <div className="chipotle-builder-heading">
        <div><h2 id="chipotle-builder-title">Build your Chipotle meal</h2><p>Start with the example chicken bowl or clear the selections.</p></div>
        <button type="button" className="chipotle-action" onClick={() => update(chickenBowl)}><RotateCcw size={15} /> Reset</button>
      </div>
      <fieldset className="chipotle-meal-type">
        <legend>Meal type</legend>
        <div>
          {Object.entries(mealTypes).map(([type, option]) => <label key={type}>
            <input type="radio" name="chipotle-meal-type" value={type} checked={type === meal.type}
              onChange={() => update({ ...meal, type: type as Meal["type"] })} />
            <span>{option.name}</span>
          </label>)}
        </div>
      </fieldset>
      {isTacoMeal(meal.type) && <div className="chipotle-tacos">
        <label htmlFor="chipotle-taco-count">Number of tacos</label>
        <select id="chipotle-taco-count" value={meal.tacos} onChange={(event) => update({ ...meal, tacos: Number(event.target.value) })}>
          {tacoCounts.map((count) => <option key={count}>{count}</option>)}
        </select>
        <p>Choose filling portions for the entire order. Only tortillas or shells multiply with the taco count.</p>
      </div>}
      <div className="chipotle-mobile-total"><span>Estimated total</span><strong>{number.format(totals.calories)} kcal</strong><a href="#chipotle-results">See nutrition ↓</a></div>
      <p className="visually-hidden" role="status">Estimated meal total {number.format(totals.calories)} calories.</p>
      <div className="chipotle-ingredient-heading">
        <h3>Select ingredients</h3>
        <button type="button" className="chipotle-action" onClick={() => update({ ...meal, selections: {} })}>Clear all</button>
      </div>
      <p className="chipotle-portion-note">Light = ½ serving, extra = 1½ and double = 2. Portions are estimates. The selected meal’s base stays included when you clear fillings and sides.</p>
      {ingredientGroups.map((group) => {
        const options = ingredients.filter((item) => item.group === group);
        const activeCount = options.filter((item) => meal.selections[item.id] > 0).length;
        return <details className="chipotle-group" key={group} open={group === "Protein" || group === "Rice"}>
          <summary>{group}{activeCount > 0 && <span>{activeCount} selected</span>}</summary>
          {options.length > 0 ? options.map((item) => {
            const quantity = meal.selections[item.id] ?? 0;
            return <div className="chipotle-ingredient" key={item.id} data-selected={quantity > 0}>
              <div><label htmlFor={`chipotle-${item.id}`}>{item.name}</label>
                <small>{item.nutrition.calories} kcal / {servingLabel(item)}</small></div>
              <select id={`chipotle-${item.id}`} value={quantity} onChange={(event) => update({
                ...meal, selections: { ...meal.selections, [item.id]: Number(event.target.value) },
              })}>
                {Array.from(portions, ([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>;
          }) : <p>Drink calories aren’t included because the source dataset doesn’t verify beverage values.</p>}
        </details>;
      })}
      <p className="chipotle-source">Estimates use standard U.S. adult servings. The supplied data brief records a source check on {chipotleSource.reviewDate}. <a href={chipotleSource.url}>Chipotle U.S. nutrition guide</a></p>
      <p className="chipotle-source">Compare this meal with your daily estimates. <Link href="/calculators/tdee">Daily calorie calculator</Link> · <Link href="/calculators/macro">Macro calculator</Link></p>
    </div>
    <div id="chipotle-results" className="panel chipotle-results" aria-label="Meal nutrition results">
      <NutritionSummary result={result} />
      <div className="chipotle-actions">
        <button type="button" className="chipotle-action" onClick={() => void copy(
          `${mealTypes[meal.type].name}\n${nutrientRows(result).map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nEstimates based on standard Chipotle U.S. servings.`,
          "Nutrition results copied.",
        )}><Clipboard size={15} /> Copy results</button>
        <button type="button" className="chipotle-action" onClick={download}><Download size={15} /> Download CSV</button>
        <button type="button" className="chipotle-action" onClick={share}><Link2 size={15} /> Share meal</button>
        <button type="button" className="chipotle-action" onClick={() => { setSaved(meal); setNotice("Meal saved for comparison. Change your current meal to compare."); }}>Save to compare</button>
      </div>
      <p role="status" className="chipotle-notice">{notice}</p>
      {copyFallback && <textarea className="chipotle-copy" aria-label="Text to copy" readOnly value={copyFallback} onFocus={(event) => event.target.select()} />}
    </div>
    {saved && <section className="panel chipotle-comparison" aria-labelledby="chipotle-compare-heading">
      <div className="chipotle-ingredient-heading"><h2 id="chipotle-compare-heading">Compare meals</h2>
        <button type="button" className="chipotle-action" onClick={() => { setSaved(null); setNotice(""); }}>Remove saved meal</button></div>
      <Comparison meal={meal} saved={saved} />
    </section>}
  </section>;
}
