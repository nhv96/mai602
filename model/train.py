"""Train the price model: three LightGBM quantile models (low / mid / high).

The target is log(price), so errors and explanations are in percent, which is
fairer across cheap and expensive cars.

Usage:
    python train.py
Outputs:
    models/price_low.txt, price_mid.txt, price_high.txt   LightGBM models
    models/meta.json                                      categories, metrics
"""
import json
import os

import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

import config as C


def to_features(df: pd.DataFrame, categories: dict) -> pd.DataFrame:
    X = df[C.FEATURES].copy()
    for col in C.CAT_FEATURES:
        X[col] = pd.Categorical(X[col].astype(str), categories=categories[col])
    for col in C.NUM_FEATURES:
        X[col] = pd.to_numeric(X[col], errors="coerce")
    return X


def lgb_params() -> dict:
    return dict(n_estimators=int(os.environ.get("N_TREES", 800)), learning_rate=0.05, num_leaves=127,
                min_child_samples=30, subsample=0.8, subsample_freq=1,
                colsample_bytree=0.8, verbose=-1)


def fit_models(X, y_log) -> dict:
    """Train one LightGBM quantile model per entry in config.QUANTILES."""
    models = {}
    for name, q in C.QUANTILES.items():
        print(f"  training {name} (quantile {q}) ...")
        m = lgb.LGBMRegressor(objective="quantile", alpha=q, **lgb_params())
        m.fit(X, y_log)
        models[name] = m
    return models


def main():
    df = pd.read_parquet(C.CLEAN_FILE)
    sample = int(os.environ.get("TRAIN_SAMPLE", 0))     # e.g. TRAIN_SAMPLE=400000 for a faster run
    if sample and sample < len(df):
        df = df.sample(sample, random_state=42)
    categories = {c: sorted(df[c].astype(str).unique().tolist()) for c in C.CAT_FEATURES}

    train_df, test_df = train_test_split(df, test_size=0.2, random_state=42)
    X_tr, X_te = to_features(train_df, categories), to_features(test_df, categories)
    y_tr = np.log(train_df[C.TARGET].values)

    C.MODEL_DIR.mkdir(exist_ok=True)
    models = fit_models(X_tr, y_tr)
    preds = {}
    for name, m in models.items():
        m.booster_.save_model(str(C.MODEL_DIR / f"price_{name}.txt"))
        preds[name] = np.exp(m.predict(X_te))

    # --- Evaluation on the held-out 20 % ---
    y = test_df[C.TARGET].values
    err = np.abs(preds["mid"] - y)
    inside = (y >= preds["low"]) & (y <= preds["high"])
    metrics = {
        "rows_train": int(len(train_df)), "rows_test": int(len(test_df)),
        "MAE_eur": float(err.mean()),
        "median_abs_error_eur": float(np.median(err)),
        "MAPE_percent": float((err / y).mean() * 100),
        "range_coverage_percent": float(inside.mean() * 100),   # target ≈ 80 %
        "median_range_width_percent": float(np.median((preds["high"] - preds["low"]) / preds["mid"]) * 100),
    }
    per_country = (pd.DataFrame({"country": test_df["seller_country"].values,
                                 "ape": err / y * 100})
                   .groupby("country")["ape"].agg(["mean", "count"]).round(1))
    metrics["MAPE_by_country"] = per_country["mean"].to_dict()

    meta = {"categories": categories, "metrics": metrics,
            "countries": sorted(df["seller_country"].unique().tolist()),
            "model_counts": pd.read_parquet(C.CLEAN_FILE, columns=["model_group"])["model_group"].value_counts().to_dict(),
            "trained_on_rows": int(len(df))}
    (C.MODEL_DIR / "meta.json").write_text(json.dumps(meta, indent=1))

    print(json.dumps({k: v for k, v in metrics.items() if k != "MAPE_by_country"}, indent=1))
    print("MAPE by country (%):")
    print(per_country.to_string())


if __name__ == "__main__":
    main()
