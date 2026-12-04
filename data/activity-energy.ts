export function activityEnergy(weightKg: number, minutes: number, met: number) {
  const resting = 3.5 * weightKg / 200 * minutes;
  return { resting, active: resting * (met - 1), total: resting * met };
}
