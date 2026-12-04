import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { searchFoodIndex } from "../data/food-index.server";

const fixture = {
  "food.csv": "fdc_id,data_type,description,food_category_id\n9990001,foundation_food,Example beans cooked,1\n9990002,branded_food,Example beans raw,1\n",
  "food_category.csv": "id,description\n1,Example foods\n",
  "nutrient.csv": "id,unit_name\n1008,KCAL\n2047,KCAL\n2048,KCAL\n1003,G\n1093,MG\n",
  "food_nutrient.csv": "fdc_id,nutrient_id,amount,loq\n9990001,1008,140,\n9990001,2047,150,\n9990001,2048,160,\n9990001,1003,20,\n9990001,1093,0,0.5\n9990002,1008,180,\n9990002,2048,190,\n",
  "measure_unit.csv": "id,name\n1,cup\n",
  "food_portion.csv": "id,fdc_id,amount,measure_unit_id,gram_weight,portion_description,modifier\n1,9990001,1,1,150,,\n",
  "branded_food.csv": "fdc_id,brand_owner,branded_food_category\n9990002,Fixture brand,Example branded foods\n",
};

describe("food index with synthetic USDA-format CSV fixtures", () => {
  let directory: string;

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), "flavia-food-index-"));
    const database = join(directory, "test.sqlite");
    for (const [name, csv] of Object.entries(fixture)) writeFileSync(join(directory, name), csv);
    execFileSync("python3", ["scripts/import-food-data.py", directory, "--release", "Synthetic fixture",
      "--source", "https://fdc.nal.usda.gov/download-datasets/", "--database", database]);
    vi.stubEnv("FDC_DATABASE_PATH", database);
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    if (directory) rmSync(directory, { recursive: true, force: true });
  });

  it("ranks generic matches before branded and respects documented energy preference", () => {
    const result = searchFoodIndex({ query: "beans", source: "all", preparation: "all", category: "", page: 0 });
    expect(result.records.map(({ id }) => id)).toEqual([9990001, 9990002]);
    expect(result.records[0].nutrients.calories).toEqual({ value: 160, nutrientId: 2048, below: undefined });
    expect(result.records[1].nutrients.calories?.value).toBe(180);
    expect(result.records[0].nutrients.sodium).toMatchObject({ value: null, below: 0.5 });
    expect(result.records[0].portions).toEqual([{ id: 1, amount: 1, grams: 150, label: "cup" }]);
  });

  it("uses preparation and category filters without substituting one food for another", () => {
    const search = { query: "beans", source: "all", preparation: "raw", category: "Example branded foods", page: 0 };
    expect(searchFoodIndex(search).records).toHaveLength(1);
    expect(searchFoodIndex({ ...search, source: "generic" }).records).toHaveLength(0);
  });
});
