#!/usr/bin/env python3
"""Import an official USDA FoodData Central CSV release into the calculator's SQLite index."""

import argparse
import csv
import io
import math
from pathlib import Path
import re
import sqlite3
from zipfile import ZipFile

NUTRIENTS = {
    1003: "G", 1004: "G", 1005: "G", 1008: "KCAL", 1079: "G", 1087: "MG",
    1089: "MG", 1092: "MG", 1093: "MG", 1235: "G", 1258: "G", 2000: "G",
    2047: "KCAL", 2048: "KCAL",
}
TYPES = {"foundation_food", "sr_legacy_food", "survey_fndds_food", "branded_food"}


def number(value):
    try:
        result = float(value)
        return result if math.isfinite(result) and result >= 0 else None
    except (TypeError, ValueError):
        return None


class Dataset:
    def __init__(self, path):
        self.path = path
        self.archive = None if path.is_dir() else ZipFile(path)
        self.files = {Path(name).name: name for name in self.archive.namelist()} if self.archive else {}

    def rows(self, name, required=False):
        filename = name + ".csv"
        if self.archive and filename in self.files:
            stream = io.TextIOWrapper(self.archive.open(self.files[filename]), encoding="utf-8-sig", newline="")
        elif not self.archive and (self.path / filename).is_file():
            stream = (self.path / filename).open(encoding="utf-8-sig", newline="")
        elif required:
            raise ValueError(f"Missing {filename} in {self.path}")
        else:
            return
        with stream:
            yield from csv.DictReader(stream)

    def close(self):
        if self.archive:
            self.archive.close()


def preparation(description):
    raw = bool(re.search(r"\braw\b", description, re.I))
    cooked = bool(re.search(r"\b(cooked|boiled|roasted|baked|broiled|grilled|fried|steamed)\b", description, re.I))
    return "raw" if raw and not cooked else "cooked" if cooked and not raw else None


def load(db, dataset, release, source_archive):
    categories = {row["id"]: row["description"] for row in dataset.rows("food_category")}
    units = {row["id"]: row["name"] for row in dataset.rows("measure_unit")}
    branded = {
        row["fdc_id"]: (row.get("brand_name") or row.get("brand_owner"), row.get("branded_food_category"))
        for row in dataset.rows("branded_food")
    }

    foods = []
    ids = set()
    for row in dataset.rows("food", required=True):
        data_type = row["data_type"]
        description = row["description"].strip()
        if data_type not in TYPES or not description:
            continue
        ident = int(row["fdc_id"])
        brand, brand_category = branded.get(str(ident), (None, None))
        category = brand_category or categories.get(row.get("food_category_id"))
        foods.append((ident, description, data_type, brand, category, preparation(description), release, source_archive))
        ids.add(ident)
    if not foods:
        raise ValueError("No supported food records found")

    # Foreign-key cascades replace stale nutrient and portion data for reimported records.
    db.executemany("INSERT OR REPLACE INTO fdc_food VALUES (?, ?, ?, ?, ?, ?, ?, ?)", foods)
    db.executemany("DELETE FROM fdc_search WHERE rowid = ?", ((food[0],) for food in foods))
    db.executemany("INSERT INTO fdc_search(rowid, description, brand, category) VALUES (?, ?, ?, ?)",
                   ((ident, description, brand, category) for ident, description, _, brand, category, *_ in foods))

    nutrient_units = {}
    for row in dataset.rows("nutrient", required=True):
        ident = int(row["id"])
        unit = row["unit_name"].upper()
        if NUTRIENTS.get(ident) == unit:
            nutrient_units[ident] = unit
    if not nutrient_units:
        raise ValueError("The archive contains no documented nutrient identifiers and matching units")

    def nutrients():
        for row in dataset.rows("food_nutrient", required=True):
            food, nutrient = int(row["fdc_id"]), int(row["nutrient_id"])
            if food not in ids or nutrient not in nutrient_units:
                continue
            amount, loq = number(row.get("amount")), number(row.get("loq"))
            if amount is None and not loq:
                continue
            yield food, nutrient, amount, nutrient_units[nutrient], loq

    # Leave a reported value intact; select the best-supported energy field at read time.
    db.executemany("INSERT OR IGNORE INTO fdc_nutrient VALUES (?, ?, ?, ?, ?)", nutrients())

    def portions():
        for row in dataset.rows("food_portion"):
            food = int(row["fdc_id"])
            grams, amount = number(row.get("gram_weight")), number(row.get("amount"))
            unit = units.get(row.get("measure_unit_id"), "")
            if unit.lower() in {"undetermined", "unknown"}:
                unit = ""
            label = row.get("portion_description") or ", ".join(part for part in (unit, row.get("modifier")) if part)
            if food in ids and grams and amount and label:
                yield int(row["id"]), food, amount, label, grams

    db.executemany("INSERT OR REPLACE INTO fdc_portion VALUES (?, ?, ?, ?, ?)", portions())
    return len(foods)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="Official USDA CSV ZIP or extracted CSV directory")
    parser.add_argument("--release", required=True, help="Release label exactly as published by USDA")
    parser.add_argument("--source", required=True, help="Official USDA release URL")
    parser.add_argument("--database", type=Path, default=Path("data/usda-foods.sqlite"))
    options = parser.parse_args()
    if not options.source.startswith(("https://fdc.nal.usda.gov/", "https://www.ars.usda.gov/")):
        parser.error("--source must identify an official USDA release")
    dataset = Dataset(options.archive)
    options.database.parent.mkdir(parents=True, exist_ok=True)
    try:
        with sqlite3.connect(options.database) as db:
            db.executescript(Path(__file__).with_name("food-data-schema.sql").read_text())
            count = load(db, dataset, options.release, options.source)
        print(f"Indexed {count:,} food records from {options.release}")
    finally:
        dataset.close()


if __name__ == "__main__":
    main()
