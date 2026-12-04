import { describe, expect, it } from "vitest";
import { bodyFatNumber, bodyFatResultRows, bodyMassBreakdown, calculateBodyFat, deurenbergBodyFat,
  exampleMeasurements, fromMetric, relativeFatMass, toMetric, type Equation } from "../data/body-fat";

const example = { ...exampleMeasurements, age: 30, equation: "male", method: "rfm" } as const;

describe("Body Fat Percentage Calculator", () => {
  it.each<[Equation, number, number, "metric" | "imperial", string]>([
    ["male", 180, 90, "metric", "24.0"],
    ["female", 180, 90, "metric", "36.0"],
    ["male", 175, 85, "metric", "22.8"],
    ["female", 165, 80, "metric", "34.8"],
    ["male", 170, 100, "metric", "30.0"],
    ["female", 160, 80, "metric", "36.0"],
    ["male", 70, 35, "imperial", "24.0"],
    ["female", 64, 32, "imperial", "36.0"],
  ])("estimates %s RFM for height %s and waist %s in %s", (equation, height, waist, units, expected) => {
    const estimate = relativeFatMass(toMetric(height, "height", units), toMetric(waist, "waist", units), equation);
    expect(bodyFatNumber.format(estimate)).toBe(expected);
  });

  it.each<[Equation, number, number, number]>([
    ["male", 30, 25, 20.7], ["female", 30, 25, 31.5],
    ["male", 40, 25, 23], ["female", 40, 25, 33.8],
    ["male", 25, 30, 25.55], ["female", 25, 30, 36.35],
    ["male", 50, 25, 25.3], ["female", 50, 25, 36.1],
  ])("applies the %s Deurenberg equation at age %s and BMI %s", (equation, age, bmi, expected) => {
    expect(deurenbergBodyFat(bmi, age, equation)).toBeCloseTo(expected, 10);
  });

  it.each([
    [80, 25, 20, 60], [81, 24, 19.44, 61.56], [70, 30, 21, 49],
    [90, 20, 18, 72], [180, 25, 45, 135], [160, 30, 48, 112],
  ])("derives fat and fat-free mass from weight %s and body fat %s", (weight, percentage, fat, fatFree) => {
    const result = bodyMassBreakdown(weight, percentage);
    expect(result.fatMass).toBeCloseTo(fat, 10);
    expect(result.fatFreeMass).toBeCloseTo(fatFree, 10);
  });

  it("preserves physical measurements and compares both methods", () => {
    expect(toMetric(70, "height", "imperial")).toBeCloseTo(177.8, 10);
    expect(toMetric(180, "weight", "imperial")).toBeCloseTo(81.6466266, 10);
    for (const field of ["height", "waist", "weight"] as const) {
      const original = exampleMeasurements[field]!;
      let measurement = original;
      for (let i = 0; i < 20; i++) measurement = toMetric(fromMetric(measurement, field, "imperial"), field, "imperial");
      expect(measurement).toBeCloseTo(original, 10);
    }
    const { result } = calculateBodyFat(example);
    expect(result?.bodyFat).toBe(24);
    expect(result?.comparison?.difference).toBeCloseTo(3.3, 10);
    expect(calculateBodyFat({ ...example, age: 20 }).result).not.toBeNull();
    expect(calculateBodyFat({ ...example, age: 90 }).result?.bmiOutsideSample).toBe(true);
  });

  it("requires weight only for BMI and reports masses in the requested unit", () => {
    const rfm = calculateBodyFat({ ...example, weight: null });
    expect(rfm.result).toMatchObject({ bodyFat: 24, fatMass: null, fatFreeMass: null, comparison: null });
    expect(calculateBodyFat({ ...example, method: "bmi", weight: null }).errors.weight).toBeTruthy();
    const bmi = calculateBodyFat({ ...example, method: "bmi", waist: null });
    expect(bmi.result?.bodyFat).toBeCloseTo(20.7, 10);
    expect(bmi.result?.comparison).toBeNull();
    const result = calculateBodyFat(example).result!;
    expect(bodyFatResultRows(result, "metric")).toContainEqual(["Estimated fat mass", "19.4", "kg"]);
    expect(bodyFatResultRows(result, "imperial")).toContainEqual(["Estimated fat-free mass", "135.7", "lb"]);
  });

  it.each([
    [{ age: 17 }, "age"], [{ age: 20.5 }, "age"], [{ age: 126 }, "age"],
    [{ height: 0 }, "height"], [{ height: null }, "height"], [{ height: Infinity }, "height"],
    [{ waist: 0 }, "waist"], [{ waist: null }, "waist"], [{ waist: NaN }, "waist"],
    [{ weight: -1 }, "weight"], [{ waist: 20 }, "result"], [{ method: "bmi" as const, weight: 500 }, "result"],
  ] as const)("rejects invalid or nonphysical input %j", (override, field) => {
    const { result, errors } = calculateBodyFat({ ...example, ...override });
    expect(result).toBeNull();
    expect(errors[field]).toBeTruthy();
  });
});
