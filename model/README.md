# Price model service

The trained price model behind the app, as a small web API (FastAPI). Handover from Suraj, 19 Dec 2026:
trained on 1.63 million listings (cars 2016–2026, 8 countries, asking prices). Prices are in EUR.
The app's contract is `docs/model-api.yaml`.

## Not in git

`models/` and `data/` are in `.gitignore` (about 80 MB). Put your own copy there:

| File | What it is |
|---|---|
| `models/price_low.txt`, `price_mid.txt`, `price_high.txt` | the three LightGBM models |
| `models/meta.json` | known makes, models, countries, accuracy |
| `data/listings.parquet` | slim copy of the listings, only for `/similar` (the service works without it) |

## Run

From the repository root: `make model` (Docker, http://localhost:8000, docs at `/docs`).
Without Docker: `pip install -r requirements.txt && uvicorn api:app --port 8000` inside this folder.

## Endpoints

| Method | Path | Body |
|---|---|---|
| GET | `/health` | – (also returns the model's accuracy) |
| GET | `/options` | – (makes, models, fuels, gearboxes, countries the model knows) |
| POST | `/estimate` | a `car` object |
| POST | `/check-ad` | `{"car": {...}, "asking_price": 19000}` (not used by the app) |
| POST | `/compare` | `{"car": {...}}`: price in every country, cheapest first |
| POST | `/similar` | `{"car": {...}, "k": 5}` |
| POST | `/extract-ad` | `{"text": "<pasted ad>"}`: car fields from ad text |

`car`: only `make` and `model_group` are required; every missing field lowers the confidence.
Input is cleaned ("Volkswagen", "Benzin", "Automatik" also work). Countries: DE, NL, BE, FR, AT, CH, IT, ES.

`/extract-ad` uses Ollama if it runs on the same machine (`ollama pull llama3.2:3b`), otherwise simple text rules
(`"method": "regex"`). Example ads for testing are in `examples/`.

## Accuracy

Average error (MAPE) 10.0 % (simple baseline about 18 %), mean absolute error €2,784, real price inside the
range 78.5 % of the time. Details per country, price, age and fuel: `results/evaluation.md`.

## Things to know

- Asking prices, not sale prices; no Swedish listings.
- Licence of the data: CC BY-NC-SA 4.0 (course use, not commercial).
- Costs of bringing a car to Sweden are **not** calculated here. The app does that (`src/domain`).
- CORS is open (`*`); narrow it before any public deployment.
- Questions about the model: ask Suraj.
