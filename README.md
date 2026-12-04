# Flavia Wellness

Flavia Wellness is a Next.js site with fitness calculators, workout plans, nutrition guides, and fitness buying guides.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The calculators run in the browser and require no API keys or external services.

## Checks

```sh
npm test
npm run build
npm run typecheck
```

Run `npm start` after building to serve the production site.

## Local USDA FoodData Central index

The Food Calorie Calculator draft works with package labels while its USDA index is absent. To enable food search, import official FoodData Central CSV archives with Python 3 and SQLite FTS5. The app uses the built-in SQLite module in Node.js 24.

```sh
python3 scripts/import-food-data.py /path/to/official-food-data.zip \
  --release "USDA release label" \
  --source https://fdc.nal.usda.gov/download-datasets/
npm run dev
```

Repeat the import for each compatible archive. The importer writes to `data/usda-foods.sqlite` by default and accepts `--database` for another path. Set `FDC_DATABASE_PATH` on the server if you use a different location. Restart the app after replacing the index. The database file stays out of Git. The tests use synthetic CSV fixtures.
