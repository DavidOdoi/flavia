import { describe, expect, it } from "vitest";
import { calculateLoan, calculateQuote, exampleQuote, fixedPayment, loanDefaults, usd, usdToCents } from "../data/dental-implant-cost";

describe("Dental implant cost calculator", () => {
  it.each([
    ["single", 405000], ["multiple", 765000], ["arch", 1800000], ["both", 3600000],
  ] as const)("uses the illustrative %s treatment assumptions", (type, subtotal) => {
    expect(calculateQuote(exampleQuote(type)).result?.subtotal).toBe(subtotal);
  });

  it("keeps shared services once and applies optional quantities independently", () => {
    const quote = exampleQuote("multiple");
    for (const line of quote.lines) if (["implant", "abutment", "crown"].includes(line.id)) line.quantity = "3";
    expect(calculateQuote(quote).result?.subtotal).toBe(1125000);
    const single = exampleQuote();
    const graft = single.lines.find(({ id }) => id === "graft")!;
    const extraction = single.lines.find(({ id }) => id === "extraction")!;
    graft.billing = "separate";
    expect(calculateQuote(single).result?.subtotal).toBe(485000);
    extraction.billing = "separate";
    expect(calculateQuote(single).result?.subtotal).toBe(515000);
    graft.billing = "unlisted";
    expect(calculateQuote(single).result?.subtotal).toBe(435000);
    for (const line of single.lines) if (!["consultation","imaging"].includes(line.id)) line.billing = "unlisted";
    expect(calculateQuote(single).result?.subtotal).toBe(45000);
  });

  it("counts separately billed work and excludes package inclusions", () => {
    const quote = exampleQuote("both");
    quote.lines.find(({ id }) => id === "graft")!.billing = "separate";
    quote.lines.find(({ id }) => id === "crown")!.billing = "included";
    expect(calculateQuote(quote).result?.subtotal).toBe(3680000);
    quote.lines.push({ id: "extra", label: "Permanent crown", cost: "1300", quantity: "1", billing: "separate", optional: false, custom: true });
    expect(calculateQuote(quote).errors["extra-cost"]).toContain("already marked as included");
  });

  it("keeps bridge fixture and prosthetic quantities independent", () => {
    const quote = exampleQuote("bridge");
    quote.lines.find(({ id }) => id === "implant")!.quantity = "2";
    Object.assign(quote.lines.find(({ id }) => id === "bridge")!, { cost: "2000", quantity: "3", billing: "separate" });
    expect(calculateQuote(quote).result?.subtotal).toBe(1055000);
  });

  it("deducts insurance after discounts and validates the remaining balance", () => {
    const quote = exampleQuote();
    expect(calculateQuote({ ...quote, insurance: "1000" }).result?.responsibility).toBe(305000);
    expect(calculateQuote({ ...quote, discount: "500", insurance: "1000" }).result?.responsibility).toBe(255000);
    expect(calculateQuote({ ...quote, discount: "4100" }).errors.discount).toBeTruthy();
    expect(calculateQuote({ ...quote, discount: "1000", insurance: "3500" }).errors.insurance).toBeTruthy();
    expect(calculateQuote(exampleQuote("single", true)).result?.breakdown).toEqual([]);
  });

  it("handles exact cent amounts without losing zero or accepting invalid money", () => {
    expect(usdToCents("0")).toBe(0);
    expect(usdToCents("0.29")).toBe(29);
    expect(usdToCents(".5")).toBe(50);
    for (const value of ["", "-1", "Infinity", "0.291", "1000000.01", "1e6"]) expect(usdToCents(value)).toBeNull();
  });

  it.each([
    [255000, 0, 12, "$212.50"], [255000, 8, 24, "$115.33"], [255000, 12, 36, "$84.70"],
    [300000, 0, 24, "$125.00"], [500000, 12, 24, "$235.37"], [1000000, 0, 60, "$166.67"],
  ])("calculates payment for %s cents at %s%% over %s months", (principal, annualRate, months, expected) => {
    const loan = calculateLoan(principal, { ...loanDefaults, annualRate: String(annualRate), months: String(months) }).result!;
    expect(usd(loan.regularPayment)).toBe(expected);
    expect(loan.schedule.at(-1)?.balance).toBe(0);
    expect(loan.schedule.reduce((total, row) => total + row.principal, 0)).toBe(principal);
  });

  it("handles fees, final cent reconciliation, and small nonzero rates", () => {
    const loan = calculateLoan(305000, { down: "500", annualRate: "8", months: "24", financedFee: "50", separateFee: "15" }).result!;
    expect(loan.principal).toBe(260000);
    expect(loan.totalPayment).toBe(50000 + loan.loanRepayment + 1500);
    expect(loan.totalInterest).toBe(loan.schedule.reduce((total, line) => total + line.interest, 0));
    const zeroInterest = calculateLoan(1000000, { ...loanDefaults, months: "60" }).result!;
    expect(zeroInterest.schedule.at(-1)?.payment).toBe(16647);
    expect(fixedPayment(255000, 0.000000001, 12)).toBeCloseTo(21250, 5);
  });

  it("rejects invalid active loans and skips interest/term fields for zero balances", () => {
    expect(calculateLoan(50000, { ...loanDefaults, down: "501" }).errors.down).toBeTruthy();
    expect(calculateLoan(50000, { ...loanDefaults, months: "0" }).errors.months).toBeTruthy();
    expect(calculateLoan(50000, { ...loanDefaults, months: "2.5" }).errors.months).toBeTruthy();
    expect(calculateLoan(50000, { ...loanDefaults, annualRate: "-1" }).errors.annualRate).toBeTruthy();
    expect(calculateLoan(0, { ...loanDefaults, months: "" }).result?.regularPayment).toBe(0);
    expect(calculateLoan(50000, { ...loanDefaults, down: "500", months: "" }).result?.regularPayment).toBe(0);
  });
});
