export type MeasurementUnit = "metric" | "imperial";
export type Equation = "male" | "female";
export type BodyFatMethod = "rfm" | "bmi";
export type Measurement = "height" | "waist" | "weight";

export const bodyFatMethods = {
  rfm: "Relative Fat Mass (RFM)",
  bmi: "Deurenberg BMI-based estimate",
} satisfies Record<BodyFatMethod, string>;

export const bodyFatSources = {
  rfm: "https://www.nature.com/articles/s41598-018-29362-1",
  bmi: "https://pubmed.ncbi.nlm.nih.gov/2043597/",
  waist: "https://www.cdc.gov/nchs/data/nhanes/nhanes_05_06/BM.pdf",
};

export const measurementKeys: Measurement[] = ["height", "waist", "weight"];
const metricFactors = { height: 2.54, waist: 2.54, weight: 0.45359237 };
export const measurementLimits = {
  height: { min: 50, max: 300 },
  waist: { min: 20, max: 400 },
  weight: { min: 10, max: 800 },
};

export type MetricMeasurements = Record<Measurement, number | null>;
export const exampleMeasurements: MetricMeasurements = { height: 180, waist: 90, weight: 81 };

export function toMetric(value: number, field: Measurement, units: MeasurementUnit) {
  return units === "metric" ? value : value * metricFactors[field];
}

export function fromMetric(value: number, field: Measurement, units: MeasurementUnit) {
  return units === "metric" ? value : value / metricFactors[field];
}

export function measurementUnit(field: Measurement, units: MeasurementUnit) {
  return field === "weight" ? (units === "metric" ? "kg" : "lb") : (units === "metric" ? "cm" : "in");
}

type BodyFatInputs = MetricMeasurements & { age: number; equation: Equation; method: BodyFatMethod };
type BodyFatResult = {
  bodyFat: number;
  fatFree: number;
  fatMass: number | null;
  fatFreeMass: number | null;
  comparison: { rfm: number; bmi: number; difference: number } | null;
  bmiOutsideSample: boolean;
};
type Errors = Partial<Record<Measurement | "age" | "result", string>>;

export function relativeFatMass(heightCm: number, waistCm: number, equation: Equation) {
  return (equation === "male" ? 64 : 76) - 20 * heightCm / waistCm;
}

export function deurenbergBodyFat(bmi: number, age: number, equation: Equation) {
  return 1.2 * bmi + 0.23 * age - (equation === "male" ? 10.8 : 0) - 5.4;
}

function physicalEstimate(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value > 0 && value < 100;
}

export function bodyMassBreakdown(weight: number, percentage: number) {
  const fatMass = weight * (percentage / 100);
  return { fatMass, fatFreeMass: weight - fatMass };
}

export function calculateBodyFat(input: BodyFatInputs): { result: BodyFatResult | null; errors: Errors } {
  const { height, waist, weight, age, equation, method } = input;
  const errors: Errors = {};
  if (!Number.isInteger(age) || age < 20 || age > 125) errors.age = "Enter a whole age from 20 to 125.";

  for (const field of measurementKeys) {
    const value = input[field];
    const required = field === "height" || (field === "waist" && method === "rfm") || (field === "weight" && method === "bmi");
    if (value === null) {
      if (required) errors[field] = "Enter a measurement to use this method.";
      continue;
    }
    if (!Number.isFinite(value) || value <= 0) errors[field] = "Enter a positive, finite measurement.";
    else if (value < measurementLimits[field].min || value > measurementLimits[field].max) errors[field] = "Check the measurement and selected units. The value is outside the calculator’s input limits.";
  }

  if (Object.keys(errors).length || height === null) return { result: null, errors };

  const bmi = weight === null ? null : weight / (height / 100) ** 2;
  const rfmEstimate = waist === null ? null : relativeFatMass(height, waist, equation);
  const bmiEstimate = bmi === null ? null : deurenbergBodyFat(bmi, age, equation);
  const bodyFat = method === "rfm" ? rfmEstimate : bmiEstimate;

  if (!physicalEstimate(bodyFat)) return {
    result: null,
    errors: { result: "This equation did not return an estimate between 0% and 100%. Check your inputs and measurement units." },
  };

  return { errors, result: {
    bodyFat,
    fatFree: 100 - bodyFat,
    ...(weight === null ? { fatMass: null, fatFreeMass: null } : bodyMassBreakdown(weight, bodyFat)),
    comparison: physicalEstimate(rfmEstimate) && physicalEstimate(bmiEstimate)
      ? { rfm: rfmEstimate, bmi: bmiEstimate, difference: Math.abs(rfmEstimate - bmiEstimate) }
      : null,
    bmiOutsideSample: bmi !== null && (age > 83 || bmi < 13.9 || bmi > 40.9),
  } };
}

export const bodyFatNumber = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false });

export function bodyFatResultRows(result: BodyFatResult, units: MeasurementUnit): [string, string, string][] {
  const number = bodyFatNumber.format;
  const massUnit = measurementUnit("weight", units);
  const rows: [string, string, string][] = [
    ["Estimated body fat", number(result.bodyFat), "%"],
    ["Estimated fat-free percentage", number(result.fatFree), "%"],
  ];
  if (result.fatMass !== null && result.fatFreeMass !== null) rows.push(
    ["Estimated fat mass", number(fromMetric(result.fatMass, "weight", units)), massUnit],
    ["Estimated fat-free mass", number(fromMetric(result.fatFreeMass, "weight", units)), massUnit],
  );
  if (result.comparison) rows.push(
    ["Relative Fat Mass", number(result.comparison.rfm), "%"],
    ["Deurenberg BMI-based estimate", number(result.comparison.bmi), "%"],
    ["Difference between methods", number(result.comparison.difference), "percentage points"],
  );
  return rows;
}
