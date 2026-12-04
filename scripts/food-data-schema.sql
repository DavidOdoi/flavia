PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS fdc_food (
    id INTEGER PRIMARY KEY,
    description TEXT NOT NULL,
    data_type TEXT NOT NULL,
    brand TEXT,
    category TEXT,
    preparation TEXT,
    release TEXT NOT NULL,
    source_archive TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS fdc_type ON fdc_food(data_type, preparation);
CREATE INDEX IF NOT EXISTS fdc_category ON fdc_food(category);

CREATE TABLE IF NOT EXISTS fdc_nutrient (
    food_id INTEGER NOT NULL REFERENCES fdc_food(id) ON DELETE CASCADE,
    nutrient_id INTEGER NOT NULL,
    amount REAL,
    unit TEXT NOT NULL,
    loq REAL,
    PRIMARY KEY (food_id, nutrient_id)
);

CREATE TABLE IF NOT EXISTS fdc_portion (
    id INTEGER PRIMARY KEY,
    food_id INTEGER NOT NULL REFERENCES fdc_food(id) ON DELETE CASCADE,
    amount REAL NOT NULL CHECK (amount > 0),
    label TEXT NOT NULL,
    grams REAL NOT NULL CHECK (grams > 0)
);
CREATE INDEX IF NOT EXISTS fdc_portion_food ON fdc_portion(food_id);

CREATE VIRTUAL TABLE IF NOT EXISTS fdc_search USING fts5(description, brand, category, tokenize = 'unicode61 remove_diacritics 2');
