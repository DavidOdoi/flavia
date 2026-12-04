export const formulas = ["Epley", "Brzycki", "Lombardi"] as const;
export type BenchFormula = (typeof formulas)[number];
export type WeightUnit = "lb" | "kg";

export const trainingPercentages = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 40];
export const benchDefaults = { weight: "185", reps: "5", unit: "lb" as WeightUnit, formula: "Epley" as BenchFormula, percent: "75" };
export const poundsToKilograms = 0.45359237;
export const defaultBarbells = { lb: 45, kg: 20 };
export const plateSizes = { lb: [45, 35, 25, 10, 5, 2.5, 1.25], kg: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5] };
export const maxPlatePairs = 99;

export function convertWeight(weight: number, from: WeightUnit, to: WeightUnit) {
  if (from === to) return weight;
  return to === "kg" ? weight * poundsToKilograms : weight / poundsToKilograms;
}

export function benchEstimates(weight: number, reps: number) {
  if (!Number.isFinite(weight) || weight <= 0 || !Number.isInteger(reps) || reps < 1 || reps > 10) return null;
  if (reps === 1) return { Epley: weight, Brzycki: weight, Lombardi: weight };

  const estimates = {
    Epley: weight * (1 + reps / 30),
    Brzycki: weight * (36 / (37 - reps)),
    Lombardi: weight * Math.pow(reps, 0.10),
  };
  return Object.values(estimates).every(Number.isFinite) ? estimates : null;
}

export function isTrainingPercent(percent: number) {
  return Number.isFinite(percent) && percent > 0 && percent <= 100;
}

export function trainingWeight(max: number, percent: number) {
  return max * (percent / 100);
}

export function parseBenchShare(value: string | null): typeof benchDefaults | null {
  if (!value || value.length > 160) return null;
  const [unit, weight, reps, formula, percent, ...rest] = value.split(",");
  if (rest.length || (unit !== "lb" && unit !== "kg") || !formulas.includes(formula as BenchFormula)) return null;
  if (![weight, reps, percent].every((field) => /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(field ?? ""))) return null;
  if (!benchEstimates(Number(weight), Number(reps)) || !isTrainingPercent(Number(percent))) return null;
  return { weight, reps, unit, formula: formula as BenchFormula, percent };
}

export const benchNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
});

export function benchCsv(unit: WeightUnit, weight: number, reps: number, formula: BenchFormula, percent: number) {
  const estimates = benchEstimates(weight, reps);
  if (!estimates) return "";
  const selected = estimates[formula];
  const referencePercentages = isTrainingPercent(percent)
    ? [...new Set([...trainingPercentages, percent])].sort((a, b) => b - a)
    : trainingPercentages;
  const csvNumber = (value: number) => benchNumber.format(value).replaceAll(",", "");
  const rows = [
    ["Metric", "Value", "Unit"],
    ["Weight lifted", weight, unit], ["Repetitions", reps, ""], ["Selected formula", formula, ""],
    ["Estimated maximum", csvNumber(selected), unit],
    ...formulas.map((method) => [method, csvNumber(estimates[method]), unit]),
    ...referencePercentages.map((percentage) => [`${percentage}% training weight`, csvNumber(trainingWeight(selected, percentage)), unit]),
  ];
  return rows.map((row) => row.join(",")).join("\r\n");
}

type PlatePlan = { counts: number[]; pairs: number };

function preferPlates(candidate: PlatePlan, existing: PlatePlan | undefined) {
  if (!existing || candidate.pairs < existing.pairs) return true;
  if (candidate.pairs > existing.pairs) return false;
  const firstDifference = candidate.counts.findIndex((quantity, index) => quantity !== existing.counts[index]);
  return firstDifference !== -1 && candidate.counts[firstDifference] > existing.counts[firstDifference];
}

export function balancedPlates(target: number, barbell: number, collars: number, unit: WeightUnit, inventory: number[]) {
  const sizes = plateSizes[unit];
  const unloaded = barbell + collars;
  if (![target, barbell, collars, unloaded].every(Number.isFinite) || target < unloaded || barbell <= 0 || collars < 0
    || inventory.length !== sizes.length
    || inventory.some((count) => !Number.isInteger(count) || count < 0 || count > maxPlatePairs)) return null;

  const capacity = Math.floor((target - unloaded) * 2);
  const reachable = new Map<number, PlatePlan>([[0, { counts: sizes.map(() => 0), pairs: 0 }]]);
  // Loads are represented in half-unit ticks across both sides, so plate arithmetic stays exact.
  // Treat each stock quantity as binary-sized bundles for a bounded subset search.
  for (const [index, size] of sizes.entries()) {
    let remaining = inventory[index];
    for (let batch = 1; remaining > 0; batch *= 2) {
      const count = Math.min(batch, remaining);
      remaining -= count;
      const ticks = size * 4 * count;
      if (ticks > capacity) continue;
      for (const [previous, plan] of [...reachable]) {
        const total = previous + ticks;
        if (total > capacity || unloaded + total / 2 > target) continue;
        const counts = [...plan.counts];
        counts[index] += count;
        const candidate = { counts, pairs: plan.pairs + count };
        if (preferPlates(candidate, reachable.get(total))) reachable.set(total, candidate);
      }
    }
  }

  let achieved = 0;
  for (const ticks of reachable.keys()) if (ticks > achieved) achieved = ticks;
  const plan = reachable.get(achieved)!;
  const combined = unloaded + achieved / 2;
  return {
    perSide: sizes.flatMap((size, index) => plan.counts[index] ? [{ size, count: plan.counts[index] }] : []),
    plateCount: plan.pairs * 2,
    combined,
    difference: target - combined,
  };
}
