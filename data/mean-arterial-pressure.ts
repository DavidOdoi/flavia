export const maxPressureInput = 400;

export function estimateMeanArterialPressure(systolic: number, diastolic: number) {
  if (!Number.isFinite(systolic) || !Number.isFinite(diastolic) ||
      diastolic <= 0 || systolic <= diastolic || systolic > maxPressureInput) return null;

  return { mean: (systolic + 2 * diastolic) / 3, pulse: systolic - diastolic };
}

export function isSeverePressureReading(systolic: number, diastolic: number) {
  return (Number.isFinite(systolic) && systolic > 180) || (Number.isFinite(diastolic) && diastolic > 120);
}
