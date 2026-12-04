import { describe, expect, it } from "vitest";
import { cyclingActivities, speedMatches, stationaryActivity } from "../data/cycling-activities";
import { cyclingEnergy, kilometersPerMile, rideMinutes } from "../data/cycling-energy";
import { poundsToKg } from "../data/resting-energy";

describe("cycling energy", () => {
  it.each([
    [70, 4, 30, 147, 110.25],
    [70, 8, 60, 588, 514.5],
    [70, 8.5, 45, 468.5625, 413.4375],
    [80, 10.3, 30, 432.6, 390.6],
    [70, 6.8, 60, 499.8, 426.3],
    [70, 6, 60, 441, 367.5],
    [70, 4, 60, 294, 220.5],
    [70, 8, 0, 0, 0],
  ])("calculates active and total calories at %s kg, %s MET and %s minutes", (kg, met, minutes, total, active) => {
    const energy = cyclingEnergy(kg, [{ minutes, met }]);
    expect(energy.total).toBeCloseTo(total);
    expect(energy.active).toBeCloseTo(active);
    expect(energy.resting).toBeCloseTo(total - active);
  });

  it("sums distinct riding segments without rounding intermediate results", () => {
    const energy = cyclingEnergy(70, [{ minutes: 20, met: 4 }, { minutes: 30, met: 8 }, { minutes: 10, met: 8.5 }]);
    expect(energy.minutes).toBe(60);
    expect(energy.total).toBeCloseTo(496.125);
    expect(energy.active).toBeCloseTo(422.625);
    expect(energy.resting).toBeCloseTo(73.5);
  });

  it("produces the same duration in either unit", () => {
    expect(rideMinutes(15, 10)).toBe(90);
    expect(rideMinutes(15 * kilometersPerMile, 10 * kilometersPerMile)).toBeCloseTo(90);
    expect(poundsToKg(100)).toBeCloseTo(45.359237, 6);
  });
});

describe("published cycling activities", () => {
  it("preserves unique activity codes and motor assistance classifications", () => {
    expect(new Set(cyclingActivities.map(({ code }) => code)).size).toBe(36);
    expect(cyclingActivities.every(({ code }) => /^0\d{4}$/.test(code))).toBe(true);
    expect(cyclingActivities.filter(({ group }) => group === "electric").map(({ met }) => met)).toEqual([6.8, 6, 4]);
  });

  it("matches recorded watts only inside published bands", () => {
    expect(stationaryActivity(65)).toBeUndefined();
    expect(stationaryActivity(126)?.code).toBe("01228");
    expect(stationaryActivity(325)).toBeUndefined();
    expect(stationaryActivity(326)?.code).toBe("01248");
  });

  it("compares converted road speed to the selected band", () => {
    const road = cyclingActivities.find(({ code }) => code === "01030")!;
    expect(speedMatches(road, 20 / kilometersPerMile)).toBe(true);
    expect(speedMatches(road, 25 / kilometersPerMile)).toBe(false);
  });
});
