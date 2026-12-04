import { describe, expect, it } from "vitest";
import { armyBodyFatArticle } from "../data/army-body-fat-article";
import {
  calculateArmyRatio, displayDistance, exampleDraft, parseHeight, parseWaist, type MeasurementUnit,
} from "../data/army-waist-ratio";

function measure(height: string, waist: string, unit: MeasurementUnit = "inches") {
  return calculateArmyRatio(parseHeight({ ...exampleDraft, height }, unit), parseWaist(waist, unit));
}

describe("Army waist-to-height ratio", () => {
  it.each<[string, string, MeasurementUnit, string]>([
    ["70", "35", "inches", "0.500"], ["70", "36", "inches", "0.514"],
    ["70", "38", "inches", "0.542"], ["70", "38.5", "inches", "0.550"],
    ["70", "39", "inches", "0.557"], ["72", "36", "inches", "0.500"],
    ["72", "40", "inches", "0.555"], ["180", "90", "centimeters", "0.500"],
    ["180", "99", "centimeters", "0.550"], ["170", "85", "centimeters", "0.500"],
  ])("truncates %s / %s in %s", (height, waist, unit, recorded) => {
    expect(measure(height, waist, unit).result?.recorded).toBe(recorded);
  });

  it.each([
    ["54.90", "0.549", "Below"], ["54.99", "0.549", "Below"],
    ["54.9999", "0.549", "Below"], ["54.999999999999999999", "0.549", "Below"],
    ["55.00", "0.550", "At"], ["55.01", "0.550", "At"], ["55.10", "0.551", "Above"],
  ])("compares %s at the recorded threshold without rounding up", (waist, recorded, comparison) => {
    expect(measure("100", waist).result).toMatchObject({
      recorded, comparison, satisfiesNumericalThreshold: comparison === "Below",
    });
  });

  it("normalizes metric and feet-and-inches inputs exactly", () => {
    const height = parseHeight({ ...exampleDraft, feet: "5", inches: "10" }, "feet-inches");
    const waist = parseWaist("35", "inches");
    expect(displayDistance(height, "inches").height).toBe("70");
    expect(displayDistance(height, "centimeters").height).toBe("177.8");
    expect(displayDistance(waist, "centimeters").height).toBe("88.9");
    expect(calculateArmyRatio(height, waist).result).toEqual(measure("177.8", "88.9", "centimeters").result);
    expect(measure("177.8", "97.79", "centimeters").result?.recorded).toBe("0.550");
    expect(displayDistance(parseHeight({ ...exampleDraft, height: "72" }, "inches"), "feet-inches", true).inches).toBe("0");
  });

  it("preserves exact threshold comparisons while formatting converted fields", () => {
    const height = parseHeight(exampleDraft, "inches");
    const waist = parseWaist("38.49999999999999999", "inches");
    expect(displayDistance(waist, "centimeters").height).toBe("97.79");
    expect(displayDistance(waist, "inches").height).toBe("38.5");
    expect(calculateArmyRatio(height, waist).result).toMatchObject({ recorded: "0.549", satisfiesNumericalThreshold: true });
  });

  it.each(["0", "-3", "", "Infinity", "NaN", "1e2", "12,4"])("rejects invalid input %s", (value) => {
    expect(measure(value, "36").heightError).toBe(true);
    expect(measure("70", value).waistError).toBe(true);
  });

  it("rejects unsupported units and non-normalized imperial heights", () => {
    expect(parseHeight({ ...exampleDraft, feet: "5", inches: "12" }, "feet-inches")).toBeNull();
    expect(parseHeight(exampleDraft, "meters" as MeasurementUnit)).toBeNull();
    expect(parseWaist("36", "meters" as MeasurementUnit)).toBeNull();
  });

  it("matches each row of the published draft’s reference chart", () => {
    const table = armyBodyFatArticle.split("## Army Waist-to-Height Ratio Reference Chart")[1].split("\n## ")[0];
    const rows = table.split("\n").filter(line => /^\| \d/.test(line));
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      const [height, waist, recorded] = row.split("|").slice(1, -1).map(cell => cell.trim().split(" ")[0]);
      expect(measure(height, waist).result?.recorded).toBe(recorded);
    }
  });
});
