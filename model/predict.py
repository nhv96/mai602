"""Price estimates for the app. This is the interface the web API (api.py) calls.

    from predict import PriceEstimator
    est = PriceEstimator()
    car = {"make": "volkswagen", "model_group": "golf", "reg_year": 2019,
           "mileage_km": 85000, "fuel": "diesel", "transmission": "automatic",
           "power_hp": 150, "seller_country": "DE"}
    est.estimate(car)                    # price range + explanation
    est.check_ad(car, asking_price=17500)  # below / fair / above market
    est.compare_countries(car)           # estimate per country, cheapest first
    est.similar_listings(car)            # real ads like this one

All prices are in EUR. Missing fields are fine:
the model uses "unknown" / NaN for them, and confidence drops.
"""
import json
from datetime import date

import lightgbm as lgb
import numpy as np
import pandas as pd

import config as C
from train import to_features
from normalize import norm_body, norm_fuel, norm_make, norm_model, norm_transmission

NORMALIZERS = {"make": norm_make, "model_group": norm_model, "fuel": norm_fuel,
               "transmission": norm_transmission, "body_type": norm_body}


def clean_input(car: dict) -> dict:
    """Accept app input like 'Volkswagen' / 'Benzin' / 'Automatik' and map it to model values."""
    car = dict(car)
    for k, fn in NORMALIZERS.items():
        if car.get(k) not in (None, ""):
            car[k] = fn(car[k])
    if car.get("seller_country"):
        car["seller_country"] = str(car["seller_country"]).upper()
    return car


def confidence_level(width: float, n_listings: int, n_missing: int) -> str:
    """width = (high - low) / mid. Shared by the app and evaluate.py."""
    if n_listings < 50 or width > 0.6:
        return "low"
    if width > 0.35 or n_missing > 0:
        return "medium"
    return "high"


class PriceEstimator:
    def __init__(self, load_listings: bool = True):
        meta = json.loads((C.MODEL_DIR / "meta.json").read_text())
        self.categories = meta["categories"]
        self.countries = meta["countries"]
        self.model_counts = meta["model_counts"]
        self.metrics = meta["metrics"]
        self.models = {n: lgb.Booster(model_file=str(C.MODEL_DIR / f"price_{n}.txt"))
                       for n in C.QUANTILES}
        self.listings = pd.read_parquet(C.CLEAN_FILE) if load_listings and C.CLEAN_FILE.exists() else None

    # ---------- helpers ----------
    def _row(self, car: dict) -> pd.DataFrame:
        car = clean_input(car)
        if "age_years" not in car and car.get("reg_year") is not None:
            car["age_years"] = C.REFERENCE_YEAR - int(car["reg_year"])
        if car.get("model_group") not in self.categories["model_group"]:
            car["model_group"] = "other"
        row = {f: car.get(f, np.nan if f in C.NUM_FEATURES else "unknown") for f in C.FEATURES}
        return to_features(pd.DataFrame([row]), self.categories)

    def _confidence(self, low, mid, high, car) -> tuple[str, str]:
        width = (high - low) / mid
        n = self.model_counts.get(car.get("model_group", ""), 0)
        missing = [C.FEATURE_LABELS[f] for f in ("mileage_km", "power_hp", "fuel", "transmission")
                   if car.get(f) in (None, "", "unknown")]
        level = confidence_level(width, n, len(missing))
        reason = f"based on {n:,} similar-model listings; range is ±{width * 50:.0f}%"
        if missing:
            reason += "; missing: " + ", ".join(missing)
        return level, reason

    def _explain(self, X: pd.DataFrame, top: int = 4) -> list[dict]:
        """Per-feature effect on the middle estimate, in percent (LightGBM SHAP values)."""
        contrib = self.models["mid"].predict(X, pred_contrib=True)[0]   # log-space; last = baseline
        effects = []
        for f, c in zip(C.FEATURES, contrib[:-1]):
            if abs(c) < 0.01:
                continue
            val = X.iloc[0][f]
            effects.append({"feature": C.FEATURE_LABELS[f], "value": None if pd.isna(val) else str(val),
                            "effect_percent": round((np.exp(c) - 1) * 100, 1)})
        effects.sort(key=lambda e: abs(e["effect_percent"]), reverse=True)
        return effects[:top]

    # ---------- public API ----------
    def estimate(self, car: dict, explain: bool = True) -> dict:
        car = clean_input(car)
        X = self._row(car)
        low, mid, high = (float(np.exp(self.models[n].predict(X)[0])) for n in ("low", "mid", "high"))
        low, high = min(low, mid), max(high, mid)          # quantile models can cross
        level, reason = self._confidence(low, mid, high, car)
        out = {"low": round(low, -1), "mid": round(mid, -1), "high": round(high, -1),
               "currency": "EUR", "confidence": level, "confidence_reason": reason}
        if explain:
            # Effects are relative to an average listing in the data, e.g.
            # Mileage 85000: -12 % means "this mileage lowers the price by about 12 %"
            out["explanation"] = self._explain(X)
            out["explanation_baseline"] = "compared with an average car in the data"
        return out

    def check_ad(self, car: dict, asking_price: float) -> dict:
        est = self.estimate(car)
        if asking_price < est["low"]:
            verdict = "below market"
        elif asking_price > est["high"]:
            verdict = "above market"
        else:
            verdict = "fair"
        diff = (asking_price - est["mid"]) / est["mid"] * 100
        return {**est, "asking_price": asking_price, "verdict": verdict,
                "difference_percent": round(diff, 1)}

    def compare_countries(self, car: dict) -> list[dict]:
        """The price estimate for the same car in each country, cheapest first.
        Costs of bringing the car to Sweden are not calculated here: the web app does that."""
        rows = [{"country": c, **self.estimate({**car, "seller_country": c}, explain=False)}
                for c in self.countries]
        return sorted(rows, key=lambda r: r["mid"])

    def similar_listings(self, car: dict, k: int = 5) -> list[dict]:
        if self.listings is None:
            return []
        car = clean_input(car)
        df = self.listings
        same = df[(df["make"] == car.get("make")) & (df["model_group"] == car.get("model_group"))]
        if car.get("seller_country"):
            in_country = same[same["seller_country"] == car["seller_country"]]
            same = in_country if len(in_country) >= k else same
        if same.empty:
            return []
        age = C.REFERENCE_YEAR - int(car.get("reg_year", C.REFERENCE_YEAR - 5))
        km = car.get("mileage_km") or same["mileage_km"].median()
        dist = (same["age_years"] - age).abs() / 2 + (same["mileage_km"] - km).abs() / 30_000
        cols = ["make", "model_group", "version", "reg_year" if "reg_year" in same else "age_years",
                "mileage_km", "fuel", "seller_country", "price_eur"]
        return same.loc[dist.nsmallest(k).index, [c for c in cols if c in same]].to_dict("records")


if __name__ == "__main__":
    est = PriceEstimator()
    car = {"make": "volkswagen", "model_group": "golf", "reg_year": 2019, "mileage_km": 85000,
           "fuel": "diesel", "transmission": "automatic", "power_hp": 150,
           "seller_country": "DE", "accident_free": 1}
    print(json.dumps(est.estimate(car), indent=1))
    ad = est.check_ad(car, 17500)
    print("Ad at 17,500 EUR:", ad["verdict"], f"({ad['difference_percent']:+}% vs. estimate)")
    print(est.similar_listings(car, 3))
    for r in est.compare_countries(car)[:3]:
        print(r["country"], r["mid"], "EUR")
