export type ResearchEquation = "male" | "female";
export type RestingMethod = "mifflin" | "harris";
export type RestingEnergyInput = { weightKg: number; heightCm: number; age: number; equation: ResearchEquation };
type InputErrors = Partial<Record<"weightKg" | "heightCm" | "age" | "result", string>>;

export const restingMethods = {
  mifflin: { name: "Mifflin-St Jeor", source: "https://pubmed.ncbi.nlm.nih.gov/2305711/" },
  harris: { name: "Revised Harris-Benedict", source: "https://pubmed.ncbi.nlm.nih.gov/6741850/" },
} as const;

const coefficients = {
  mifflin: {
    male: { intercept: 5, weight: 10, height: 6.25, age: 5 },
    female: { intercept: -161, weight: 10, height: 6.25, age: 5 },
  },
  harris: {
    male: { intercept: 88.362, weight: 13.397, height: 4.799, age: 5.677 },
    female: { intercept: 447.593, weight: 9.247, height: 3.098, age: 4.330 },
  },
} satisfies Record<RestingMethod, Record<ResearchEquation, { intercept: number; weight: number; height: number; age: number }>>;

export const restingEnergyAge = { min: 19, max: 78 };
export const restingEnergyLimits = { weightKg: { min: 20, max: 500 }, heightCm: { min: 100, max: 250 } };
export const poundsToKg = (pounds: number) => pounds * 0.45359237;
export const kgToPounds = (kg: number) => kg / 0.45359237;
export const inchesToCm = (inches: number) => inches * 2.54;
export const cmToInches = (cm: number) => cm / 2.54;
export const feetAndInchesToCm = (feet: number, inches: number) => inchesToCm(feet * 12 + inches);
export const kcalToKilojoules = (kcal: number) => kcal * 4.184;

export function restingEnergyBreakdown(method: RestingMethod, input: RestingEnergyInput) {
  const terms = coefficients[method][input.equation];
  return { ...terms, total: terms.weight * input.weightKg + terms.height * input.heightCm - terms.age * input.age + terms.intercept };
}

export function mifflinStJeor(input: RestingEnergyInput) {
  return restingEnergyBreakdown("mifflin", input).total;
}

export function revisedHarrisBenedict(input: RestingEnergyInput) {
  return restingEnergyBreakdown("harris", input).total;
}

export function validateRestingEnergy(input: RestingEnergyInput): InputErrors {
  const errors: InputErrors = {};
  if (!Number.isInteger(input.age) || input.age < restingEnergyAge.min || input.age > restingEnergyAge.max) {
    errors.age = `Enter a whole age from ${restingEnergyAge.min} to ${restingEnergyAge.max}.`;
  }
  for (const field of ["weightKg", "heightCm"] as const) {
    const value = input[field];
    const { min, max } = restingEnergyLimits[field];
    if (!Number.isFinite(value) || value <= 0) errors[field] = "Enter a positive, finite measurement.";
    else if (value < min || value > max) errors[field] = "Check your measurement and units. This value falls outside the calculator’s technical limits.";
  }
  return errors;
}

export function calculateRestingEnergy(input: RestingEnergyInput) {
  const errors = validateRestingEnergy(input);
  if (Object.keys(errors).length) return { estimates: null, errors };
  const mifflin = mifflinStJeor(input);
  const harris = revisedHarrisBenedict(input);
  if ([mifflin, harris].some(value => !Number.isFinite(value) || value <= 0)) {
    return { estimates: null, errors: { result: "The formulas could not produce positive estimates for these measurements." } };
  }
  return { estimates: { mifflin, harris, difference: Math.abs(mifflin - harris) }, errors };
}

export const restingEnergyNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
