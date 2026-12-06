export type Availability = "free" | "paid" | "available" | "unavailable" | "unknown";
export const availabilityLabels: Record<Availability, string> = {
  free: "Included in free plan", paid: "Included in paid plan", available: "Available · tier unverified",
  unavailable: "Unavailable", unknown: "Unverified",
};
export type Billing = "monthly" | "annual" | "oneTime";
export const billingLabels: Record<Billing, string> = { monthly: "Monthly billing", annual: "Annual billing", oneTime: "One-time purchase" };
export const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export type Destination = {
  official: string;
  merchant: string;
  country: string;
  affiliate?: { url: string; active: boolean; verifiedOn: string };
};

export function productDestination(destination: Destination, country: string) {
  const affiliate = destination.affiliate;
  if (affiliate?.active && affiliate.verifiedOn && destination.country === country && affiliate.url.startsWith("https://")) {
    return { href: affiliate.url, rel: "sponsored noopener", sponsored: true } as const;
  }
  return { href: destination.official, rel: undefined, sponsored: false } as const;
}

export type GuideImage = { src: string; alt: string; width: number; height: number; source: string; rights: string; caption: string };

export type Product = {
  id: string;
  name: string;
  use: string;
  icon?: "calendar" | "targets" | "list" | "book" | "discover";
  limitation: string;
  facts: Record<string, string>;
  featureNotes?: Record<string, string>;
  featureDevices?: Record<string, string[]>;
  priceNotes?: Partial<Record<Billing, string>>;
  priceSummary?: string;
  costNote?: string;
  cta?: string;
  logo?: GuideImage;
  features: Partial<Record<string, Availability>>;
  prices?: Partial<Record<Billing, number | "unavailable">>;
  annualMonthlyEquivalent?: number;
  freePlan?: boolean;
  imagery?: GuideImage;
  review: { atGlance: string; sections: { title: string; text: string }[]; benefits: string[] };
  sources?: { label: string; href: string; context?: "pricing" | "workflow" }[];
};

export type Criterion = { id: string; label: string; kind: "feature" | "fact"; filter?: boolean; finder?: boolean; overview?: boolean; comparison?: boolean };
export type Goal = { id: string; label: string; features: string[] };
export type Evidence = {
  title: string; url: string; facts: string[]; region: string; platform: string; tier: string;
  checkedOn?: string; status: "brief" | "pending" | "confirmed";
};

export type BestGuide = {
  path: string; title: string; seoTitle: string; description: string; category: string; categoryName: string; categoryUrl: string; breadcrumb: string;
  country: string; draft: boolean; updated: string; author: string; intro: string[];
  heroImage?: { src: string; alt: string; width: number; height: number };
  featuredComparison?: [string, string];
  products: Product[]; criteria: Criterion[]; goals: Goal[]; devices?: Criterion[];
  subscriptions?: { defaultProduct: string };
  sections: { profiles: string; scenarios: string; buyerTips: string; methodology: string };
  scenarios: string;
  conclusion: string;
  buyerTips: { title: string; text: string }[];
  methodology: string;
  faqs: { question: string; answer: string }[];
  related: { href: string; label: string }[];
  evidence: Evidence[];
};

export function featureStatus(product: Product, id: string): Availability {
  return product.features[id] ?? "unknown";
}

function billingStatus(product: Product, billing: Billing): Availability {
  const price = product.prices?.[billing];
  if (typeof price === "number" || (billing === "annual" && product.annualMonthlyEquivalent !== undefined)) return "available";
  return price === "unavailable" ? "unavailable" : "unknown";
}

export function matchProducts(products: Product[], requirements: { label: string; resolve: (product: Product) => Availability }[]) {
  if (!requirements.length) return [];
  const matches = products.map((product) => {
    const met: string[] = [];
    const missing: string[] = [];
    const unknown: string[] = [];
    for (const { label, resolve } of requirements) {
      const status = resolve(product);
      if (status === "unknown") unknown.push(label);
      else if (status === "unavailable") missing.push(label);
      else met.push(status === "paid" ? `${label} (paid plan)` : label);
    }
    return { product, met, missing, unknown };
  });
  const exact = matches.filter(({ missing, unknown }) => !missing.length && !unknown.length);
  return exact.length ? exact : matches.sort((a, b) => b.met.length - a.met.length || a.missing.length - b.missing.length);
}

export function requestedFeature(product: Product, id: string, freeOnly: boolean, devices: string[] = []): Availability {
  const supportedDevices = product.featureDevices?.[id];
  if (supportedDevices && devices.some((device) => !supportedDevices.includes(device))) return "unavailable";
  const status = featureStatus(product, id);
  if (!freeOnly) return status;
  return status === "paid" ? "unavailable" : status === "available" ? "unknown" : status;
}

export function priceRequirement(product: Product, preference: "free" | Billing): Availability {
  if (preference === "free") return product.freePlan === undefined ? "unknown" : product.freePlan ? "free" : "unavailable";
  return billingStatus(product, preference);
}

export function comparePrices(a: Product, b: Product, billing: Billing) {
  const first = a.prices?.[billing];
  const second = b.prices?.[billing];
  if (typeof first === "number" && typeof second === "number") return first - second;
  if (typeof first === "number") return -1;
  if (typeof second === "number") return 1;
  return 0;
}

export function formatPrice(product: Product, billing: Billing) {
  const price = product.prices?.[billing];
  if (typeof price === "number") return [usd(price), product.priceNotes?.[billing]].filter(Boolean).join(" · ");
  if (price === "unavailable") return "Unavailable";
  if (billing === "annual" && product.annualMonthlyEquivalent !== undefined) {
    return `${usd(product.annualMonthlyEquivalent)}/month equivalent · annual charge unverified`;
  }
  return "Unverified";
}

export function subscriptionCosts(input: {
  monthly: number | null; annual: number | null; purchase: number | null; extras: number;
  years: number; subscriptions: number; renewAnnual: boolean | null;
}) {
  const prices = [input.monthly, input.annual, input.purchase, input.extras];
  if (prices.some((price) => price !== null && (!Number.isSafeInteger(price) || price < 0)) ||
    !Number.isInteger(input.years) || input.years < 1 || input.years > 20 ||
    !Number.isInteger(input.subscriptions) || input.subscriptions < 1 || input.subscriptions > 100) return null;
  const months = input.years * 12;
  const monthly = input.monthly === null ? null : input.monthly * months * input.subscriptions;
  const annualYears = input.years === 1 || input.renewAnnual === false ? 1 : input.renewAnnual ? input.years : null;
  const annual = input.annual === null || annualYears === null ? null : input.annual * annualYears * input.subscriptions;
  const purchase = input.purchase === null ? null : input.purchase * input.subscriptions + input.extras;
  const annualDifference = monthly !== null && annual !== null && annualYears === input.years ? monthly - annual : null;
  if ([monthly, annual, purchase].some((cost) => cost !== null && !Number.isSafeInteger(cost))) return null;
  return { months, monthly, annual, annualYears, purchase, annualDifference };
}
