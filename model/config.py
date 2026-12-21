"""Shared settings for the price model (MAI602 used-car import app)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"            # put the raw .parquet file(s) here, or Nils's cleaned file
CLEAN_FILE = DATA_DIR / "listings.parquet"   # slim copy for similar ads (not in git)
MODEL_DIR = ROOT / "models"

# Columns from the KTHESAT european-used-car-market-2m-listings dataset
# (drive_type, doors and seats are >90 % empty in the data, so they are not used)
CAT_FEATURES = ["make", "model_group", "fuel", "transmission", "body_type", "seller_country"]
NUM_FEATURES = ["age_years", "mileage_km", "power_hp", "accident_free"]
FEATURES = CAT_FEATURES + NUM_FEATURES
TARGET = "price_eur"

# Quantiles give the price range: low / middle / high estimate
QUANTILES = {"low": 0.10, "mid": 0.50, "high": 0.90}

# Basic cleaning limits (adjust after looking at the real data)
PRICE_RANGE = (500, 300_000)        # EUR
MILEAGE_RANGE = (0, 600_000)        # km
YEAR_RANGE = (2016, 2026)          # the dataset only has 2016–2026 cars
REFERENCE_YEAR = 2026               # used to compute car age

# Only countries with enough listings (the rest have a few hundred ads or fewer)
MIN_COUNTRY_ROWS = 20_000

# Friendly names for explanations shown in the app
FEATURE_LABELS = {
    "make": "Brand", "model_group": "Model", "fuel": "Fuel", "transmission": "Gearbox",
    "body_type": "Body type", "drive_type": "Drive", "seller_country": "Country",
    "age_years": "Age", "mileage_km": "Mileage", "power_hp": "Engine power",
    "accident_free": "Accident history", "seats": "Seats", "doors": "Doors",
}
