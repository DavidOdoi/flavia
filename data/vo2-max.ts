export function heartRateVo2(resting: number, maximum: number) {
  return 15.3 * maximum / resting;
}

export function rockportVo2(weightLb: number, age: number, maleCoefficient: boolean, minutes: number, heartRate: number) {
  return 132.853 - 0.0769 * weightLb - 0.3877 * age + 6.315 * Number(maleCoefficient) -
    3.2649 * minutes - 0.1565 * heartRate;
}

export function cooperVo2(distanceMeters: number) {
  return (distanceMeters - 504.9) / 44.73;
}

export function decimalWalkMinutes(minutes: number, seconds: number) {
  return minutes + seconds / 60;
}
