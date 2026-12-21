"""autocompAIr price model as a small web API for the React app.

Start it:
    pip install -r requirements.txt
    uvicorn api:app --port 8000          # add --reload while developing

Then open http://localhost:8000/docs to try every endpoint in the browser.
All prices are in EUR.
"""
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from predict import PriceEstimator

app = FastAPI(title="autocompAIr price model", version="1.0")

# The React dev server runs on another port, so the browser needs CORS.
# Narrow allow_origins to the app's real address before a public deployment.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

est = PriceEstimator()          # loads the three models and the listings once (~5-10 s)


class Car(BaseModel):
    make: str = Field(..., examples=["volkswagen"])
    model_group: str = Field(..., examples=["golf"])
    reg_year: Optional[int] = Field(None, examples=[2020])
    mileage_km: Optional[float] = Field(None, examples=[60000])
    fuel: Optional[str] = Field(None, examples=["petrol"])
    transmission: Optional[str] = Field(None, examples=["automatic"])
    power_hp: Optional[float] = Field(None, examples=[150])
    body_type: Optional[str] = None
    accident_free: Optional[int] = None
    seller_country: Optional[str] = Field(None, examples=["DE"])

    def as_dict(self) -> dict:
        return {k: v for k, v in self.model_dump().items() if v is not None}


class CheckAdRequest(BaseModel):
    car: Car
    asking_price: float = Field(..., examples=[19000])


class CompareRequest(BaseModel):
    car: Car


class SimilarRequest(BaseModel):
    car: Car
    k: int = 5


class AdText(BaseModel):
    text: str
    use_llm: bool = True


@app.get("/health")
def health():
    return {"status": "ok", "countries": est.countries, "metrics": est.metrics,
            "similar_ads": est.listings is not None}


@app.get("/options")
def options():
    """Values the model knows, e.g. for dropdowns in the form."""
    return {k: [v for v in vals if v not in ("unknown", "nan")] for k, vals in est.categories.items()}


@app.post("/estimate")
def estimate(car: Car):
    return est.estimate(car.as_dict())


@app.post("/check-ad")
def check_ad(req: CheckAdRequest):
    return est.check_ad(req.car.as_dict(), req.asking_price)


@app.post("/compare")
def compare(req: CompareRequest):
    return est.compare_countries(req.car.as_dict())


@app.post("/similar")
def similar(req: SimilarRequest):
    return est.similar_listings(req.car.as_dict(), req.k)


@app.post("/extract-ad")
def extract(req: AdText):
    """Pasted ad text -> car fields. Uses Ollama if it runs locally, otherwise text rules."""
    try:
        from extract_ad import extract_ad
    except ImportError as e:          # requests missing etc.
        raise HTTPException(500, f"ad reader not available: {e}")
    return extract_ad(req.text, use_llm=req.use_llm)
