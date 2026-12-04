"use client";

import { useId, useState } from "react";
import { downloadCalculatorCsv } from "./calculator-download";
import { caffeine, mealTotal, nutrients, type MenuItem, type Nutrient, type Portion } from "@/data/restaurant-nutrition";

type Order = Record<string, number>;
const display = (number: number) => number.toLocaleString("en-US", { maximumFractionDigits: 1 });

function difference(a: Portion[], b: Portion[], key: Nutrient, unit: string) {
  const first = mealTotal(a, key);
  const second = mealTotal(b, key);
  if (!first.complete || !second.complete) return "Unavailable";
  const delta = second.known - first.known;
  return `${delta > 0 ? "+" : ""}${display(delta)} ${unit}`;
}
const portionSteps = Array.from({ length: 20 }, (_, index) => (index + 1) / 2);

function amount(portions: Portion[], nutrient: Nutrient, unit: string) {
  if (!portions.length) return "—";
  const { known, complete, missing } = mealTotal(portions, nutrient);
  if (complete) return `${display(known)} ${unit}`;
  return <span title={missing.join(", ")}>{missing.length === portions.length ? "Unavailable" : `${display(known)} ${unit} known`}<small> · incomplete</small></span>;
}

export function RestaurantBuilder({ menu, source, fractional = false, note, notice, includeCaffeine = false }: {
  menu: MenuItem[];
  source: string;
  fractional?: boolean;
  note: string;
  notice?: string;
  includeCaffeine?: boolean;
}) {
  const id = useId();
  const metrics = includeCaffeine ? [...nutrients.slice(0, 5), caffeine, ...nutrients.slice(5)] : nutrients;
  const primaryCount = includeCaffeine ? 6 : 5;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState("");
  const [activeOrder, setActiveOrder] = useState<0 | 1>(0);
  const [orders, setOrders] = useState<[Order, Order]>([{}, {}]);
  const [status, setStatus] = useState("");
  const categories = [...new Set(menu.map(({ category }) => category))].sort();
  const available = menu.filter((item) => (!category || item.category === category) &&
    item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const selectedItem = available.find(({ id }) => id === selected) ?? available[0];
  const portions = orders.map((order) => menu.flatMap((item) => order[item.id] ? [{ item, quantity: order[item.id] }] : []));
  const current = portions[activeOrder];

  function update(itemId: string, quantity: number) {
    setOrders((previous) => previous.map((order, index) => {
      if (index !== activeOrder) return order;
      const next = { ...order };
      if (quantity > 0) next[itemId] = Math.min(quantity, 10);
      else delete next[itemId];
      return next;
    }) as [Order, Order]);
    setStatus("");
  }

  function summaryRows(): [string, string][] {
    return metrics.map(([key, label, unit]) => {
      const total = mealTotal(current, key);
      const result = total.complete ? `${display(total.known)} ${unit}` :
        total.missing.length === current.length ? "Unavailable" : `${display(total.known)} ${unit} known (incomplete)`;
      return [label, result];
    });
  }

  async function copy() {
    const rows = summaryRows().map(([label, value]) => `${label}: ${value}`);
    try {
      await navigator.clipboard.writeText([`Meal ${activeOrder === 0 ? "A" : "B"}`, ...rows].join("\n"));
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Clipboard access is unavailable.");
    }
  }

  const missing = [...new Set(current.flatMap(({ item }) =>
    metrics.some(([key]) => item.nutrition[key] === undefined) ? [item.name] : []))];

  return <div className="calculator-layout restaurant-builder printable-calculator">
    <section className="panel" aria-label="Build your meal">
      <div className="form-heading">
        <h2>Build your meal</h2>
        <div className="units" aria-label="Choose order">
          <button type="button" aria-pressed={activeOrder === 0} onClick={() => { setActiveOrder(0); setStatus(""); }}>Meal A</button>
          <button type="button" aria-pressed={activeOrder === 1} onClick={() => { setActiveOrder(1); setStatus(""); }}>Meal B</button>
        </div>
      </div>
      {notice && <p className="page-intro">{notice}</p>}
      <div className="field-grid">
        <div className="field">
          <label htmlFor={`${id}-query`}>Search menu</label>
          <div className="field-control"><input id={`${id}-query`} type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        </div>
        <div className="field">
          <label htmlFor={`${id}-category`}>Menu category</label>
          <div className="field-control"><select id={`${id}-category`} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((value) => <option key={value}>{value}</option>)}
          </select></div>
        </div>
        <div className="field field-wide">
          <label htmlFor={`${id}-item`}>Menu item and serving</label>
          <div className="field-control"><select id={`${id}-item`} value={selectedItem?.id ?? ""} onChange={(event) => setSelected(event.target.value)} disabled={!selectedItem}>
            {!selectedItem && <option value="">No matching items</option>}
            {available.map((item) => <option value={item.id} key={item.id}>{item.name}{item.serving ? ` · ${item.serving}` : ""}</option>)}
          </select></div>
        </div>
      </div>
      <div className="estimate-actions">
        <button type="button" className="button button-primary" disabled={!selectedItem || (orders[activeOrder][selectedItem.id] ?? 0) >= 10}
          onClick={() => { if (selectedItem) update(selectedItem.id, (orders[activeOrder][selectedItem.id] ?? 0) + 1); }}>Add serving</button>
        <button type="button" className="button button-outline" disabled={!current.length} onClick={() => {
          setOrders((previous) => activeOrder === 0 ? [{}, previous[1]] : [previous[0], {}]);
          setStatus("");
        }}>Clear meal</button>
      </div>
      {!!current.length && <ul className="restaurant-order">
        {current.map(({ item, quantity }) => <li key={item.id}>
          <span>{item.name} <small>{display((item.nutrition.calories ?? 0) * quantity)} kcal</small></span>
          <select aria-label={`Servings of ${item.name}`} value={quantity} onChange={(event) => update(item.id, Number(event.target.value))}>
            {portionSteps.filter((number) => fractional || Number.isInteger(number))
              .map((number) => <option key={number} value={number}>{number}×</option>)}
          </select>
          <button type="button" aria-label={`Remove ${item.name}`} onClick={() => update(item.id, 0)}>Remove</button>
        </li>)}
      </ul>}
      <p className="formula">{note} <a href={source}>Restaurant nutrition source</a></p>
    </section>
    <section className="panel result-panel" aria-label="Meal nutrition">
      <h2>Meal {activeOrder === 0 ? "A" : "B"} nutrition</h2>
      <div aria-live="polite"><p className="result-value">{amount(current, "calories", "kcal")}</p>
        <p>{current.length ? `${current.length} selected menu item${current.length === 1 ? "" : "s"}` : "Add a menu item to view the totals."}</p>
      </div>
      {!!current.length && <>
        <dl className="result-breakdown">{metrics.slice(1, primaryCount).map(([key, label, unit]) =>
          <div key={key}><dt>{label}</dt><dd>{amount(current, key, unit)}</dd></div>)}</dl>
        <details><summary>Detailed nutrition</summary><dl className="result-breakdown">
          {metrics.slice(primaryCount).map(([key, label, unit]) => <div key={key}><dt>{label}</dt><dd>{amount(current, key, unit)}</dd></div>)}
        </dl>{!!missing.length && <p className="formula">Some values are unavailable for {missing.join(", ")}.</p>}</details>
        <div className="estimate-actions">
          <button type="button" className="button button-outline" onClick={copy}>Copy totals</button>
          <button type="button" className="button button-outline" onClick={() => downloadCalculatorCsv(summaryRows())}>Download CSV</button>
          <button type="button" className="button button-outline" onClick={() => window.print()}>Print summary</button>
        </div>
        <small role="status">{status}</small>
      </>}
      {portions.every((meal) => meal.length) && <details className="restaurant-comparison">
        <summary>Compare Meal A and Meal B</summary>
        <div className="calculator-table" tabIndex={0} role="region" aria-label="Meal comparison">
          <table><thead><tr><th>Nutrient</th><th>Meal A</th><th>Meal B</th><th>B − A</th></tr></thead>
            <tbody>{metrics.map(([key, label, unit]) => <tr key={key}><th scope="row">{label}</th>
              {portions.map((meal, index) => <td key={index}>{amount(meal, key, unit)}</td>)}<td>{difference(portions[0], portions[1], key, unit)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>}
    </section>
  </div>;
}
