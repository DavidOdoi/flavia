const coefficients = {
  men: { polynomial: [-0.0000010930, 0.0007391293, -0.1918759221, 24.0900756, -307.75076], max: 210 },
  women: { polynomial: [-0.0000010706, 0.0005158568, -0.1126655495, 13.6175032, -57.96288], max: 150 },
} as const;

export function dotsCoefficient(category: keyof typeof coefficients, bodyWeightKg: number) {
  const { polynomial, max } = coefficients[category];
  const scoringWeight = Math.min(max, Math.max(40, bodyWeightKg));
  const denominator = polynomial.reduce<number>((value, term) => value * scoringWeight + term, 0);
  return { scoringWeight, coefficient: 500 / denominator };
}
