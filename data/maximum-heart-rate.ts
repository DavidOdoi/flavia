export const traditionalMaxHeartRate = (age: number) => 220 - age;
export const tanakaMaxHeartRate = (age: number) => 208 - 0.7 * age;
export const gulatiMaxHeartRate = (age: number) => 206 - 0.88 * age;

export const heartRateMethods = ["traditional", "tanaka", "gulati"] as const;
export type HeartRateMethod = typeof heartRateMethods[number];

export function isHeartRateAge(age: number) {
  return Number.isInteger(age) && age >= 18 && age <= 100;
}

export function maximumHeartRateEstimates(age: number) {
  if (!isHeartRateAge(age)) return null;
  return {
    traditional: traditionalMaxHeartRate(age),
    tanaka: tanakaMaxHeartRate(age),
    gulati: gulatiMaxHeartRate(age),
  };
}

export function maximumHeartRateChartAges(age: number) {
  const ages = Array.from({ length: 13 }, (_, index) => 20 + index * 5);
  return isHeartRateAge(age) ? [...new Set([...ages, age])].sort((a, b) => a - b) : ages;
}
