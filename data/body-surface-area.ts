export type BsaMethod = "mosteller" | "duBois" | "haycock" | "gehanGeorge";

export const bsaMethods = {
  mosteller: { name: "Mosteller", source: "https://pubmed.ncbi.nlm.nih.gov/3657876/" },
  duBois: { name: "Du Bois and Du Bois", source: "https://pubmed.ncbi.nlm.nih.gov/2520314/" },
  haycock: { name: "Haycock", source: "https://pubmed.ncbi.nlm.nih.gov/650346/" },
  gehanGeorge: { name: "Gehan and George", source: "https://pubmed.ncbi.nlm.nih.gov/5527019/" },
} satisfies Record<BsaMethod, { name: string; source: string }>;

const powerFormulas = {
  duBois: { coefficient: 0.007184, heightExponent: 0.725, weightExponent: 0.425 },
  haycock: { coefficient: 0.024265, heightExponent: 0.3964, weightExponent: 0.5378 },
  gehanGeorge: { coefficient: 0.0235, heightExponent: 0.42246, weightExponent: 0.51456 },
};

export function mosteller(heightCm: number, weightKg: number) {
  return Math.sqrt(heightCm * weightKg / 3600);
}

function powerBsa(method: keyof typeof powerFormulas, heightCm: number, weightKg: number) {
  const { coefficient, heightExponent, weightExponent } = powerFormulas[method];
  return coefficient * heightCm ** heightExponent * weightKg ** weightExponent;
}

export function duBois(heightCm: number, weightKg: number) {
  return powerBsa("duBois", heightCm, weightKg);
}

export function haycock(heightCm: number, weightKg: number) {
  return powerBsa("haycock", heightCm, weightKg);
}

export function gehanGeorge(heightCm: number, weightKg: number) {
  return powerBsa("gehanGeorge", heightCm, weightKg);
}

export function estimateBsa(heightCm: number, weightKg: number) {
  return {
    mosteller: mosteller(heightCm, weightKg),
    duBois: duBois(heightCm, weightKg),
    haycock: haycock(heightCm, weightKg),
    gehanGeorge: gehanGeorge(heightCm, weightKg),
  };
}

export const bsaToSquareCm = (squareMeters: number) => squareMeters * 10_000;
export const bsaToSquareFeet = (squareMeters: number) => squareMeters / 0.09290304;
export const bsaPrimary = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
export const bsaComparison = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format;
export const bsaExamples = [[150, 50], [155, 55], [160, 60], [165, 65], [170, 70], [175, 75], [180, 80], [185, 85], [190, 90], [195, 100]];

export function calculateBsa(heightCm: number, weightKg: number) {
  const heightError = heightCm < 60 || heightCm > 300 || !Number.isFinite(heightCm);
  const weightError = weightKg < 10 || weightKg > 800 || !Number.isFinite(weightKg);
  if (heightError || weightError) return { heightError, weightError, estimates: null, spread: null };
  const estimates = estimateBsa(heightCm, weightKg);
  const values = Object.values(estimates);
  if (values.some((value) => !Number.isFinite(value) || value <= 0)) return { heightError, weightError, estimates: null, spread: null };
  return { heightError, weightError, estimates, spread: Math.max(...values) - Math.min(...values) };
}

export function bsaSubstitution(method: BsaMethod, height: string, weight: string) {
  if (method === "mosteller") return `√[(${height} × ${weight}) ÷ 3,600]`;
  const { coefficient, heightExponent, weightExponent } = powerFormulas[method];
  return `${coefficient} × (${height}^${heightExponent}) × (${weight}^${weightExponent})`;
}
