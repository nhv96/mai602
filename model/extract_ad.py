"""Read a pasted car ad (any language) and turn it into the input for the price model.

The user copies the text of an ad (mobile.de, AutoScout24, Marktplaats, ...), the local
LLM (Ollama) extracts the fields, and this module checks the result before the app shows
it to the user in an editable form. Nothing is crawled; we only read what the user pastes.

    from extract_ad import extract_ad
    res = extract_ad(ad_text)
    res["car"]            # dict ready for PriceEstimator.estimate() / check_ad()
    res["asking_price"]   # EUR, or None
    res["check"]          # fields the user should look at (not found in the text, guessed, converted)
    res["missing"]        # fields that are empty; the app asks the user to fill them in
    res["method"]         # "llm" or "regex" (fallback when Ollama is not running)

Settings (environment variables, or change the defaults below):
    OLLAMA_MODEL   default "llama3.2:3b"   e.g. "qwen2.5:7b" for messy ads
    OLLAMA_URL     default "http://localhost:11434"
    OLLAMA_NUM_CTX default 4096 (context size sent with every request)
    OLLAMA_TIMEOUT default 60 (seconds to wait for the LLM before using the regex rules)
    CHF_TO_EUR     default 1.05 (PLACEHOLDER, use a current rate)

Try it:
    ollama pull llama3.2:3b
    python extract_ad.py examples/ad_de.txt
"""
import difflib
import json
import os
import re
import sys
from pathlib import Path

import requests

import config as C
from normalize import norm_body, norm_fuel, norm_make, norm_model, norm_transmission

OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3.2:3b")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434")
OLLAMA_TIMEOUT = float(os.environ.get("OLLAMA_TIMEOUT", 60))     # seconds to wait for the LLM
OLLAMA_NUM_CTX = int(os.environ.get("OLLAMA_NUM_CTX", 4096))     # context window; an ad needs ~2000 tokens
CHF_TO_EUR = float(os.environ.get("CHF_TO_EUR", 1.05))     # PLACEHOLDER
KW_TO_HP = 1.36
COUNTRIES = ["DE", "NL", "IT", "AT", "BE", "CH", "ES", "FR"]

FALLBACK_MAKES = ["volkswagen", "vw", "mercedes-benz", "bmw", "audi", "ford", "opel", "peugeot", "renault",
                  "skoda", "fiat", "toyota", "hyundai", "kia", "volvo", "seat", "cupra", "citroen",
                  "nissan", "mazda", "mini", "porsche", "dacia", "land rover", "tesla"]
COUNTRY_HINTS = [(r"\+49\b|deutschland|germany", "DE"), (r"\+31\b|nederland", "NL"),
                 (r"\+41\b|schweiz|suisse|svizzera|zürich|genève|basel|bern\b|CHF", "CH"),
                 (r"\+43\b|österreich|austria|wien", "AT"), (r"\+32\b|belgi", "BE"),
                 (r"\+39\b|italia", "IT"), (r"\+33\b|france", "FR"), (r"\+34\b|españa|spain", "ES"),
                 (r"utrecht|amsterdam|rotterdam", "NL"), (r"münchen|berlin|hamburg|köln", "DE")]

# JSON schema passed to Ollama's "format" option: the model must answer in exactly this shape
SCHEMA = {
    "type": "object",
    "properties": {
        "make": {"type": ["string", "null"]},
        "model": {"type": ["string", "null"]},
        "version": {"type": ["string", "null"]},
        "first_registration": {"type": ["string", "null"], "description": "MM/YYYY or YYYY"},
        "mileage_km": {"type": ["number", "null"]},
        "power_value": {"type": ["number", "null"]},
        "power_unit": {"type": ["string", "null"], "enum": ["kW", "hp", None]},
        "fuel": {"type": ["string", "null"]},
        "transmission": {"type": ["string", "null"]},
        "body_type": {"type": ["string", "null"]},
        "price": {"type": ["number", "null"]},
        "currency": {"type": ["string", "null"], "enum": ["EUR", "CHF", None]},
        "seller_country": {"type": ["string", "null"], "enum": COUNTRIES + [None]},
        "accident_free": {"type": ["boolean", "null"]},
    },
    "required": ["make", "model", "first_registration", "mileage_km", "price",
                 "power_value", "power_unit", "fuel", "transmission"],
}

PROMPT = """You extract facts from a used-car advertisement. The ad can be in German, Dutch,
French, Italian, Spanish or English. Return JSON only.

Rules:
- Copy values from the ad. Do NOT guess. If a value is not in the ad, use null.
- make: brand only (e.g. "Volkswagen"). model: the model name (e.g. "Golf"). version: trim/engine text.
- first_registration: first registration date as MM/YYYY or YYYY (EZ, Erstzulassung, bouwjaar,
  immatricolazione, mise en circulation, matriculación).
- mileage_km: number only, in km (Kilometerstand, kilometerstand, chilometraggio, kilométrage).
- power_value + power_unit: as written in the ad (kW or hp; PS/CV/pk count as hp).
- fuel: as written in the ad (petrol/Benzin, diesel/TDI/CDI, hybrid, plug-in hybrid, electric/Elektro, gas/LPG).
- transmission: as written in the ad (automatic/Automatik/automaat/DSG, manual/Schaltgetriebe/handgeschakeld).
- price: the asking price as a number, currency EUR or CHF.
- seller_country: ISO code (DE, NL, IT, AT, BE, CH, ES, FR) only if the ad clearly shows it
  (country name, city, phone prefix such as +49), otherwise null.
- accident_free: true only if the ad says accident-free (unfallfrei, schadevrij, ...), false if it
  mentions accident damage, otherwise null.

AD:
<<<
{ad}
>>>"""


# ------------------------------------------------------------------ LLM call
def _ask_ollama(ad_text: str) -> dict:
    r = requests.post(f"{OLLAMA_URL}/api/chat", timeout=OLLAMA_TIMEOUT, json={
        "model": OLLAMA_MODEL,
        "messages": [{"role": "user", "content": PROMPT.format(ad=ad_text[:6000])}],
        "format": SCHEMA,
        "stream": False,
        "options": {"temperature": 0, "num_ctx": OLLAMA_NUM_CTX},
    })
    r.raise_for_status()
    return json.loads(r.json()["message"]["content"])


# ------------------------------------------------------------------ regex fallback
def _num(s: str) -> float | None:
    s = re.sub(r"[^\d,.]", "", s)
    if not s:
        return None
    # European thousands separators: "12.500" / "12,500" / "12 500" -> 12500
    s = re.sub(r"[.,](?=\d{3}(\D|$))", "", s).replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return None


def _regex_extract(t: str) -> dict:
    out = {k: None for k in SCHEMA["properties"]}
    m = re.search(r"(?:€|EUR|CHF)\s*([\d.,' ]{3,})|([\d.,' ]{3,})\s*(?:€|EUR|CHF|,-)", t, re.I)
    if m:
        out["price"] = _num(m.group(1) or m.group(2))
        out["currency"] = "CHF" if re.search(r"CHF", m.group(0), re.I) else "EUR"
    m = re.search(r"(?<![\d/])(\d{1,3}(?:[.,' ]\d{3})+|\d{1,7})\s*km\b", t, re.I)
    if m:
        out["mileage_km"] = _num(m.group(1))
    m = re.search(r"\b(0?[1-9]|1[0-2])\s*/\s*(20[12]\d)\b", t) or re.search(
        r"(?:EZ|Erstzulassung|bouwjaar|year|anno|année|año)\D{0,15}(20[12]\d)", t, re.I)
    if m:
        out["first_registration"] = "/".join(g for g in m.groups() if g)
    m = re.search(r"(\d{2,3})\s*kW", t, re.I)
    if m:
        out["power_value"], out["power_unit"] = float(m.group(1)), "kW"
    else:
        m = re.search(r"(\d{2,4})\s*(PS|hp|CV|pk)\b", t, re.I)
        if m:
            out["power_value"], out["power_unit"] = float(m.group(1)), "hp"
    if re.search(r"unfallfrei|schadevrij|accident[- ]free|sans accident|senza incidenti", t, re.I):
        out["accident_free"] = True

    low = t.lower()
    makes, _ = _known_values()
    for mk in sorted(makes or FALLBACK_MAKES, key=len, reverse=True):   # longest first: "land rover"
        if mk not in ("unknown", "other") and re.search(rf"\b{re.escape(mk)}\b", low):
            out["make"] = mk
            after = low.split(mk, 1)[1].split()                    # the next word is usually the model
            if after:
                out["model"] = after[0].strip(",.;:|")
            break
    for word in re.findall(r"[\w/-]+", low):
        if out["fuel"] is None and norm_fuel(word) not in ("unknown", "other"):
            out["fuel"] = word
        if out["transmission"] is None and norm_transmission(word) != "unknown":
            out["transmission"] = word
    hybrid = re.search(r"hybri\w*|plug-in", low)
    if hybrid:
        out["fuel"] = hybrid.group(0)
    for pattern, code in COUNTRY_HINTS:
        if re.search(pattern, t, re.I):
            out["seller_country"] = code
            break
    return out


# ------------------------------------------------------------------ checks and clean-up
def _in_text(value, text: str) -> bool:
    """Does this number appear in the ad? (ignores dots, commas, spaces and apostrophes)"""
    if value is None:
        return True
    digits = re.sub(r"\D", "", text)
    v = int(round(float(value)))
    return str(v) in digits or (v >= 1000 and str(v // 1000) in digits)


def _known_values(meta_path: Path = C.MODEL_DIR / "meta.json"):
    if not meta_path.exists():
        return None, None
    meta = json.loads(meta_path.read_text())
    return set(meta["categories"]["make"]), set(meta["categories"]["model_group"])


def _closest(value: str, options: set | None) -> tuple[str, bool]:
    """Match to a value the price model knows. Returns (value, changed?)."""
    if not options or value in options:
        return value, False
    hit = difflib.get_close_matches(value, list(options), n=1, cutoff=0.75)
    return (hit[0], True) if hit else (value, False)


def _clean(raw: dict, text: str) -> dict:
    car, check = {}, []
    makes, models = _known_values()

    if raw.get("make"):
        car["make"], changed = _closest(norm_make(raw["make"]), makes)
        if changed:
            check.append("make (matched to a known brand)")
    if raw.get("model"):
        car["model_group"], changed = _closest(norm_model(raw["model"]), models)
        if changed:
            check.append("model (matched to a known model)")
        elif models and car["model_group"] not in models:
            check.append("model (not in our data; the estimate will be less certain)")

    fr = raw.get("first_registration")
    if fr and (m := re.search(r"(20[12]\d|19\d\d)", str(fr))):
        car["reg_year"] = int(m.group(1))
        if not (C.YEAR_RANGE[0] <= car["reg_year"] <= C.YEAR_RANGE[1]):
            check.append("year (outside 2016–2026, which the model covers)")

    if raw.get("mileage_km") is not None:
        car["mileage_km"] = int(raw["mileage_km"])
        if not _in_text(raw["mileage_km"], text):
            check.append("mileage (number not found in the ad text)")

    if raw.get("power_value"):
        hp = raw["power_value"] * (KW_TO_HP if raw.get("power_unit") == "kW" else 1)
        car["power_hp"] = int(round(hp))
        if raw.get("power_unit") == "kW":
            check.append(f"power (converted {raw['power_value']:.0f} kW to {car['power_hp']} hp)")

    for key, fn in [("fuel", norm_fuel), ("transmission", norm_transmission), ("body_type", norm_body)]:
        if raw.get(key):
            car[key] = fn(raw[key])

    if raw.get("seller_country") in COUNTRIES:
        car["seller_country"] = raw["seller_country"]
    if raw.get("accident_free") is not None:
        car["accident_free"] = int(bool(raw["accident_free"]))

    price = raw.get("price")
    if price is not None:
        if not _in_text(price, text):
            check.append("price (number not found in the ad text)")
        if raw.get("currency") == "CHF":
            price = price * CHF_TO_EUR
            check.append(f"price (converted from CHF at {CHF_TO_EUR})")
        if not (C.PRICE_RANGE[0] <= price <= C.PRICE_RANGE[1]):
            check.append("price (unusual value)")

    needed = ["make", "model_group", "reg_year", "mileage_km", "seller_country",
              "fuel", "transmission", "power_hp"]
    missing = [k for k in needed if car.get(k) in (None, "unknown")]
    if price is None:
        missing.append("asking_price")
    return {"car": car, "asking_price": None if price is None else round(price),
            "check": check, "missing": missing}


# ------------------------------------------------------------------ public
def extract_ad(ad_text: str, use_llm: bool = True) -> dict:
    method, raw, error = "regex", None, None
    if use_llm:
        try:
            raw, method = _ask_ollama(ad_text), "llm"
        except Exception as e:                       # Ollama not running, timeout, bad JSON ...
            error = f"LLM not available ({type(e).__name__}); used the simple text rules instead"
    if raw is None:
        raw = _regex_extract(ad_text)
    out = _clean(raw, ad_text)
    if method == "regex":
        out["check"].insert(0, "all fields (found by simple text rules, please check them)")
    out.update(method=method, model=OLLAMA_MODEL if method == "llm" else None, raw=raw)
    if error:
        out["note"] = error
    return out


if __name__ == "__main__":
    text = Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1 else sys.stdin.read()
    print(json.dumps(extract_ad(text), indent=1, ensure_ascii=False))
