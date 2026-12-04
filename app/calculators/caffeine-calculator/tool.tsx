"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { downloadCalculatorCsv } from "@/components/calculator-download";
import {
  caffeineFromConcentration, caffeinePerServing, caffeineSources, fdaCaffeineGuide, toMilligrams, totalCaffeine,
  type CaffeineAmount, type CaffeineUnit, type VolumeUnit,
} from "@/data/caffeine";

type Method = "reference" | "serving" | "concentration" | "unknown";
type Entry = {
  id: number;
  name: string;
  serving: string;
  time: string;
  amount: CaffeineAmount | null;
  source: { name: string; url?: string };
};
const initial = {
  method: "reference" as Method, query: "", product: caffeineSources[0].id,
  quantity: "1", name: "", time: "", caffeine: "", caffeineUnit: "mg" as CaffeineUnit,
  volume: "", volumeUnit: "ml" as VolumeUnit,
};

const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
function labelAmount(amount: CaffeineAmount | null) {
  if (!amount) return "Unknown caffeine";
  const min = decimal.format(amount.min);
  const max = decimal.format(amount.max);
  if (amount.min === amount.max) return `${min === "0" && amount.min > 0 ? "<0.01" : min} mg`;
  return min === max ? `${amount.min}–${amount.max} mg` : `${min}–${max} mg`;
}

function numberValue(value: string, message: string) {
  const number = Number(value);
  if (!value.trim() || !Number.isFinite(number) || number < 0) throw new RangeError(message);
  return number;
}

export function Tool() {
  const id = useId();
  const nextId = useRef(0);
  const [form, setForm] = useState(initial);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const query = form.query.trim().toLowerCase();
  const visible = caffeineSources.filter(({ name, category, source, servingFlOz }) =>
    `${name} ${category} ${source.name} ${servingFlOz} fl oz`.toLowerCase().includes(query));
  const product = visible.find(({ id: key }) => key === form.product) ?? visible[0];
  const total = totalCaffeine(entries.map(({ amount }) => amount));
  const maxEntry = entries.reduce((max, { amount }) => Math.max(max, amount?.max ?? 0), 1);
  const totalLabel = entries.length > 0 && total.missing === entries.length ? "Unavailable" : labelAmount(total);

  function update<Key extends keyof typeof initial>(key: Key, value: typeof initial[Key]) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let name = form.name.trim();
    let source: Entry["source"] = { name: "Product label you entered" };
    let amount: Entry["amount"];
    let serving: string;
    try {
      if (form.method === "concentration") {
        if (!name) throw new RangeError("Enter the product name.");
        const caffeine = numberValue(form.caffeine, "Enter the caffeine concentration from the label.");
        const volume = numberValue(form.volume, "Enter the volume consumed.");
        amount = caffeineFromConcentration(toMilligrams(caffeine, form.caffeineUnit), volume, form.volumeUnit);
        const unitNames = { ml: "mL", l: "L", "fl-oz": "US fl oz" };
        serving = `${decimal.format(volume)} ${unitNames[form.volumeUnit]} consumed`;
      } else {
        const quantity = numberValue(form.quantity, "Enter a nonnegative number of servings.");
        serving = `${decimal.format(quantity)} ${quantity === 1 ? "serving" : "servings"}`;
        if (form.method === "reference") {
          if (!product) throw new RangeError("Choose a caffeine source or enter a product label.");
          name = product.name;
          source = product.source;
          amount = caffeinePerServing(product.amount, quantity);
          serving += ` · ${product.servingFlOz} US fl oz per serving · ${product.kind}`;
        } else {
          if (!name) throw new RangeError("Enter the product name.");
          if (form.method === "unknown") {
            amount = caffeinePerServing(null, quantity);
            source = { name: "Caffeine amount unlisted" };
          } else {
            const caffeine = numberValue(form.caffeine, "Enter the caffeine amount listed on the label.");
            const mg = toMilligrams(caffeine, form.caffeineUnit);
            amount = caffeinePerServing({ min: mg, max: mg }, quantity);
          }
        }
      }
      if (amount && !Number.isFinite(total.max + amount.max)) {
        throw new RangeError("The total is outside the supported numeric range. Check the amounts entered.");
      }
    } catch (failure) {
      setError(failure instanceof RangeError ? failure.message : "Check the caffeine values you entered.");
      setFeedback("");
      return;
    }

    const entry = { id: nextId.current++, name, amount, serving, source, time: form.time };
    setEntries((previous) => [...previous, entry]);
    setError("");
    setFeedback(`${name} added.`);
  }

  function rows(): [string, string][] {
    return [
      [total.missing ? "Known subtotal (incomplete)" : "Recorded caffeine", totalLabel],
      ["Entries missing caffeine information", String(total.missing)],
      ...entries.map((entry, index): [string, string] => [
        `Entry ${index + 1} · ${entry.name}`,
        [labelAmount(entry.amount), entry.serving, entry.time, entry.source.url ?? entry.source.name].filter(Boolean).join(" · "),
      ]),
    ];
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(rows().map(([key, value]) => `${key}: ${value}`).join("\n"));
      setFeedback("Copied to clipboard.");
    } catch {
      setFeedback("Clipboard unavailable. Download the CSV or select and copy the results.");
    }
  }

  return <div className="calculator-layout caffeine-calculator printable-calculator">
    <section className="panel" aria-label="Record caffeine">
      <h2>Record a caffeine source</h2>
      <form onSubmit={add} noValidate>
        <div className="field-grid">
          <div className="field caffeine-field field-wide">
            <label htmlFor={`${id}-method`}>How is the caffeine amount listed?</label>
            <div className="field-control"><select id={`${id}-method`} value={form.method}
              onChange={(event) => update("method", event.target.value as Method)}>
              <option value="reference">Use a published reference</option>
              <option value="serving">Amount per serving or container</option>
              <option value="concentration">Concentration per 100 mL</option>
              <option value="unknown">Caffeine amount unknown</option>
            </select></div>
          </div>
          {form.method === "reference" ? <>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-query`}>Search caffeine sources</label>
              <div className="field-control"><input id={`${id}-query`} type="search" value={form.query} onChange={(event) => update("query", event.target.value)} /></div>
            </div>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-product`}>Product and serving size</label>
              <div className="field-control"><select id={`${id}-product`} value={product?.id ?? ""} disabled={!product}
                onChange={(event) => update("product", event.target.value)}>
                {!product && <option value="">No matching sources</option>}
                {visible.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.servingFlOz} US fl oz · {item.source.name}</option>)}
              </select></div>
              {product && <p className="formula">{labelAmount(product.amount)} per {product.servingFlOz} US fl oz · {product.kind}.
                {" "}<a href={product.source.url}>{product.source.name}</a></p>}
            </div>
          </> : <div className="field caffeine-field field-wide">
            <label htmlFor={`${id}-name`}>Product name</label>
            <div className="field-control"><input id={`${id}-name`} type="text" maxLength={100} value={form.name}
              onChange={(event) => update("name", event.target.value)} /></div>
            <p className="formula">Use the label for a drink, decaf coffee, chocolate, or another product.</p>
          </div>}
          {(form.method === "serving" || form.method === "concentration") && <>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-caffeine`}>{form.method === "serving" ? "Caffeine per serving or container" : "Caffeine per 100 mL"}</label>
              <div className="field-control"><input id={`${id}-caffeine`} type="number" min="0" step="any" value={form.caffeine}
                onChange={(event) => update("caffeine", event.target.value)} /></div>
            </div>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-caffeine-unit`}>Caffeine unit on label</label>
              <div className="field-control"><select id={`${id}-caffeine-unit`} value={form.caffeineUnit}
                onChange={(event) => update("caffeineUnit", event.target.value as CaffeineUnit)}>
                <option value="mg">Milligrams (mg)</option><option value="g">Grams (g)</option>
              </select></div>
            </div>
          </>}
          {form.method === "concentration" ? <>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-volume`}>Volume consumed</label>
              <div className="field-control"><input id={`${id}-volume`} type="number" min="0" step="any" value={form.volume}
                onChange={(event) => update("volume", event.target.value)} /></div>
            </div>
            <div className="field caffeine-field">
              <label htmlFor={`${id}-volume-unit`}>Volume unit</label>
              <div className="field-control"><select id={`${id}-volume-unit`} value={form.volumeUnit}
                onChange={(event) => update("volumeUnit", event.target.value as VolumeUnit)}>
                <option value="ml">Milliliters (mL)</option><option value="fl-oz">US fluid ounces</option><option value="l">Liters (L)</option>
              </select></div>
            </div>
          </> : <div className="field caffeine-field">
            <label htmlFor={`${id}-quantity`}>{form.method === "serving" ? "Servings or containers consumed" : "Servings consumed"}</label>
            <div className="field-control"><input id={`${id}-quantity`} type="number" min="0" step="any" value={form.quantity}
              onChange={(event) => update("quantity", event.target.value)} /></div>
          </div>}
          <div className="field caffeine-field">
            <label htmlFor={`${id}-time`}>Consumption time (optional)</label>
            <div className="field-control"><input id={`${id}-time`} type="time" value={form.time}
              onChange={(event) => update("time", event.target.value)} /></div>
          </div>
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="estimate-actions">
          <button className="button button-primary" type="submit">Add source</button>
          <button className="button button-outline" type="button" onClick={() => {
            setEntries([]); setForm(initial); setError(""); setFeedback("Intake record reset.");
          }}>Reset</button>
        </div>
        <p className="formula">This session’s entries stay on your device unless you copy or download them.</p>
        <small role="status">{feedback}</small>
      </form>
    </section>

    <section className="panel result-panel" aria-label="Caffeine results">
      <div aria-live="polite">
        <h2>{total.missing ? "Known caffeine subtotal" : "Total recorded caffeine"}</h2>
        <p className="result-value">{totalLabel}</p>
        <p>{entries.length} recorded {entries.length === 1 ? "source" : "sources"}</p>
        {!!total.missing && <p className="formula">Incomplete. {total.missing} {total.missing === 1 ? "entry is" : "entries are"} missing caffeine information.
          The actual intake may be higher.</p>}
        {total.min !== total.max && <p className="formula">This combines the lower and upper bounds of the recorded sources.</p>}
      </div>
      {!!entries.length && <ul className="caffeine-entries">
        {entries.map((entry) => <li key={entry.id}>
          <div className="caffeine-entry-heading">
            <div><strong>{entry.name}</strong><br />{labelAmount(entry.amount)}</div>
            <button type="button" className="caffeine-remove" aria-label={`Remove ${entry.name}, entry ${entry.id + 1}`}
              onClick={() => {
                setEntries((previous) => previous.filter(({ id: entryId }) => entryId !== entry.id));
                setFeedback(`${entry.name} removed.`);
              }}>Remove</button>
          </div>
          <p className="caffeine-entry-meta">{entry.serving}{entry.time ? ` · ${entry.time}` : ""} · {entry.source.url
            ? <a href={entry.source.url}>{entry.source.name}</a> : entry.source.name}</p>
          {entry.amount && <div className="caffeine-bar" aria-hidden="true">
            <span className="caffeine-bar-min" style={{ width: `${entry.amount.min / maxEntry * 100}%` }} />
            <span className="caffeine-bar-range" style={{ width: `${(entry.amount.max - entry.amount.min) / maxEntry * 100}%` }} />
          </div>}
        </li>)}
      </ul>}
      {!!entries.length && <div className="estimate-actions">
        <button className="button button-outline" type="button" onClick={copy}>Copy results</button>
        <button className="button button-outline" type="button" onClick={() => downloadCalculatorCsv(rows())}>Download CSV</button>
        <button className="button button-outline" type="button" onClick={() => window.print()}>Print summary</button>
      </div>}
      <div className="caffeine-reference">
        <h3>General FDA reference for adults</h3>
        <p>The <a href={fdaCaffeineGuide}>FDA cites 400 mg a day</a> as an amount generally unassociated with negative effects for most adults.
          Individual sensitivity varies. Ask a healthcare professional about pregnancy, breastfeeding, medications, or medical conditions.</p>
        <p className="formula">For suspected excessive intake, contact <a href="https://www.poison.org/articles/caffeine">US Poison Control</a> at
          {" "}<a href="tel:+18002221222">1-800-222-1222</a>. For collapse, seizure, breathing difficulty, or inability to awaken someone, call 911.</p>
      </div>
    </section>
  </div>;
}
