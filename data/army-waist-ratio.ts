import { armyCompositionPolicy } from "./army-composition-policy";

export type MeasurementUnit = "inches" | "feet-inches" | "centimeters";
export type Distance = { numerator: bigint; denominator: bigint };
type Draft = { height: string; waist: string; feet: string; inches: string };
export const heightBoundsCm = { min: 60, max: 300 };
export const waistBoundsCm = { min: 20, max: 400 };
const { precision } = armyCompositionPolicy;
const scale = BigInt(10) ** BigInt(precision);
const cmPerInch = { numerator: BigInt(254), denominator: BigInt(100) };

function decimal(raw: string): Distance | null {
  const value = raw.trim();
  if (value.length > 64 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return { numerator: BigInt((whole || "0") + fraction), denominator: BigInt(10) ** BigInt(fraction.length) };
}

function asCentimeters(distance: Distance, units: MeasurementUnit): Distance {
  if (units === "centimeters") return distance;
  return { numerator: distance.numerator * cmPerInch.numerator, denominator: distance.denominator * cmPerInch.denominator };
}

export function parseHeight(fields: Draft, units: MeasurementUnit): Distance | null {
  if (units === "inches" || units === "centimeters") {
    const value = decimal(fields.height);
    return value ? asCentimeters(value, units) : null;
  }
  if (units !== "feet-inches" || !/^\d{1,2}$/.test(fields.feet)) return null;
  const inches = decimal(fields.inches);
  if (!inches || inches.numerator >= BigInt(12) * inches.denominator) return null;
  return asCentimeters({ numerator: BigInt(fields.feet) * BigInt(12) * inches.denominator + inches.numerator, denominator: inches.denominator }, units);
}

export function parseWaist(value: string, units: MeasurementUnit): Distance | null {
  if (units !== "inches" && units !== "feet-inches" && units !== "centimeters") return null;
  const parsed = decimal(value);
  return parsed ? asCentimeters(parsed, units) : null;
}

function within(distance: Distance, bounds: { min: number; max: number }) {
  return distance.numerator >= BigInt(bounds.min) * distance.denominator
    && distance.numerator <= BigInt(bounds.max) * distance.denominator;
}

function fixed(units: bigint, digits: number) {
  const factor = BigInt(10) ** BigInt(digits);
  return `${units / factor}.${String(units % factor).padStart(digits, "0")}`;
}

export const armyThresholdLabel = armyCompositionPolicy.threshold;
const threshold = decimal(armyThresholdLabel)!;

export function calculateArmyRatio(height: Distance | null, waist: Distance | null) {
  const heightError = !height || !within(height, heightBoundsCm);
  const waistError = !waist || !within(waist, waistBoundsCm);
  if (heightError || waistError || !height || !waist) return { result: null, heightError, waistError };
  const numerator = waist.numerator * height.denominator;
  const denominator = waist.denominator * height.numerator;
  const recorded = numerator * scale / denominator;
  const difference = recorded * threshold.denominator - threshold.numerator * scale;
  return { heightError, waistError, result: {
    recorded: fixed(recorded, precision),
    approximate: fixed(numerator * BigInt(1_000_000_000) / denominator, 9),
    satisfiesNumericalThreshold: difference < 0,
    comparison: difference === BigInt(0) ? "At" : difference < 0 ? "Below" : "Above",
  } };
}

export function displayDistance(distance: Distance | null, units: MeasurementUnit, splitHeight = false) {
  if (!distance) return { height: "", feet: "", inches: "" };
  const { numerator, denominator } = units === "centimeters" ? distance : {
    numerator: distance.numerator * cmPerInch.denominator, denominator: distance.denominator * cmPerInch.numerator,
  };
  const factor = BigInt(100_000_000);
  // Round the displayed conversion only. The ratio always uses the original fraction.
  const shown = (numerator * factor * BigInt(2) + denominator) / (denominator * BigInt(2));
  const label = (value: bigint) => fixed(value, 8).replace(/\.?0+$/, "");
  if (units === "feet-inches" && splitHeight) {
    return { height: "", feet: String(shown / (BigInt(12) * factor)), inches: label(shown % (BigInt(12) * factor)) };
  }
  return { height: label(shown), feet: "", inches: "" };
}

export const exampleDraft = { height: "70", waist: "36", feet: "", inches: "" };
