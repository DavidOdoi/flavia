export const treatments = {
  single: { label: "Single-tooth implant", package: false },
  multiple: { label: "Multiple implant restorations", package: false },
  bridge: { label: "Implant-supported bridge", package: false },
  arch: { label: "Single-arch restoration", package: true },
  both: { label: "Both-arch restoration", package: true },
  custom: { label: "Custom treatment package", package: true },
};

const services = [
  { id: "consultation", label: "Consultation and examination", cost: "150", optional: false },
  { id: "imaging", label: "Diagnostic imaging", cost: "300", optional: false },
  { id: "implant", label: "Implant placement and post", cost: "1800", optional: false },
  { id: "abutment", label: "Abutment", cost: "500", optional: false },
  { id: "crown", label: "Permanent crown", cost: "1300", optional: false },
  { id: "extraction", label: "Tooth extraction", cost: "300", optional: true },
  { id: "graft", label: "Bone graft", cost: "800", optional: true },
  { id: "sinus", label: "Sinus lift", cost: "1500", optional: true },
  { id: "sedation", label: "Additional sedation", cost: "400", optional: true },
  { id: "temporary", label: "Temporary restoration", cost: "300", optional: true },
  { id: "follow-up", label: "Additional follow-up", cost: "150", optional: true },
];

export type Treatment = keyof typeof treatments;
export type Line = {
  id: string; label: string; cost: string; quantity: string;
  billing: "separate" | "included" | "unlisted"; optional: boolean; custom?: boolean;
};
export type Quote = {
  treatment: Treatment; providerPrices: boolean; packageCost: string; packageCount: string;
  lines: Line[]; discount: string; insurance: string;
};
export type LoanInputs = { down: string; annualRate: string; months: string; financedFee: string; separateFee: string };

export const loanDefaults: LoanInputs = { down: "0", annualRate: "0", months: "24", financedFee: "0", separateFee: "0" };

export function exampleQuote(treatment: Treatment = "single", blank = false): Quote {
  const packageMode = treatments[treatment].package;
  const lines = services.map((service): Line => {
    const quantity = treatment === "multiple" && ["implant", "abutment", "crown"].includes(service.id) ? "2" : "1";
    return { ...service, quantity, billing: blank || packageMode || service.optional ? "unlisted" : "separate" };
  });
  if (treatment === "bridge") {
    const crown = lines.find((line) => line.id === "crown")!;
    Object.assign(crown, { id: "bridge", label: "Bridge prosthetic unit", cost: "", billing: "unlisted" });
  }
  return {
    treatment, providerPrices: false, packageCost: treatment === "custom" || blank ? "" : "18000",
    packageCount: treatment === "both" ? "2" : "1", lines, discount: "0", insurance: "0",
  };
}

export const dentalLimits = { dollars: 1_000_000, quantity: 1_000, months: 360, annualRate: 100 };
const formatDollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const usd = (cents: number) => formatDollars.format(cents / 100);

export function usdToCents(input: string): number | null {
  const value = input.trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents <= dentalLimits.dollars * 100 ? cents : null;
}

function quantity(input: string, max: number) {
  const value = Number(input);
  return /^\d+$/.test(input) && Number.isInteger(value) && value > 0 && value <= max ? value : null;
}

export function calculateQuote(quote: Quote) {
  const errors: Record<string, string> = {};
  const breakdown: { id: string; label: string; quantity: number; unitCost: number; total: number }[] = [];

  function add(id: string, label: string, cost: string, count: string) {
    const unitCost = usdToCents(cost);
    const number = quantity(count, dentalLimits.quantity);
    if (unitCost === null) errors[`${id}-cost`] = "Enter a USD amount from $0 to $1,000,000, with up to two decimals.";
    if (number === null) errors[`${id}-quantity`] = "Enter a whole quantity from 1 to 1,000.";
    if (unitCost !== null && number !== null) breakdown.push({ id, label, unitCost, quantity: number, total: unitCost * number });
  }

  const packageMode = treatments[quote.treatment].package;
  const included = new Set(quote.lines.filter((line) => line.billing === "included").map((line) => line.label.trim().toLowerCase()));
  if (packageMode) add("package", "Treatment package", quote.packageCost, quote.packageCount);
  for (const line of quote.lines) {
    if (line.billing !== "unlisted" && !line.label.trim()) errors[`${line.id}-label`] = "Enter a name for the service.";
    if (line.billing !== "separate") continue;
    if (packageMode && included.has(line.label.trim().toLowerCase())) {
      errors[`${line.id}-cost`] = "This service is already marked as included in the package.";
      continue;
    }
    add(line.id, line.label, line.cost, line.quantity);
  }

  const subtotal = breakdown.reduce((sum, line) => sum + line.total, 0);
  const discount = usdToCents(quote.discount);
  const insurance = usdToCents(quote.insurance);
  if (discount === null) errors.discount = "Enter a valid provider discount in USD.";
  else if (discount > subtotal) errors.discount = "The discount can’t exceed the treatment subtotal.";
  if (insurance === null) errors.insurance = "Enter a valid estimated insurer contribution in USD.";
  else if (discount !== null && discount <= subtotal && insurance > subtotal - discount) {
    errors.insurance = "Insurance can’t exceed the discounted treatment cost.";
  }
  if (!Number.isSafeInteger(subtotal)) errors.total = "The estimate is too large. Reduce the quantities or charges.";
  if (Object.keys(errors).length || discount === null || insurance === null) return { errors, result: null };
  return { errors, result: { breakdown, subtotal, discount, insurance, responsibility: subtotal - discount - insurance } };
}

export type Installment = { month: number; payment: number; principal: number; interest: number; balance: number };

export function fixedPayment(principal: number, annualRate: number, term: number) {
  const monthlyRate = annualRate / 1200;
  return monthlyRate === 0 ? principal / term : principal * monthlyRate / -Math.expm1(-term * Math.log1p(monthlyRate));
}

export function calculateLoan(responsibility: number, input: LoanInputs) {
  const errors: Record<string, string> = {};
  const schedule: Installment[] = [];
  if (responsibility === 0) return { errors, result: {
    down: 0, principal: 0, regularPayment: 0, loanRepayment: 0, totalInterest: 0, financedFee: 0, separateFee: 0, totalPayment: 0, schedule,
  } };

  const down = usdToCents(input.down);
  const financedFee = usdToCents(input.financedFee);
  const separateFee = usdToCents(input.separateFee);
  if (down === null || down > responsibility) errors.down = "Enter a down payment from $0 up to the patient responsibility.";
  if (financedFee === null) errors.financedFee = "Enter a valid financed fee in USD.";
  if (separateFee === null) errors.separateFee = "Enter a valid separately paid fee in USD.";
  if (Object.keys(errors).length || down === null || financedFee === null || separateFee === null) return { errors, result: null };

  const principal = responsibility - down + financedFee;
  const annualRate = Number(input.annualRate);
  const months = quantity(input.months, dentalLimits.months);
  if (principal > 0 && (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(input.annualRate.trim()) || !Number.isFinite(annualRate) || annualRate > dentalLimits.annualRate)) {
    errors.annualRate = "Enter a nominal annual interest rate from 0% to 100%.";
  }
  if (principal > 0 && months === null) errors.months = "Enter a whole repayment term from 1 to 360 months.";
  if (Object.keys(errors).length) return { errors, result: null };

  const regularPayment = principal > 0 && months ? Math.round(fixedPayment(principal, annualRate, months)) : 0;
  let balance = principal;
  for (let month = 1; months !== null && month <= months && balance > 0; month++) {
    const interest = Math.round(balance * annualRate / 1200);
    const payment = month === months ? balance + interest : Math.min(regularPayment, balance + interest);
    const paidPrincipal = payment - interest;
    balance -= paidPrincipal;
    schedule.push({ month, payment, principal: paidPrincipal, interest, balance });
  }
  const loanRepayment = schedule.reduce((sum, row) => sum + row.payment, 0);
  return { errors, result: {
    down, principal, regularPayment, loanRepayment, totalInterest: loanRepayment - principal,
    financedFee, separateFee, totalPayment: down + loanRepayment + separateFee, schedule,
  } };
}
