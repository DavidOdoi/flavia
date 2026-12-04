"use client";

import { useRef, useState } from "react";
import {
  calculateLoan, calculateQuote, exampleQuote, loanDefaults, treatments, usd,
  type Installment, type Line, type LoanInputs, type Quote, type Treatment,
} from "@/data/dental-implant-cost";

const quoteKeys = ["A", "B"] as const;
type QuoteKey = (typeof quoteKeys)[number];
type QuoteResult = NonNullable<ReturnType<typeof calculateQuote>["result"]>;

function CostField({ label, value, onChange, error, numeric = false }: {
  label: string; value: string; onChange: (value: string) => void; error?: string; numeric?: boolean;
}) {
  return <div className="field">
    <label>{label}<span className="field-control dental-control">
      <input type="text" inputMode={numeric ? "numeric" : "decimal"} value={value} maxLength={24}
        aria-invalid={Boolean(error)} onChange={(event) => onChange(event.target.value)} />
    </span></label>
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}

function CostLine({ line, errors, onChange, remove, packageMode }: {
  line: Line; errors: Record<string, string>; onChange: (patch: Partial<Line>) => void; remove: () => void; packageMode: boolean;
}) {
  const id = `dental-billing-${line.id}`;
  return <div className="dental-line">
    <div className="dental-line-name">
      {line.custom ? <div className="field"><label>Custom service name
        <span className="field-control dental-control"><input value={line.label} maxLength={96} aria-invalid={Boolean(errors[`${line.id}-label`])}
          onChange={(event) => onChange({ label: event.target.value })} /></span>
        </label>{errors[`${line.id}-label`] && <p className="field-error" role="alert">{errors[`${line.id}-label`]}</p>}</div>
        : <p>{line.label}</p>}
      {line.custom && <button type="button" className="button dental-action" onClick={remove}>Remove item</button>}
    </div>
    <div className="dental-line-fields">
      <div className="field"><label htmlFor={id}>Billing</label>
        <span className="field-control dental-control"><select id={id} aria-label={`Billing for ${line.label || "custom service"}`}
          value={line.billing} onChange={(event) => onChange({ billing: event.target.value as Line["billing"] })}>
          <option value="unlisted">Not listed</option>
          {packageMode && <option value="included">Included in package</option>}
          <option value="separate">Billed separately</option>
        </select></span>
      </div>
      {line.billing === "separate" && <>
        <CostField label={`${line.label || "Custom service"} unit cost (USD)`} value={line.cost} error={errors[`${line.id}-cost`]} onChange={(cost) => onChange({ cost })} />
        <CostField label={`${line.label || "Custom service"} quantity`} value={line.quantity} numeric error={errors[`${line.id}-quantity`]} onChange={(quantity) => onChange({ quantity })} />
      </>}
    </div>
  </div>;
}

function Amortization({ schedule }: { schedule: Installment[] }) {
  return <details className="dental-schedule">
    <summary>Amortization schedule</summary>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Monthly loan amortization schedule">
      <table>
        <caption>Payments rounded to cents. The final installment settles the remaining balance.</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Payment</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Balance</th></tr></thead>
        <tbody>{schedule.map(({ month, payment, principal, interest, balance }) => <tr key={month}>
          <th scope="row">{month}</th><td>{usd(payment)}</td><td>{usd(principal)}</td><td>{usd(interest)}</td><td>{usd(balance)}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

function QuoteComparison({ quotes, results }: { quotes: Record<QuoteKey, Quote>; results: Record<QuoteKey, QuoteResult | null> }) {
  const unique = new Map<string, string>();
  for (const key of quoteKeys) for (const line of quotes[key].lines) {
    if (line.billing !== "unlisted" && line.label.trim()) unique.set(line.label.trim().toLowerCase(), line.label.trim());
  }

  function serviceValue(key: QuoteKey, name: string) {
    if (!results[key]) return "Complete the estimate";
    const matching = quotes[key].lines.filter((line) => line.label.trim().toLowerCase() === name);
    const billed = results[key].breakdown.filter((line) => line.label.trim().toLowerCase() === name);
    if (billed.length) return `${usd(billed.reduce((total, line) => total + line.total, 0))} · Qty ${billed.reduce((count, line) => count + line.quantity, 0)}`;
    return matching.some((line) => line.billing === "included") ? "Included in package" : "Not listed";
  }

  return <section className="panel dental-comparison" aria-labelledby="dental-comparison-heading">
    <h2 id="dental-comparison-heading">Compare Provider Quotations</h2>
    <p className="dental-note">Check that both quotes include the same services. Ask the provider about missing items and what each package covers.</p>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Provider quotation comparison">
      <table>
        <thead><tr><th scope="col">Treatment or service</th><th scope="col">Quote A</th><th scope="col">Quote B</th></tr></thead>
        <tbody>
          <tr><th scope="row">Treatment</th>{quoteKeys.map(key => <td key={key}>{treatments[quotes[key].treatment].label}</td>)}</tr>
          <tr><th scope="row">Price source</th>{quoteKeys.map(key => <td key={key}>{quotes[key].providerPrices ? "Provider quote entered" : "Illustrative or incomplete"}</td>)}</tr>
          <tr><th scope="row">Package charges</th>{quoteKeys.map(key => {
            const line = results[key]?.breakdown.find(({ id }) => id === "package");
            return <td key={key}>{line ? `${usd(line.total)} · Qty ${line.quantity}` : "Not listed"}</td>;
          })}</tr>
          {[...unique].map(([name, label]) => <tr key={name}><th scope="row">{label}</th>
            {quoteKeys.map(key => <td key={key}>{serviceValue(key, name)}</td>)}
          </tr>)}
          {(["subtotal", "discount", "insurance", "responsibility"] as const).map((field, index) => <tr key={field}>
            <th scope="row">{["Treatment subtotal", "Provider discount", "Estimated insurance", "Patient responsibility"][index]}</th>
            {quoteKeys.map(key => {
              const result = results[key];
              return <td key={key}>{result ? (result.breakdown.length ? usd(result[field]) : "No priced services") : "Complete the estimate"}</td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>;
}

const financeFields = [
  ["down", "Down payment (USD)"], ["annualRate", "Nominal annual interest rate (%)"], ["months", "Term (months)"],
  ["financedFee", "Fee added to the loan (USD)"], ["separateFee", "Fee paid separately (USD)"],
] as const;

export function DentalImplantForm() {
  const customId = useRef(0);
  const [quotes, setQuotes] = useState({ A: exampleQuote(), B: exampleQuote("single", true) });
  const [active, setActive] = useState<QuoteKey>("A");
  const [compare, setCompare] = useState(false);
  const [financing, setFinancing] = useState<Record<QuoteKey, LoanInputs | null>>({ A: null, B: null });
  const [notice, setNotice] = useState("");
  const [fallback, setFallback] = useState("");

  const quote = quotes[active];
  const loan = financing[active];
  const packageMode = treatments[quote.treatment].package;
  const { errors, result } = calculateQuote(quote);
  const finance = result && loan ? calculateLoan(result.responsibility, loan) : null;
  const terms = finance?.result;

  function clearExport() {
    setNotice("");
    setFallback("");
  }

  function patchQuote(patch: Partial<Quote>) {
    clearExport();
    setQuotes({ ...quotes, [active]: { ...quote, ...patch } });
  }

  function changeTreatment(treatment: Treatment) {
    clearExport();
    setQuotes({ ...quotes, [active]: exampleQuote(treatment) });
    setFinancing({ ...financing, [active]: null });
  }

  function reset() {
    clearExport();
    setQuotes({ A: exampleQuote(), B: exampleQuote("single", true) });
    setFinancing({ A: null, B: null });
    setCompare(false);
    setActive("A");
  }

  function lineFields(line: Line) {
    return <CostLine key={line.id} line={line} errors={errors} packageMode={packageMode}
      onChange={(patch) => patchQuote({ lines: quote.lines.map((item) => item.id === line.id ? { ...item, ...patch } : item) })}
      remove={() => patchQuote({ lines: quote.lines.filter((item) => item.id !== line.id) })} />;
  }

  const treatmentRows: [string, number][] = result ? [
    ["Treatment subtotal", result.subtotal], ["Provider discount", result.discount],
    ["Estimated insurance contribution", result.insurance], ["Estimated patient responsibility", result.responsibility],
  ] : [];

  const financingRows: [string, number][] = terms ? [
    ["Down payment", terms.down], ["Financed principal", terms.principal], ["Estimated monthly payment", terms.regularPayment],
    ["Loan repayment", terms.loanRepayment], ["Total interest", terms.totalInterest], ["Financed fees", terms.financedFee],
    ["Fees paid separately", terms.separateFee], ["Total patient payment with financing", terms.totalPayment],
  ] : [];

  function exportRows() {
    if (!result) return [];
    return [
      ["Treatment", treatments[quote.treatment].label],
      ["Price source", quote.providerPrices ? "Provider quote entered" : "Illustrative estimate"],
      ...result.breakdown.map((row) => [`${row.label} × ${row.quantity}`, usd(row.total)]),
      ...[...treatmentRows, ...financingRows].map(([label, amount]) => [label, usd(amount)]),
    ];
  }

  async function copy() {
    const text = exportRows().map(([label, value]) => `${label}: ${value}`).join("\n");
    clearExport();
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Estimate copied.");
    } catch {
      setFallback(text);
      setNotice("Select and copy the text below.");
    }
  }

  function download() {
    const csv = [["Item", "Value"], ...exportRows()].map((row) => row.map((value, index) => {
      // Keep user-entered service names from becoming spreadsheet formulas.
      const cell = index === 0 && /^\s*[=+\-@]/.test(value) ? "'" + value : value;
      return `"${cell.replaceAll('"', '""')}"`;
    }).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "flavia-dental-implant-estimate.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    setNotice("Estimate downloaded.");
  }

  return <section className="dental-calculator" aria-label="Dental implant treatment budget">
    <div className="dental-toolbar">
      <button type="button" className="button dental-action" onClick={() => {
        clearExport();
        setCompare(!compare);
        if (compare) setActive("A");
      }}>{compare ? "Close quote comparison" : "Compare two quotes"}</button>
      {compare && <div className="units" role="group" aria-label="Quote to edit">
        {quoteKeys.map((key) => <button key={key} type="button" aria-pressed={active === key}
          onClick={() => { clearExport(); setActive(key); }}>Quote {key}</button>)}
      </div>}
      <button type="button" className="button dental-action" onClick={reset}>Reset calculator</button>
    </div>
    {result && <p className="dental-mobile-total">Estimated responsibility <strong>{usd(result.responsibility)}</strong> <a href="#dental-results">See breakdown</a></p>}
    <div className="calculator-layout dental-layout">
      <div className="panel dental-inputs">
        <h2>Treatment costs</h2>
        <p className="dental-note">Prices are editable USD budgeting examples. Selecting a different treatment starts a new estimate.</p>
        <div className="field">
          <label htmlFor="dental-treatment">Treatment type</label>
          <span className="field-control dental-control"><select id="dental-treatment" value={quote.treatment}
            onChange={(event) => changeTreatment(event.target.value as Treatment)}>
            {Object.entries(treatments).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select></span>
        </div>
        <label className="dental-check"><input type="checkbox" checked={quote.providerPrices}
          onChange={(event) => patchQuote({ providerPrices: event.target.checked })} /> I’m entering my provider’s itemized prices</label>
        {packageMode && <>
          <div className="field-grid">
            <CostField label="Cost per package (USD)" value={quote.packageCost} error={errors["package-cost"]} onChange={(packageCost) => patchQuote({ packageCost })} />
            <CostField label="Number of packages" value={quote.packageCount} numeric error={errors["package-quantity"]} onChange={(packageCount) => patchQuote({ packageCount })} />
          </div>
          <p className="dental-note">Mark covered services as included. Only enter separate charges for services outside the package price.</p>
        </>}
        {quote.treatment === "bridge" && <p className="dental-note">Enter fixture and prosthetic quantities separately using your proposed treatment plan.</p>}
        <div>{quote.lines.filter(line => !line.optional).map(lineFields)}</div>
        <details className="dental-optional">
          <summary>Additional procedures</summary>
          {quote.lines.filter(line => line.optional).map(lineFields)}
        </details>
        <button type="button" className="button dental-action" onClick={() => patchQuote({ lines: [...quote.lines, {
          id: `custom-${++customId.current}`, label: "", cost: "", quantity: "1", billing: "separate", optional: false, custom: true,
        }] })}>Add custom cost</button>
        <div className="field-grid dental-adjustments">
          <CostField label="Provider discount (USD)" value={quote.discount} error={errors.discount} onChange={(discount) => patchQuote({ discount })} />
          <CostField label="Estimated insurer contribution (USD)" value={quote.insurance} error={errors.insurance} onChange={(insurance) => patchQuote({ insurance })} />
        </div>
        <label className="dental-check"><input type="checkbox" checked={Boolean(loan)}
          onChange={(event) => { clearExport(); setFinancing({ ...financing, [active]: event.target.checked ? loanDefaults : null }); }} /> Estimate fixed-rate financing</label>
        {loan && result?.responsibility !== 0 && <>
          <p className="dental-note">Use the contract’s nominal interest rate. The model covers fixed installments. Deferred-interest offers and revolving credit follow different rules.</p>
          <div className="field-grid">
            {financeFields.map(([key, label]) => <CostField key={key} label={label} value={loan[key]} numeric={key === "months"} error={finance?.errors[key]}
              onChange={(value) => { clearExport(); setFinancing({ ...financing, [active]: { ...loan, [key]: value } }); }} />)}
          </div>
        </>}
      </div>
      <div id="dental-results" className="panel result-panel dental-results">
        <h2>Estimated patient responsibility</h2>
        <div role="status">
          {result ? <p className="result-value" data-dental-result>{usd(result.responsibility)}</p> : <p>Check the highlighted amounts to see your estimate.</p>}
        </div>
        <p className="dental-note">{quote.providerPrices ? "Based on the prices you entered." : "Illustrative estimate. Use an itemized provider quote for your own budget."} Confirm coverage and financing terms with your insurer or lender.</p>
        {errors.total && <p className="field-error" role="alert">{errors.total}</p>}
        {result && <>
          <dl className="result-breakdown">{treatmentRows.slice(0, 3).map(([label, cents]) => <div key={label}><dt>{label}</dt><dd>{usd(cents)}</dd></div>)}</dl>
          <details className="dental-optional"><summary>Itemized cost breakdown</summary>
            {result.breakdown.length ? <dl className="result-breakdown">{result.breakdown.map(({ id, label, quantity, total }) =>
              <div key={id}><dt>{label} × {quantity}</dt><dd>{usd(total)}</dd></div>,
            )}</dl> : <p>No separately billed costs entered.</p>}
          </details>
          {terms && <section className="dental-financing" aria-labelledby="dental-financing-heading">
            <h3 id="dental-financing-heading">Estimated financing</h3>
            {result.responsibility === 0 ? <p className="dental-note">There is no patient balance to finance.</p> : <>
              <dl className="result-breakdown">{financingRows.map(([label, cents]) => <div key={label}><dt>{label}</dt><dd>{usd(cents)}</dd></div>)}</dl>
              {terms.schedule.length > 0 && <Amortization schedule={terms.schedule} />}
            </>}
          </section>}
          <div className="dental-toolbar dental-export">
            <button type="button" className="button dental-action" onClick={() => void copy()}>Copy estimate</button>
            <button type="button" className="button dental-action" onClick={download}>Download CSV</button>
            <button type="button" className="button dental-action" onClick={() => window.print()}>Print budget</button>
          </div>
        </>}
        <p className="dental-note dental-status" role="status">{notice}</p>
        {fallback && <textarea className="dental-copy" aria-label="Estimate text to copy" value={fallback} readOnly onFocus={(event) => event.target.select()} />}
      </div>
    </div>
    {compare && <QuoteComparison quotes={quotes} results={{ A: calculateQuote(quotes.A).result, B: calculateQuote(quotes.B).result }} />}
    <p className="dental-note">Example charges come from the supplied budgeting brief. Your entries stay in this page while you use it.</p>
  </section>;
}
