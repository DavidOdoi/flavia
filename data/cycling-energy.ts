import { activityEnergy } from "./activity-energy";

export const kilometersPerMile = 1.609344;

export function rideMinutes(distance: number, speed: number) {
  return distance / speed * 60;
}

export type CyclingSegment = { minutes: number; met: number };

export function cyclingEnergy(weightKg: number, segments: CyclingSegment[]) {
  let minutes = 0;
  let resting = 0;
  let active = 0;
  let total = 0;
  for (const segment of segments) {
    const energy = activityEnergy(weightKg, segment.minutes, segment.met);
    minutes += segment.minutes;
    resting += energy.resting;
    active += energy.active;
    total += energy.total;
  }
  return { minutes, resting, active, total };
}
