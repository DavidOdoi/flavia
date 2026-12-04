import { describe, expect, it } from "vitest";
import { walkingEnergy } from "../data/walking-energy";

describe("walking energy", () => {
  it("returns zero distance, duration, and energy for zero steps", () => {
    expect(walkingEnergy(0, 70, 0.762, 3, 3.8)).toEqual({ km: 0, miles: 0, minutes: 0, resting: 0, active: 0, total: 0 });
  });

  it("calculates the 10,000-step example with an unrounded resting adjustment", () => {
    const result = walkingEnergy(10000, 70, 0.762, 3, 3.8);
    expect(result.km).toBeCloseTo(7.62);
    expect(result.miles).toBeCloseTo(4.7347);
    expect(result.active).toBeCloseTo(324.8123, 1);
    expect(result.total).toBeCloseTo(result.resting + result.active);
  });
});
