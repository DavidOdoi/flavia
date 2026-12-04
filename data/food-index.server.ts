import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { FoodNutrient, FoodRecord, FoodValues } from "./food-nutrition";

const nutrientKeys: Record<number, FoodNutrient> = {
  1003: "protein", 1004: "fat", 1005: "carbs", 1079: "fiber", 1087: "calcium", 1089: "iron",
  1092: "potassium", 1093: "sodium", 1235: "addedSugar", 1258: "saturated", 2000: "sugar",
};
const energyMethods: Record<number, string> = {
  1008: "USDA published energy (1008)", 2047: "USDA Atwater general factors (2047)", 2048: "USDA Atwater specific factors (2048)",
};

type FoodRow = {
  id: number; description: string; data_type: string; brand: string | null; category: string | null;
  preparation: string | null; release: string; source_archive: string;
};
type NutrientRow = { nutrient_id: number; amount: number | null; unit: string; loq: number | null };
let index: DatabaseSync | undefined;
let categories: string[] | undefined;

function openIndex() {
  if (index) return index;
  const filename = process.env.FDC_DATABASE_PATH || path.join(process.cwd(), "data", "usda-foods.sqlite");
  if (!existsSync(filename)) return undefined;
  index = new DatabaseSync(filename, { readOnly: true });
  return index;
}

function normalize(row: FoodRow, db: DatabaseSync): FoodRecord {
  const records = db.prepare("SELECT nutrient_id, amount, unit, loq FROM fdc_nutrient WHERE food_id = ?")
    .all(row.id) as NutrientRow[];
  const nutrients: FoodValues = {};
  const valueOf = (nutrient: NutrientRow) => ({
    value: nutrient.loq && (nutrient.amount === null || nutrient.amount < nutrient.loq) ? null : nutrient.amount,
    below: nutrient.loq && (nutrient.amount === null || nutrient.amount < nutrient.loq) ? nutrient.loq : undefined,
    nutrientId: nutrient.nutrient_id,
  });
  for (const nutrient of records) {
    const key = nutrientKeys[nutrient.nutrient_id];
    if (key) nutrients[key] = valueOf(nutrient);
  }
  const priorities = row.data_type === "foundation_food" ? [2048, 2047, 1008] : [1008, 2048, 2047];
  const energy = priorities.map((id) => records.find((record) => record.nutrient_id === id && record.unit === "KCAL" && record.amount !== null))
    .find(Boolean);
  if (energy) nutrients.calories = valueOf(energy);
  return {
    id: row.id, name: row.description, brand: row.brand, dataType: row.data_type,
    category: row.category, preparation: row.preparation, release: row.release,
    source: `https://fdc.nal.usda.gov/food-details/${row.id}/nutrients`, archive: row.source_archive,
    energyBasis: energy ? energyMethods[energy.nutrient_id] : undefined, nutrients,
    portions: db.prepare("SELECT id, amount, label, grams FROM fdc_portion WHERE food_id = ? ORDER BY id")
      .all(row.id) as FoodRecord["portions"],
  };
}

const pageSize = 12;

export function searchFoodIndex({ query, source, preparation, category, page }: {
  query: string; source: string; preparation: string; category: string; page: number;
}) {
  const db = openIndex();
  if (!db) return { available: false, records: [], more: false, categories: [] };
  categories ??= db.prepare("SELECT DISTINCT category FROM fdc_food WHERE category IS NOT NULL ORDER BY category").all().map(({ category }) => String(category));
  const tokens = query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((token) => token.length > 1) ?? [];
  if (!tokens.length) return { available: true, records: [], more: false, categories };
  const conditions = ["fdc_search MATCH ?"];
  const params: SQLInputValue[] = [tokens.slice(0, 8).map((token) => `"${token}"*`).join(" AND ")];
  if (source === "branded") conditions.push("f.data_type = 'branded_food'");
  if (source === "generic") conditions.push("f.data_type <> 'branded_food'");
  if (preparation === "raw" || preparation === "cooked") {
    conditions.push("f.preparation = ?");
    params.push(preparation);
  }
  if (category) {
    conditions.push("f.category = ?");
    params.push(category);
  }
  params.push(pageSize + 1, page * pageSize);
  const rows = db.prepare(`
    SELECT f.* FROM fdc_search JOIN fdc_food AS f ON f.id = fdc_search.rowid
    WHERE ${conditions.join(" AND ")}
    ORDER BY (f.data_type = 'branded_food'), bm25(fdc_search), f.id LIMIT ? OFFSET ?
  `).all(...params) as FoodRow[];
  return { available: true, records: rows.slice(0, pageSize).map((row) => normalize(row, db)), more: rows.length > pageSize, categories };
}
