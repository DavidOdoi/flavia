export const walkingPresets = [
  { mph: 2, met: 2.8, code: "17152" },
  { mph: 2.5, met: 3, code: "17170" },
  { mph: 3, met: 3.8, code: "17190" },
  { mph: 3.5, met: 4.8, code: "17200" },
  { mph: 4, met: 5.5, code: "17220" },
  { mph: 4.5, met: 7, code: "17230" },
] as const;

export function walkingEnergy(steps: number, kg: number, stepMeters: number, mph: number, met: number) {
  const km = steps * stepMeters / 1000;
  const miles = steps * stepMeters / 1609.344;
  const minutes = miles / mph * 60;
  const resting = 3.5 * kg / 200 * minutes;
  return { km, miles, minutes, resting, active: resting * (met - 1), total: resting * met };
}
