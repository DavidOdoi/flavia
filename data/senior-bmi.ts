export function adultBmi(weightKg: number, heightCm: number) {
  return weightKg / (heightCm / 100) ** 2;
}

const categories = [
  [18.5, "Underweight"], [25, "Healthy weight"], [30, "Overweight"],
  [35, "Class 1 obesity"], [40, "Class 2 obesity"], [Infinity, "Class 3 obesity"],
] as const;

export function adultBmiCategory(value: number) {
  return categories.find(([upper]) => value < upper)?.[1];
}

export function bmiDecimals(value: number) {
  const category = adultBmiCategory(value);
  for (let digits = 1; digits <= 16; digits += 1) {
    if (adultBmiCategory(Number(value.toFixed(digits))) === category) return digits;
  }
  return 17;
}
