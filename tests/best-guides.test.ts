import { describe, expect, it } from "vitest";
import { comparePrices, featureStatus, formatPrice, matchProducts, priceRequirement, productDestination, requestedFeature,
  subscriptionCosts, type BestGuide, type Product,
} from "../data/best-guides";
import { mealPlanningGuide } from "../data/meal-planning-guide";

const products = mealPlanningGuide.products;
const eatThisMuch = products.find(({ id }) => id === "eat-this-much")!;
const planToEat = products.find(({ id }) => id === "plan-to-eat")!;
const paprika = products.find(({ id }) => id === "paprika")!;

describe("buying guide product comparisons", () => {
  it("distinguishes unknown features from unavailable prices or features", () => {
    expect(priceRequirement(planToEat, "free")).toBe("unavailable");
    expect(priceRequirement(paprika, "free")).toBe("free");
    expect(featureStatus(paprika, "groceries")).toBe("free");
    expect(featureStatus(paprika, "sharing")).toBe("unknown");
    expect(priceRequirement(paprika, "monthly")).toBe("unknown");
    expect(paprika.prices?.oneTime).toBeUndefined();
    expect(formatPrice(eatThisMuch, "annual")).toContain("annual charge unverified");
    expect(comparePrices(eatThisMuch, planToEat, "annual")).toBeGreaterThan(0);
  });

  it("returns only documented matches when available", () => {
    const result = matchProducts(products, [{ label: "Automatic planning", resolve: (product) => featureStatus(product, "automatic") }]);
    expect(result.map(({ product }) => product.id)).toEqual(["eat-this-much", "samsung-food"]);
  });

  it("explains a missing preference separately from unverified criteria", () => {
    const result = matchProducts([eatThisMuch, planToEat], [
      { label: "Permanent free plan", resolve: (product) => priceRequirement(product, "free") },
      { label: "Household sharing", resolve: (product) => requestedFeature(product, "sharing", true) },
    ]);
    expect(result[0]).toMatchObject({ product: { id: "eat-this-much" }, met: ["Permanent free plan"], unknown: ["Household sharing"], missing: [] });
    expect(result.find(({ product }) => product.id === "plan-to-eat")?.missing).toEqual(["Permanent free plan", "Household sharing"]);
  });

  it("keeps paid tiers and unsupported platforms out of free matches", () => {
    const samsung = products.find(({ id }) => id === "samsung-food")!;
    expect(requestedFeature(eatThisMuch, "groceries", true)).toBe("unavailable");
    expect(requestedFeature(samsung, "sharing", true, ["web"])).toBe("unavailable");
    expect(requestedFeature(samsung, "sharing", true, ["android", "ios"])).toBe("free");
    const result = matchProducts(products, [{ label: "Free grocery lists", resolve: (product) => requestedFeature(product, "groceries", true) }]);
    expect(result.map(({ product }) => product.id)).toEqual(["mealime", "paprika", "samsung-food"]);
  });

  it("accepts hardware-specific criteria without billing data", () => {
    const hardware = {
      criteria: [
        { id: "dimensions", label: "Folded dimensions", kind: "fact" },
        { id: "incline", label: "Adjustable incline", kind: "feature", filter: true },
      ],
      goals: [{ id: "hill", label: "Change workout incline", features: ["incline"] }],
      products: [
        { ...planToEat, id: "synthetic-treadmill", facts: { dimensions: "20 × 45 in" }, features: { incline: "available" } },
        { ...paprika, id: "synthetic-flat-treadmill", facts: { dimensions: "22 × 48 in" }, features: { incline: "unavailable" } },
      ],
    } satisfies Pick<BestGuide, "criteria" | "goals" | "products">;
    const goal = hardware.goals[0];
    expect(matchProducts(hardware.products, [{ label: goal.label, resolve: (product: Product) => featureStatus(product, goal.features[0]) }]))
      .toMatchObject([{ product: { id: "synthetic-treadmill", facts: { dimensions: "20 × 45 in" } } }]);
  });

  it("activates a verified compensated link only for its approved country", () => {
    const destination = { official: "https://example.com", merchant: "Example", country: "US",
      affiliate: { url: "https://example.com/affiliate", active: true, verifiedOn: "2026-12-06" } };
    expect(productDestination(destination, "US")).toEqual({
      href: "https://example.com/affiliate", rel: "sponsored noopener", sponsored: true,
    });
    expect(productDestination(destination, "CA")).toMatchObject({ href: destination.official, sponsored: false });
  });
});

describe("subscription cost calculator", () => {
  const inputs = { monthly: 595, annual: 4900, purchase: null, extras: 0, years: 3, subscriptions: 1 };
  it.each([[595, 4900, 7140, 2240], [699, 5999, 8388, 2389]])("compares first-year prices", (monthly, annual, total, difference) => {
    expect(subscriptionCosts({ ...inputs, monthly, annual, years: 1, renewAnnual: null }))
      .toMatchObject({ monthly: total, annual, annualDifference: difference });
  });

  it("keeps an absent annual price out of the results", () => {
    expect(subscriptionCosts({ ...inputs, annual: null, years: 1, renewAnnual: null }))
      .toMatchObject({ monthly: 7140, annual: null, annualDifference: null });
  });

  it("matches the supplied three-year comparison with explicit renewal", () => {
    expect(subscriptionCosts({ ...inputs, renewAnnual: true })).toMatchObject({
      monthly: 21420, annual: 14700, annualDifference: 6720,
    });
  });

  it("does not assume annual renewal or compare differently covered periods", () => {
    expect(subscriptionCosts({ ...inputs, renewAnnual: null })).toMatchObject({ annual: null, annualDifference: null });
    expect(subscriptionCosts({ ...inputs, renewAnnual: false })).toMatchObject({ annual: 4900, annualDifference: null });
  });

  it("supports one-time purchases, extras and genuine free pricing", () => {
    expect(subscriptionCosts({ ...inputs, monthly: 0, purchase: 1399, extras: 950, subscriptions: 2, renewAnnual: true }))
      .toMatchObject({ monthly: 0, purchase: 3748, annualDifference: -29400 });
  });

  it("rejects invalid time periods, fractions of a cent and negative costs", () => {
    expect(subscriptionCosts({ ...inputs, years: 0, renewAnnual: null })).toBeNull();
    expect(subscriptionCosts({ ...inputs, annual: 2.55, renewAnnual: null })).toBeNull();
    expect(subscriptionCosts({ ...inputs, extras: -1, renewAnnual: null })).toBeNull();
  });
});
