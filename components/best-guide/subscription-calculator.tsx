"use client";

import { useState } from "react";
import { subscriptionCosts, usd, type Product } from "@/data/best-guides";

const moneyFields = [
  ["monthly", "Monthly subscription price ($)"], ["annual", "Annual subscription price ($)"],
  ["purchase", "One-time price per purchase ($)"], ["extras", "Additional platform purchases, total ($)"],
] as const;

function cents(value: string) {
  if (!value.trim()) return null;
  if (!/^\d*\.?\d{0,2}$/.test(value) || value === ".") return NaN;
  return Math.round(Number(value) * 100);
}

function enteredPrice(price: number | "unavailable" | undefined) {
  return typeof price === "number" ? (price / 100).toFixed(2) : "";
}

function productPrices(product: Product | undefined) {
  return {
    monthly: enteredPrice(product?.prices?.monthly),
    annual: enteredPrice(product?.prices?.annual),
    purchase: enteredPrice(product?.prices?.oneTime),
  };
}

export function SubscriptionCalculator({ products, defaultProduct }: { products: Product[]; defaultProduct: string }) {
  const [selected, setSelected] = useState(defaultProduct);
  const product = products.find(({ id }) => id === selected);
  const [input, setInput] = useState({ ...productPrices(product), extras: "", years: "1", subscriptions: "1", renew: "" });
  const result = subscriptionCosts({
    monthly: cents(input.monthly), annual: cents(input.annual), purchase: cents(input.purchase),
    extras: cents(input.extras) ?? 0, years: Number(input.years), subscriptions: Number(input.subscriptions),
    renewAnnual: input.renew === "" ? null : input.renew === "yes",
  });
  const value = (amount: number | null, months: number) => amount === null ? "—" :
    <>{usd(amount)} <small>{usd(Math.round(amount / months))}/month equivalent</small></>;
  return <section id="subscription-cost" className="guide-section" aria-labelledby="subscription-title">
    <div className="guide-section-heading"><h2 id="subscription-title">Compare subscription costs</h2>
      <p>Use your quoted prices to see what each billing model costs over time.</p>
    </div>
    <div className="guide-finder">
      <div className="guide-panel">
        <div className="guide-field-grid">
          <label>Product or custom prices
            <select value={selected} onChange={(event) => {
              const id = event.target.value;
              setSelected(id);
              setInput({ ...input, ...productPrices(products.find((item) => item.id === id)), renew: "" });
            }}>
              {products.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              <option value="">Enter my own prices</option>
            </select>
          </label>
        </div>
        {product?.costNote && <p className="guide-caption">{product.costNote}</p>}
        {product?.priceNotes?.monthly && <p className="guide-caption">{product.priceNotes.monthly}.</p>}
        {product?.annualMonthlyEquivalent !== undefined && <p className="guide-caption">Enter the actual annual charge from checkout. A monthly equivalent is a different billing figure.</p>}
        <div className="guide-field-grid">
          {moneyFields.map(([key, label]) => <label key={key}>{label}
            <input inputMode="decimal" value={input[key]} aria-invalid={Number.isNaN(cents(input[key])) || undefined} onChange={(event) => setInput({ ...input, [key]: event.target.value })} />
          </label>)}
          <label>Years of use<input type="number" min="1" max="20" step="1" value={input.years}
            onChange={(event) => setInput({ ...input, years: event.target.value })} /></label>
          <label>Separate subscriptions or purchases<input type="number" min="1" max="100" step="1" value={input.subscriptions}
            onChange={(event) => setInput({ ...input, subscriptions: event.target.value })} /></label>
          {Number(input.years) > 1 && <label>Annual billing renewal
            <select value={input.renew} onChange={(event) => setInput({ ...input, renew: event.target.value })}>
              <option value="">Choose an assumption</option><option value="no">Charge in year one only</option>
              <option value="yes">Renew at the same price each year</option>
            </select>
          </label>}
        </div>
      </div>
      <div className="guide-panel guide-matches" aria-live="polite">
        <h3>Estimated cost</h3>
        {result ? <>
          <dl className="guide-cost-results">
            <div><dt>Monthly billing</dt><dd>{value(result.monthly, result.months)}</dd></div>
            <div><dt>Annual billing{result.annualYears === 1 && result.months > 12 ? " (first year)" : ""}</dt>
              <dd>{input.annual.trim() === "" ? "Enter an annual price" :
                result.annualYears ? value(result.annual, result.annualYears * 12) : "Select a renewal assumption"}</dd></div>
            <div><dt>One-time purchase</dt><dd>{value(result.purchase, result.months)}</dd></div>
          </dl>
          {result.annualDifference !== null && <p className="guide-savings">
            {result.annualDifference === 0 ? "Monthly and annual billing cost the same."
              : <><strong>{usd(Math.abs(result.annualDifference))}</strong> lower with {result.annualDifference > 0 ? "annual" : "monthly"} billing over {input.years} {Number(input.years) === 1 ? "year" : "years"}.</>}
          </p>}
          <p className="guide-caption">Totals assume the prices you enter stay constant. Add taxes to those inputs if applicable. Additional platform purchases apply to the one-time total.</p>
        </> : <p role="alert">Enter nonnegative prices with up to two decimal places, 1–20 whole years, and 1–100 separate subscriptions or purchases.</p>}
      </div>
    </div>
  </section>;
}
