import { describe, expect, it } from "vitest";
import { balancedPlates, benchCsv, benchEstimates, convertWeight, parseBenchShare, plateSizes, trainingWeight } from "../data/bench-press";
import { benchPressArticle } from "../data/bench-press-article";

describe("Bench press calculator", () => {
  it.each([
    [100, 1, "100.0", "100.0", "100.0"],
    [135, 3, "148.5", "142.9", "150.7"],
    [135, 5, "157.5", "151.9", "158.6"],
    [185, 5, "215.8", "208.1", "217.3"],
    [225, 5, "262.5", "253.1", "264.3"],
    [100, 5, "116.7", "112.5", "117.5"],
    [100, 10, "133.3", "133.3", "125.9"],
    [60, 10, "80.0", "80.0", "75.5"],
  ])("estimates %s x %s with each formula", (weight, reps, ...expected) => {
    expect(Object.values(benchEstimates(weight, reps)!).map((value) => value.toFixed(1))).toEqual(expected);
  });

  it.each([
    [200, 75, 150], [225, 80, 180], [100, 85, 85], [120, 65, 78],
    [185 * (1 + 5 / 30), 75, 161.9],
  ])("calculates %s at %s%% without rounding the source estimate", (max, percent, expected) => {
    expect(Number(trainingWeight(max, percent).toFixed(1))).toBe(expected);
  });

  it("matches the values in the supplied comparison table", () => {
    const table = benchPressArticle.split("## Bench Press One-Rep Max Comparison Chart")[1].split("\n## ")[0];
    const lines = table.split("\n").filter((line) => /^\| \d/.test(line));
    expect(lines).toHaveLength(6);
    for (const line of lines) {
      const fields = line.split("|").slice(1, -1);
      const [reps, ...values] = fields.map((field) => Number.parseFloat(field));
      expect(Object.values(benchEstimates(135, reps)!).map((value) => Number(value.toFixed(1)))).toEqual(values);
    }
  });

  it.each([[0, 5], [-1, 5], [Number("wrong"), 5], [Infinity, 5], [100, 0], [100, 5.5], [100, 11]])(
    "rejects invalid lift %s x %s", (weight, reps) => expect(benchEstimates(weight, reps)).toBeNull(),
  );

  it("converts the same physical weight across units", () => {
    expect(convertWeight(100, "lb", "kg")).toBe(45.359237);
    expect(convertWeight(45.359237, "kg", "lb")).toBeCloseTo(100, 12);
  });

  it.each<["lb" | "kg", number, number, number, { size: number; count: number }[]]>([
    ["lb", 135, 45, 0, [{ size: 45, count: 1 }]],
    ["lb", 185, 45, 0, [{ size: 45, count: 1 }, { size: 25, count: 1 }]],
    ["lb", 225, 45, 0, [{ size: 45, count: 2 }]],
    ["kg", 100, 20, 0, [{ size: 25, count: 1 }, { size: 15, count: 1 }]],
    ["kg", 60, 20, 0, [{ size: 20, count: 1 }]],
    ["kg", 105, 20, 0, [{ size: 25, count: 1 }, { size: 15, count: 1 }, { size: 2.5, count: 1 }]],
    ["kg", 100, 20, 5, [{ size: 25, count: 1 }, { size: 10, count: 1 }, { size: 2.5, count: 1 }]],
  ])("loads a balanced %s setup at %s", (unit, target, bar, collars, perSide) => {
    expect(balancedPlates(target, bar, collars, unit, plateSizes[unit].map(() => 4))).toMatchObject({
      perSide, combined: target, difference: 0, plateCount: perSide.reduce((total, plate) => total + 2 * plate.count, 0),
    });
  });

  it("respects limit stock and finds a result a greedy pass would miss", () => {
    expect(balancedPlates(185, 45, 0, "lb", [1, 2, 0, 0, 0, 0, 0])).toMatchObject({
      perSide: [{size: 35, count: 2}], combined: 185, difference: 0,
    });
    expect(balancedPlates(184.9, 45, 0, "lb", [1, 2, 0, 0, 0, 0, 0])).toMatchObject({ combined: 135 });
    expect(balancedPlates(30, 45, 0, "lb", plateSizes.lb.map(() => 4))).toBeNull();
    expect(balancedPlates(100, 45, 0, "lb", [0, 0, 0, 0, 0, 0, 0])).toMatchObject({ combined: 45, plateCount: 0 });
  });

  it("validates share state and exports the selected estimate and training weight", () => {
    expect(parseBenchShare("lb,185,5,Epley,75")).toEqual({ unit: "lb", weight: "185", reps: "5", formula: "Epley", percent: "75" });
    for (const input of [null, "oz,20,5,Epley,75", "lb,,5,Epley,75", "kg,0x50,5,Epley,75", "lb,185,11,Epley,75", "kg,80,5,Unknown,75", "kg,80,5,Epley,101"]) {
      expect(parseBenchShare(input)).toBeNull();
    }
    const csv = benchCsv("lb", 185, 5, "Epley", 75);
    expect(csv).toContain("Estimated maximum,215.8,lb");
    expect(csv).toContain("75% training weight,161.9,lb");
  });
});
