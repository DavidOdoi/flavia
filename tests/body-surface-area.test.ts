import { describe, expect, it } from "vitest";
import { bsaArticle } from "../data/bsa-article";
import { bsaComparison, bsaPrimary, bsaToSquareCm, bsaToSquareFeet, calculateBsa, duBois, estimateBsa, gehanGeorge, haycock, mosteller } from "../data/body-surface-area";
import { cmToInches, feetAndInchesToCm, inchesToCm, kgToPounds, poundsToKg } from "../data/resting-energy";

describe("Body surface area calculator", () => {
  it.each([[150, 50, "1.44"], [160, 60, "1.63"], [170, 70, "1.82"], [175, 75, "1.91"], [180, 80, "2.00"], [190, 100, "2.30"], [200, 90, "2.24"]])(
    "matches Mosteller for %s cm and %s kg", (height, weight, expected) => {
      expect(bsaPrimary(mosteller(height, weight))).toBe(expected);
    },
  );

  it("uses the supplied coefficients and independent adult reference values", () => {
    expect(mosteller(100, 36)).toBe(1);
    expect(duBois(1, 1)).toBe(0.007184);
    expect(haycock(1, 1)).toBe(0.024265);
    expect(gehanGeorge(1, 1)).toBe(0.0235);
    expect(duBois(180, 80)).toBeCloseTo(1.9964210223, 9);
    expect(haycock(170, 70)).toBeCloseTo(1.8256771248, 9);
    expect(gehanGeorge(165, 65)).toBeCloseTo(1.7406795460, 9);
    const output = calculateBsa(180, 80);
    expect(output.spread).toBeCloseTo(0.0130616632, 9);
    expect(bsaComparison(output.estimates!.haycock)).toBe("2.007");
  });

  it("uses exact transformations and retains precision through unit changes", () => {
    expect(inchesToCm(70)).toBeCloseTo(177.8, 10);
    expect(feetAndInchesToCm(5, 10)).toBeCloseTo(177.8, 10);
    expect(poundsToKg(100)).toBeCloseTo(45.359237, 10);
    expect(poundsToKg(180)).toBeCloseTo(81.6466266, 10);
    expect(bsaToSquareCm(1)).toBe(10_000);
    expect(bsaToSquareCm(2)).toBe(20_000);
    expect(bsaToSquareFeet(1)).toBeCloseTo(10.7639104, 7);
    expect(bsaToSquareFeet(2)).toBeCloseTo(21.5278208, 7);
    let height = 180;
    let weight = 80;
    for (let i = 0; i < 20; i++) {
      height = inchesToCm(cmToInches(height));
      weight = poundsToKg(kgToPounds(weight));
    }
    expect(estimateBsa(height, weight).mosteller).toBeCloseTo(2, 10);
  });

  it.each([[0,80], [180,0], [180,-8], [NaN,80], [180,Infinity], [301,80]])(
    "rejects invalid height %s or weight %s", (height, weight) => {
      expect(calculateBsa(height, weight).estimates).toBeNull();
    },
  );

  it("matches all chart rows in the supplied article", () => {
    const chart = bsaArticle.split("## Body Surface Area Reference Chart")[1].split("\n## ")[0];
    const rows = chart.split("\n").filter((row) => /^\| \d/.test(row));
    expect(rows).toHaveLength(10);
    for (const row of rows) {
      const [height, weight, expected] = row.split("|").slice(1, -1).map((cell) => cell.trim().split(" ")[0]);
      expect(bsaPrimary(mosteller(Number(height), Number(weight)))).toBe(expected);
    }
  });
});
