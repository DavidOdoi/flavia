import { describe, expect, it } from "vitest";
import { bmrArticle } from "../data/bmr-article";
import {
  calculateRestingEnergy, cmToInches, feetAndInchesToCm, inchesToCm, kcalToKilojoules, kgToPounds,
  mifflinStJeor, poundsToKg, restingEnergyBreakdown, revisedHarrisBenedict, type ResearchEquation,
} from "../data/resting-energy";

const example = { age: 30, heightCm: 175, weightKg: 75, equation: "male" } as const;

describe("Basal Metabolic Rate Calculator", () => {
  it.each<[number, number, number, ResearchEquation, number]>([
    [30, 175, 75, "male", 1698.75], [30, 175, 75, "female", 1532.75],
    [25, 165, 65, "male", 1561.25], [25, 165, 65, "female", 1395.25],
    [40, 175, 75, "male", 1648.75], [40, 175, 75, "female", 1482.75],
    [35, 180, 85, "male", 1805], [35, 180, 85, "female", 1639],
    [50, 170, 70, "male", 1517.5], [50, 170, 70, "female", 1351.5],
  ])("applies Mifflin-St Jeor for age %s, height %s, weight %s and %s equation", (age, heightCm, weightKg, equation, result) => {
    expect(mifflinStJeor({ age, heightCm, weightKg, equation })).toBeCloseTo(result, 8);
  });

  it.each<[number, number, number, ResearchEquation, number]>([
    [30, 175, 75, "male", 1762.652], [30, 175, 75, "female", 1553.368],
    [25, 165, 65, "male", 1609.077], [25, 165, 65, "female", 1451.568],
    [40, 175, 75, "male", 1705.882], [40, 175, 75, "female", 1510.068],
  ])("applies revised Harris-Benedict for age %s, height %s, weight %s and %s equation", (age, heightCm, weightKg, equation, result) => {
    expect(revisedHarrisBenedict({ age, heightCm, weightKg, equation })).toBeCloseTo(result, 8);
  });

  it("converts exact units and compares full-precision results", () => {
    expect(poundsToKg(100)).toBeCloseTo(45.359237, 10);
    expect(poundsToKg(180)).toBeCloseTo(81.6466266, 10);
    expect(inchesToCm(70)).toBeCloseTo(177.8, 10);
    expect(feetAndInchesToCm(5, 10)).toBeCloseTo(177.8, 10);
    expect(kcalToKilojoules(1500)).toBeCloseTo(6276, 10);
    expect(kcalToKilojoules(1698.75)).toBeCloseTo(7107.57, 8);
    expect(calculateRestingEnergy(example).estimates?.difference).toBeCloseTo(63.902, 8);
    expect(restingEnergyBreakdown("harris", example).total).toBeCloseTo(1762.652, 8);
    expect(bmrArticle).toContain("approximately 1,763 calories per day");
  });

  it("matches every example in the article’s Mifflin-St Jeor table", () => {
    const table = bmrArticle.split("## Comparing BMR Results for Different Adults")[1].split("\n## ")[0];
    const rows = table.split("\n").filter((line) => /^\| \d/.test(line));
    expect(rows).toHaveLength(5);
    for (const row of rows) {
      const [age, heightCm, weightKg, male, female] = row.replaceAll(",", "").split("|").slice(1, -1).map((cell) => Number.parseFloat(cell));
      expect(Math.round(mifflinStJeor({ age, heightCm, weightKg, equation: "male" }))).toBe(male);
      expect(Math.round(mifflinStJeor({ age, heightCm, weightKg, equation: "female" }))).toBe(female);
    }
  });

  it("preserves estimates across repeated measurement conversions", () => {
    let { heightCm, weightKg }: { heightCm: number; weightKg: number } = example;
    for (let i = 0; i < 20; i++) {
      heightCm = inchesToCm(cmToInches(heightCm));
      weightKg = poundsToKg(kgToPounds(weightKg));
    }
    expect(mifflinStJeor({ ...example, heightCm, weightKg })).toBeCloseTo(mifflinStJeor(example), 8);
  });

  it.each([19, 78])("accepts the eligibility boundary age %s", (age) => {
    expect(calculateRestingEnergy({ ...example, age }).estimates).not.toBeNull();
  });

  it.each([
    [{ age: 18 }, "age"], [{ age: 79 }, "age"], [{ age: 30.5 }, "age"], [{ age: NaN }, "age"],
    [{ weightKg: 0 }, "weightKg"], [{ weightKg: Infinity }, "weightKg"], [{ weightKg: NaN }, "weightKg"],
    [{ heightCm: -1 }, "heightCm"], [{ heightCm: 300 }, "heightCm"],
  ] as const)("rejects invalid measurements %j", (patch, field) => {
    const { estimates, errors } = calculateRestingEnergy({ ...example, ...patch });
    expect(estimates).toBeNull();
    expect(errors[field]).toBeTruthy();
  });
});
