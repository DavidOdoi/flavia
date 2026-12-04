export type CaffeineAmount = { min: number; max: number };
export type VolumeUnit = "ml" | "fl-oz" | "l";
export type CaffeineUnit = "mg" | "g";

export const fdaCaffeineGuide = "https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much";
const medlineCaffeineGuide = "https://medlineplus.gov/ency/article/002445.htm";
const monsterProductPage = "https://www.monsterenergy.com/en-us/energy-drinks/monster-energy/original-green/";

type ReferenceRow = [
  id: string, name: string, category: string, servingFlOz: number, min: number, max: number,
];

const fdaValues: ReferenceRow[] = [
  ["coffee-fda", "Brewed coffee", "Coffee", 12, 113, 247],
  ["green-tea-fda", "Green tea", "Tea", 12, 37, 37],
  ["black-tea-fda", "Black tea", "Tea", 12, 71, 71],
  ["soft-drink-fda", "Caffeinated soft drink", "Soft drinks", 12, 23, 83],
  ["energy-drink-fda", "Energy drink", "Energy drinks", 12, 41, 246],
];

const medlineValues: ReferenceRow[] = [
  ["espresso-medline", "Espresso", "Coffee", 1, 40, 40],
  ["coffee-medline", "Brewed coffee", "Coffee", 6, 75, 100],
  ["tea-medline", "Green or black tea", "Tea", 16, 60, 100],
  ["cola-medline", "Regular cola", "Soft drinks", 12, 45, 45],
];

function references(rows: ReferenceRow[], source: { name: string; url: string }, brand: string | null = null) {
  return rows.map(([id, name, category, servingFlOz, min, max]) => ({
    id, name, category, servingFlOz, brand, amount: { min, max }, region: "US", source,
    kind: brand ? "declared label value" : min === max ? "published estimate" : "reference range",
  }));
}

export const caffeineSources = [
  ...references(fdaValues, { name: "FDA", url: fdaCaffeineGuide }),
  ...references(medlineValues, { name: "MedlinePlus", url: medlineCaffeineGuide }),
  ...references([["monster-original", "Monster Energy Original Green", "Energy drinks", 16, 160, 160]],
    { name: "Monster Energy", url: monsterProductPage }, "Monster Energy"),
];

export function caffeinePerServing(amount: CaffeineAmount | null, servings: number): CaffeineAmount | null {
  if (!Number.isFinite(servings) || servings < 0) throw new RangeError("Enter a nonnegative serving quantity.");
  if (amount && (!Number.isFinite(amount.min) || !Number.isFinite(amount.max) || amount.min < 0 || amount.min > amount.max)) {
    throw new RangeError("Enter a nonnegative caffeine amount with its minimum at or below its maximum.");
  }
  if (servings === 0) return { min: 0, max: 0 };
  if (!amount) return null;
  const min = amount.min * servings;
  const max = amount.max * servings;
  if (!Number.isFinite(max)) throw new RangeError("The calculated caffeine amount is outside the supported numeric range.");
  return { min, max };
}

export function toMilliliters(volume: number, unit: VolumeUnit) {
  const conversion = { ml: 1, "fl-oz": 29.5735295625, l: 1000 }[unit];
  if (!conversion || !Number.isFinite(volume) || volume < 0) throw new RangeError("Enter a valid volume and unit.");
  const ml = volume * conversion;
  if (!Number.isFinite(ml)) throw new RangeError("The volume is outside the supported numeric range.");
  return ml;
}

export function toMilligrams(value: number, unit: CaffeineUnit) {
  const mg = value * (unit === "g" ? 1000 : 1);
  if ((unit !== "g" && unit !== "mg") || !Number.isFinite(mg) || mg < 0) throw new RangeError("Enter a valid caffeine amount.");
  return mg;
}

export function caffeineFromConcentration(mgPer100Ml: number, volume: number, unit: VolumeUnit) {
  return caffeinePerServing({ min: mgPer100Ml, max: mgPer100Ml }, toMilliliters(volume, unit) / 100)!;
}

export function totalCaffeine(amounts: (CaffeineAmount | null)[]) {
  let min = 0;
  let max = 0;
  let missing = 0;
  for (const amount of amounts) {
    if (!amount) {
      missing += 1;
      continue;
    }
    min += amount.min;
    max += amount.max;
  }
  return { min, max, missing };
}
