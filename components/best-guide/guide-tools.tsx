"use client";

import { useId, useState } from "react";
import {
  availabilityLabels, billingLabels, comparePrices, featureStatus, formatPrice, matchProducts, priceRequirement, usd,
  type BestGuide, type Billing, type Product,
} from "@/data/best-guides";

type ComparisonProps = Pick<BestGuide, "products" | "criteria" | "devices" | "goals"> & { pricing: boolean };
const billingModes = ["monthly", "annual", "oneTime"] as const;

function ToggleList({ label, entries, selected, onSelect }: {
  label: string;
  entries: { id: string; label: string }[];
  selected: string[];
  onSelect: (next: string[]) => void;
}) {
  return <fieldset className="guide-toggles">
    <legend>{label}</legend>
    <div>{entries.map(({ id, label: option }) => <label key={id}>
      <input type="checkbox" checked={selected.includes(id)} onChange={(event) =>
        onSelect(event.target.checked ? [...selected, id] : selected.filter((key) => key !== id))} />
      {option}
    </label>)}</div>
  </fieldset>;
}

export function ProductFinder({ products, criteria, devices = [], goals, pricing }: ComparisonProps) {
  const id = useId();
  const [goal, setGoal] = useState("");
  const [budget, setBudget] = useState<"" | "free" | Billing>("");
  const [selectedDevices, setDevices] = useState<string[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const featureCriteria = criteria.filter(({ kind }) => kind === "feature");
  const requiredFeatures = [...new Set([...(goals.find(({ id: key }) => key === goal)?.features ?? []), ...features])];
  const requirements = [
    ...requiredFeatures.map((key) => ({
      label: featureCriteria.find(({ id }) => id === key)?.label ?? key,
      resolve(product: Product) {
        const status = featureStatus(product, key);
        if (budget !== "free") return status;
        return status === "paid" ? "unavailable" as const : status === "available" ? "unknown" as const : status;
      },
    })),
    ...devices.filter(({ id }) => selectedDevices.includes(id)).map(({ id, label }) => ({
      label, resolve: (product: Product) => featureStatus(product, id),
    })),
    ...(budget ? [{
      label: budget === "free" ? "Permanent free plan" : billingLabels[budget],
      resolve: (product: Product) => priceRequirement(product, budget),
    }] : []),
  ];
  const matches = matchProducts(products, requirements);
  const exact = matches.length > 0 && matches.every(({ missing, unknown }) => !missing.length && !unknown.length);
  const shown = exact ? matches : matches.slice(0, 3);
  return <section id="finder" className="guide-section" aria-labelledby="finder-title">
    <div className="guide-section-heading">
      <h2 id="finder-title">Find your match</h2>
      <p>Choose what matters to you. The finder uses documented features and flags gaps in the research.</p>
    </div>
    <div className="guide-finder">
      <div className="guide-panel">
        <div className="guide-field-grid">
          <label htmlFor={`${id}-goal`}>Main goal
            <select id={`${id}-goal`} value={goal} onChange={(event) => setGoal(event.target.value)}>
              <option value="">Choose a goal</option>
              {goals.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          {pricing && <label htmlFor={`${id}-budget`}>Preferred pricing
            <select id={`${id}-budget`} value={budget} onChange={(event) => setBudget(event.target.value as typeof budget)}>
              <option value="">No preference</option><option value="free">Permanent free plan</option>
              {billingModes.map((billing) => <option value={billing} key={billing}>{billingLabels[billing]}</option>)}
            </select>
          </label>}
        </div>
        {!!devices.length && <ToggleList label="Your devices" entries={devices} selected={selectedDevices} onSelect={setDevices} />}
        {!!featureCriteria.length && <ToggleList label="Features you need"
          entries={featureCriteria.filter(({ finder }) => finder !== false)}
          selected={features} onSelect={setFeatures} />}
        {requirements.length > 0 && <button type="button" className="guide-button guide-button-light" onClick={() => {
          setGoal(""); setBudget(""); setDevices([]); setFeatures([]);
        }}>Clear preferences</button>}
      </div>
      <div className="guide-panel guide-matches">
        <h3>{requirements.length ? exact ? "Your matches" : "Closest candidates" : "Your shortlist"}</h3>
        <p className="guide-match-status" role="status">
          {!requirements.length ? "Select a goal, price, device, or feature to see which products fit."
            : exact ? `${shown.length} ${shown.length === 1 ? "product matches" : "products match"} your criteria.`
              : matches.some(({ met }) => met.length)
                ? "No product has a documented match for every preference."
                : "No selected preference has a documented match. The candidates below still have research gaps."}
        </p>
        {shown.map(({ product, met, missing, unknown }) => <div className="guide-match" key={product.id}>
          <a href={`#${product.id}`}>{product.name}</a>
          {met.length > 0 && <p><strong>Matches</strong> {met.join(", ")}</p>}
          {missing.length > 0 && <p><strong>Unavailable for your selection</strong> {missing.join(", ")}</p>}
          {unknown.length > 0 && <p><strong>Unverified</strong> {unknown.join(", ")}</p>}
        </div>)}
      </div>
    </div>
  </section>;
}

export function ComparisonTable({ products, criteria, devices = [], pricing }: ComparisonProps) {
  const [features, setFeatures] = useState<string[]>([]);
  const [onlyFree, setOnlyFree] = useState(false);
  const [sort, setSort] = useState<"" | Billing>("");
  const filters = criteria.filter(({ filter, kind }) => filter && kind === "feature");
  const sortable = pricing ? billingModes.filter((mode) =>
    products.filter((product) => typeof product.prices?.[mode] === "number").length >= 2) : [];
  const visible = products.filter((product) => (!onlyFree || product.freePlan === true) && features.every((key) => {
    const status = featureStatus(product, key);
    if (onlyFree) return status === "free";
    return status === "free" || status === "paid" || status === "available";
  }));
  if (sort) visible.sort((a, b) => comparePrices(a, b, sort));
  return <section id="comparison" className="guide-section" aria-labelledby="comparison-title">
    <div className="guide-section-heading">
      <h2 id="comparison-title">Compare the shortlist</h2>
      <p>Filters show documented availability. Unverified details remain visible in the unfiltered table.</p>
    </div>
    <div className="guide-panel guide-table-panel">
      {pricing && <label className="guide-checkbox"><input type="checkbox" checked={onlyFree} onChange={(event) => setOnlyFree(event.target.checked)} /> Permanent free plan</label>}
      {onlyFree && features.length > 0 && <p className="guide-caption">Showing features documented on a permanent free plan.</p>}
      {!!filters.length && <ToggleList label="Show products with" entries={filters} selected={features} onSelect={setFeatures} />}
      {!!sortable.length && <label className="guide-sort">Sort by price within one billing type
        <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
          <option value="">Editorial order</option>
          {sortable.map((billing) => <option key={billing} value={billing}>{billingLabels[billing]}</option>)}
        </select>
      </label>}
      <p className="guide-caption" role="status">{visible.length} of {products.length} candidates shown.</p>
      {visible.length ? <div className="guide-table-wrapper" role="region" tabIndex={0} aria-label="Product comparison table">
        <table>
          <caption>Comparison by product{pricing ? " · US prices in USD" : ""}</caption>
          <thead><tr><th scope="col">Criteria</th>{visible.map((product) =>
            <th scope="col" key={product.id}><a href={`#${product.id}`}>{product.name}</a></th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Use case</th>{visible.map((product) => <td key={product.id}>{product.use}</td>)}</tr>
            {pricing && <>
              <tr><th scope="row">Permanent free plan</th>{visible.map((product) => <td key={product.id}>
                {product.freePlan === undefined ? "Unverified" : product.freePlan ? "Available" : "Unavailable"}
              </td>)}</tr>
              {billingModes.map((billing) => <tr key={billing}><th scope="row">{billingLabels[billing]}</th>{visible.map((product) =>
                <td key={product.id}>{formatPrice(product, billing)}</td>)}</tr>)}
            </>}
            {[...criteria, ...devices].map((criterion) => <tr key={criterion.id}>
              <th scope="row">{criterion.label}</th>{visible.map((product) => <td key={product.id}>
                {criterion.kind === "feature" ? availabilityLabels[featureStatus(product, criterion.id)] : product.facts[criterion.id] ?? "Unverified"}
              </td>)}
            </tr>)}
            <tr><th scope="row">Important limitation</th>{visible.map((product) => <td key={product.id}>{product.limitation}</td>)}</tr>
          </tbody>
        </table>
      </div> : <p>Clear a filter or use the finder to see the closest candidates.</p>}
    </div>
  </section>;
}
