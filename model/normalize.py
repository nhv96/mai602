"""Turn the multilingual labels in the raw data (German, Dutch, French, Spanish, Italian)
into a small set of standard values. A simple keyword version; Nils's JSON-based model
matching replaces the make/model part later."""
import re
import unicodedata

import pandas as pd

MAKE_ALIASES = {"vw": "volkswagen", "mercedes": "mercedes-benz", "mercedes benz": "mercedes-benz",
                "citroën": "citroen", "škoda": "skoda", "land": "land rover", "alfa": "alfa romeo"}


def _plain(s: str) -> str:
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().lower()


def norm_make(s) -> str:
    s = _plain(s)
    return MAKE_ALIASES.get(s, s) or "unknown"


def norm_model(s) -> str:
    s = _plain(s).replace("!", "")
    return s or "unknown"


def norm_fuel(s) -> str:
    s = _plain(s)
    if s in ("", "none", "2"):
        return "unknown"
    if "plug-in" in s or "plug in" in s:
        return "plug-in hybrid"
    elec = any(k in s for k in ("elektr", "electr", "strom")) or s == "e"
    burn = any(k in s for k in ("benzin", "gasolina", "diesel", "diesel", "essence", "super", "normal"))
    if "hybrid" in s or (elec and burn):
        return "hybrid"
    if elec:
        return "electric"
    if "diesel" in s or s == "d":
        return "diesel"
    if any(k in s for k in ("benzin", "gasolina", "essence", "super", "normal", "petrol")) or s == "b":
        return "petrol"
    if any(k in s for k in ("lpg", "glp", "autogas", "cng", "erdgas", "aardgas", "gas")):
        return "gas"
    return "other"


def norm_transmission(s) -> str:
    s = _plain(s)
    if any(k in s for k in ("halb", "semi")):
        return "semi-automatic"
    if "autom" in s:
        return "automatic"
    if any(k in s for k in ("schalt", "hand", "manu")):
        return "manual"
    return "unknown"


def norm_body(s) -> str:
    s = _plain(s)
    rules = [("unknown", ("",)),
             ("estate", ("estate", "kombi", "station", "break", "familiare")),
             ("suv", ("suv", "offroad", "gelande", "terrein", "fuoristrada", "4x4")),
             ("convertible", ("cabrio", "roadster")),
             ("coupe/sports", ("coup", "sport")),
             ("sedan", ("limousine", "sedan", "berlin")),
             ("small car", ("small", "klein", "city", "citadine", "stadswagen", "pequeno", "hatchback",
                            "kompakt", "utilitaria")),
             ("van/mpv", ("van", "mpv", "monovol", "monospace", "bus", "transporter", "kasten",
                          "furgon", "bedrijf", "utilitaire", "pritschen", "camper"))]
    if s == "":
        return "unknown"
    for label, keys in rules[1:]:
        if any(k in s for k in keys):
            return label
    return "other"


def normalize(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    mg = df["model_group"].fillna("").astype(str).str.strip()
    df["model_group"] = mg.where(mg != "", df["model"].fillna(""))
    # map unique values only (fast on 2M rows)
    for col, fn in [("make", norm_make), ("model_group", norm_model), ("fuel", norm_fuel),
                    ("transmission", norm_transmission), ("body_type", norm_body)]:
        uniq = df[col].fillna("").astype(str).unique()
        df[col] = df[col].fillna("").astype(str).map({u: fn(u) for u in uniq})
    return df
