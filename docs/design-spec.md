# Design spec: Car import price check

Status: **first version built** (with the mock model) · Updated: 2026-12-03 · Type: course project, user-test prototype

Labels used in this document:

- **Agreed** – decided by the project owner.
- **Proposed** – a suggestion that needs a yes or no.
- **Unverified** – a number or rule not confirmed from an official source.

Open questions are collected in [section 13](#13-open-questions).

> **UI revamp 2026-12-21.** The screens were redrawn (images in `ui_design/20261221/`) and built as a static prototype under the name **autocompAIr**. Where this document disagrees with those images, the images win. What changed:
>
> - "Find cars" and price curves are gone. The journey is now: landing → paste ad text → reading → check details → price result → cost to Sweden → compare countries (private buyer, with an import checklist), and paste several ads → results table → ad detail → compare countries (car dealer, with a watchlist).
> - Both modes read the car from **pasted ad text** (a pasted link shows an error; "Enter details manually" opens an empty form). Dealers can paste many ads at once.
> - New pages: *How it works*, and the "We can't estimate this car yet" error (route `/buyer/no-estimate`).
> - Pop-up cards (toasts) confirm "mark as checked", "report a wrong value" and the Yes/No answer. Buttons that are not built show "Not part of this prototype".
> - Everything is static text in `src/data.ts`; nothing is calculated and there is no backend call.


## 1. What the app does

It helps people in Sweden import a used car from another European country, and answers:

1. Is this foreign ad a good deal?
2. In which country is this car cheapest, once it is in Sweden?

An AI model (built by a teammate) estimates market prices. The app adds a simple estimate of import costs. **It is a guide, not a tax calculator.**

## 2. Scope

| In the first version | Not in the first version |
|---|---|
| Find cars by preferences (start page) | Blocket-style feed of live ads |
| Check an ad (form) | Reading an ad from a pasted link |
| Compare countries | Handling many cars at once |
| Price curves over mileage or model year | Price history over calendar time |
| Editable landed cost | Live exchange rates |
| Dealer and private views | Accounts and login |
| Thumbs up/down, saved in the browser | Collecting feedback on a server |
| English, ready for Swedish | The Swedish translation itself |
| Mock AI model | The real AI model (separate work) |

## 3. Users

The app asks for the persona on the first visit. The user can switch at any time. **Agreed.**

Both personas use the same screens. The differences below are **proposed**.

| | Private importer | Car dealer |
|---|---|---|
| Goal | Buy one car with confidence | Find cars with a good margin |
| Layout | Cards, one topic at a time | Compact tables, sortable columns |
| Text | Plain words, help beside hard terms | Short labels |
| Main number | "What you pay in total" | Landed cost and margin |
| VAT | Chosen automatically, then explained | User picks margin scheme or deductible VAT |
| Extra | Import checklist | Margin against the Swedish price |

Handling many cars (saved list, paste, or CSV) may later become a dealer-only feature. Nothing is built for it now, but car data and calculations are kept separate from the screens so it can be added.

## 4. Screens

### 4.1 First visit

Two choices: private or dealer. One sentence says what the app can and cannot do, and that it is a guide.

### 4.2 Find cars (start page)

**Input:** countries, total budget in SEK (landed cost), brand, model (optional), model year range, maximum mileage, fuel, gearbox.

**Output:** a list of suggested cars, each showing:

- the car, for example "Volvo V60, plug-in hybrid diesel, 2014, 200,000 km"
- the estimated price in Sweden
- the landed cost from the cheapest chosen country
- the difference between the two
- the confidence level

**How it works (proposed, needs a decision):** the model prices one car per call, so it cannot search. The model is run in advance for a list of popular cars, years, mileage levels and countries. The result is a price table file that this screen filters. The mock builds the same table in the browser. Only cars in the table can be suggested.

Private users: sorted by saving, largest first. Dealers: sorted by margin. Cars without a Swedish estimate are listed after those with one. Choosing a car opens Compare countries with the form filled in.

### 4.3 Check an ad

**Input:**

| Field | Required | Note |
|---|---|---|
| Brand, model | Yes | Dropdowns |
| Model year | Yes | |
| Mileage (km) | Yes | |
| Fuel, gearbox | Yes | Fixed lists |
| Engine power (hp) | Yes | The model needs it. Help text: "see the ad" |
| Country | Yes | |
| Asking price (EUR) | Yes | |
| Price includes VAT? | Yes, default "yes" | Needed for landed cost |
| First registration month | Only if needed | Asked when it decides whether the car counts as new |

Engine power was added because the model needs it. The VAT and first registration rows are **proposed**. The rest come from the app description.

**Output:**

- Flag: **below**, **fair**, or **above** market in that country
- Fair price range, confidence level and the reason for it
- Why: the price factors in percent, for example "Age (6 years): about 11% lower, compared with an average car in the data"
- Landed cost in Sweden, with every assumption editable
- Comparison with the Swedish price
- Thumbs up/down

**Flag rules (proposed):**

| Condition | Result |
|---|---|
| Asking price below the range | Below market |
| Inside the range, edges included | Fair |
| Above the range | Above market |
| Asking price under 85% of the range's low end | Extra warning: "Unusually cheap. Check damage, history and the seller." |
| No estimate from the model | No flag. The app says so. |

The app decides the flag, not the model, so it updates as soon as the user changes the price.

### 4.4 Compare countries

**Input:** the wanted car (same fields, without country and asking price) and the countries.

**Output:** countries ranked by landed cost, lowest first. Each row shows the price range, landed cost, confidence. The app makes one model call per country. Sweden is shown as the reference, not as an import option.

**Too close to call (proposed):** when the landed cost ranges of a country and the cheapest country overlap by more than half of the narrower range, both are marked "too close to call". The threshold should be tried in user tests.

Countries without an estimate are listed last, without a rank.

### 4.5 Price curves

The user picks a car and what varies: mileage or model year. The chart shows the estimated price and its range for up to three countries (**proposed** limit, to keep it readable). Each point is one model call, so a curve has at most 10 points per country (**proposed**). Gaps are shown where there is no estimate. A table with the same numbers sits below the chart.

The dataset is one snapshot (October 2026), so the app cannot show how prices changed over calendar time.

### 4.6 States every screen needs

- **Loading**, including "the price service is waking up" for slow hosts
- **Low confidence**, shown as a clear warning
- **No estimate**, with the typed input kept
- **Service error**, with a retry button and the typed input kept
- **Demo data** banner whenever the mock is in use

## 5. Human-AI interaction

Guideline numbers refer to Amershi et al., 2019.

| Guideline | How the app does it |
|---|---|
| G1 Say what the system can do | First-visit text, "guide, not a tax calculator", data source and date |
| G2 Say how well it can do it | Price range, confidence level and its reason, "no estimate" |
| G4 Show relevant information | Persona view, VAT questions only when they matter |
| G5 Match social norms | Dealer wording and tables, plain language for private users |
| G9 Easy correction | Edit input, enter own transport quote or Swedish price |
| G11 Explain why | Price factors in percent. Similar listings only if the model can provide them |
| G15 Granular feedback | Thumbs up/down on each estimate; optional reason "too high" / "too low" (**proposed**) |

Confidence is always shown as a word plus a short explanation, never by colour alone.

## 6. Landed cost

All calculations run in the browser, so every change updates the result and ranking at once.

### 6.1 Formula

`landed cost = car price paid + transport + Swedish fees + customs duty + VAT paid in Sweden`, in SEK.

In Compare countries and Find cars, the car price is the model's estimate. The low and high ends of the price range give the low and high landed cost.

### 6.2 Is the car "new" for VAT?

A car counts as new if **either** is true: it is bought within 6 months of first use, **or** it has been driven at most 6,000 km. First use is normally the first registration date. The app assumes the car is bought today (**proposed**). ([Skatteverket](https://skatteverket.se/privat/skatter/bilochtrafik/momspatransportmedel.4.3810a01c150939e893f1024d.html))

### 6.3 VAT cases

"Net" is the price without the seller country's VAT. "Gross" includes it.

| Case | Car price paid | Added in Sweden |
|---|---|---|
| Private, used, EU | Gross | No VAT |
| Private, new, EU | Net | 25% Swedish VAT on the invoice price |
| Dealer, used, EU, margin scheme | Price as shown | VAT is handled in the margin (6.5) |
| Dealer, EU, deductible VAT (always for new cars) | Net | Nothing in cash terms; VAT is handled on resale |
| Private, from outside the EU (Switzerland) | Price as entered | Duty, then 25% import VAT on (price + transport + duty) |
| Dealer, from outside the EU | Price as entered | Duty. Import VAT treated as deductible (**unverified**) |

Notes:

- For a new car, Swedish VAT applies to the invoice price. Freight and extra equipment on the invoice are part of that price. The app has a switch "transport is on the seller's invoice" (default off).
- A private buyer declares VAT for a new car on form SKV 5282 within 35 days of purchase.
- A dealer cannot use the margin scheme if the seller charged VAT, if the dealer bought using their own VAT number from an EU business, if the car counts as new, or if it comes from outside the EU. ([Skatteverket](https://skatteverket.se/foretag/moms/sarskildamomsregler/vinstmarginalbeskattningavbegagnadevarormedmera.4.58d555751259e4d6616800010756.html))
- If a private user marks a used EU car's price as "without VAT", the app adds the seller country's VAT and warns the user to confirm the final price with the seller.
- The import VAT base for non-EU cars, and deductibility for dealers, were **not confirmed**.

### 6.4 Default values

Every value is shown and editable.

| Value | Default | Status |
|---|---|---|
| Exchange rate | 1 EUR = 11.2025 SEK | Confirmed, [Riksbank API](https://api.riksbank.se/swea/v1/Observations/Latest/sekeurpmi), 2026-11-26. Fixed. |
| Origin check (ursprungskontroll) | 1,240 SEK | Confirmed, [Transportstyrelsen fees](https://www.transportstyrelsen.se/sv/om-oss/avgifter/avgifter-inom-vagtrafik/avgifter-for-tillstands--och-andra-provningar/fordonsregistrering/), 2026 |
| Number plates | 2 × 62 SEK | Fee confirmed ([Transportstyrelsen](https://www.transportstyrelsen.se/sv/om-oss/avgifter/avgifter-inom-vagtrafik/avgifter-for-registerhallning/)); two plates at that price each is **unverified** |
| Registration inspection | 1,500 SEK | **Placeholder.** No public price found; inspection companies quote by phone |
| Swedish VAT | 25% | Confirmed (Skatteverket) |
| Customs duty, non-EU | 10% | **Unverified.** Proof of origin may lower it, also unverified |
| Transport DE | 8,000 SEK | **Placeholder** |
| Transport NL, BE | 9,000 SEK | **Placeholder** |
| Transport AT, FR | 11,000 SEK | **Placeholder** |
| Transport CH | 12,000 SEK | **Placeholder** |
| Transport IT | 13,000 SEK | **Placeholder** |
| Transport ES | 15,000 SEK | **Placeholder** |
| Seller country VAT | DE 19%, AT 20%, FR 20%, BE 21%, ES 21%, NL 21%, IT 22% | **Unverified** |

Placeholders are invented so the prototype works. The app labels them "example value, replace with your own quote".

### 6.5 Dealer margin

`resale price` is the Swedish estimate, or the dealer's own figure, including VAT. `other costs` are transport and fees.

- **Margin scheme:** `margin = resale − purchase − 20% × (resale − purchase) − other costs`. The VAT part is zero if resale is below purchase.
- **Deductible VAT:** `margin = resale ÷ 1.25 − net purchase − duty − other costs`

The margin scheme formula follows Skatteverket's page above. The deductible VAT formula is **unverified**. Both ignore VAT deductions on costs, repairs and the dealer's overhead.

### 6.6 Worked examples (to be used as tests)

Default values; car price 10,000 EUR unless stated; resale 160,000 SEK.

| Case | Calculation | Result (SEK) |
|---|---|---|
| Private, used, DE | 112,025 + 8,000 + 1,240 + 124 + 1,500 | 122,889.00 |
| Private, new, DE, 30,000 EUR gross | net 282,415.97 + VAT 70,603.99 + 10,864 | 363,883.96 |
| Private, used, CH | 112,025 + 12,000 + duty 12,402.50 + VAT 34,106.88 + 2,864 | 173,398.38 |
| Dealer margin, margin scheme, DE | 160,000 − 112,025 − 9,595 − 10,864 | 27,516.00 |
| Dealer margin, deductible VAT, DE, 10,000 EUR net | 128,000 − 112,025 − 10,864 | 5,111.00 |

Amounts are rounded only for display.

### 6.7 Outside the landed cost, shown as notes

- **Higher vehicle tax (malus):** applies to high-emission cars first taxable on or after 1 June 2022, in Sweden or abroad, for 3 years from first use anywhere. The app has no CO2 data, so it only warns when the car may qualify. ([Transportstyrelsen](https://www.transportstyrelsen.se/sv/vagtrafik/fordon/skatter-och-avgifter/malus/))
- Yearly road register fee, insurance, temporary registration, travel to collect the car, repairs.

### 6.8 Import checklist (private view)

1. Check whether the car counts as new.
2. Get proof of purchase showing seller, buyer, date and chassis number, plus the original registration papers.
3. Apply for the origin check at Transportstyrelsen.
4. To drive before registration: arrange Swedish traffic insurance and apply for temporary registration. Rules and limits apply.
5. Book the registration inspection.
6. New car: declare and pay VAT to Skatteverket.
7. Outside the EU: declare to Tullverket and pay duty and VAT.

Sources: Transportstyrelsen pages for import [from the EU](https://www.transportstyrelsen.se/sv/vagtrafik/fordon/aga-kopa-eller-salja-fordon/import-och-export-av-fordon/fordonsimport-och-ursprungskontroll/import-fran-ett-eu-land/) and [from outside the EU](https://www.transportstyrelsen.se/sv/vagtrafik/fordon/aga-kopa-eller-salja-fordon/import-och-export-av-fordon/fordonsimport-och-ursprungskontroll/import-fran-lander-utanfor-eu/).

## 7. Data

Source: [KTHESAT European used car market](https://huggingface.co/datasets/KTHESAT/european-used-car-market-2m-listings), 2,003,645 listings, snapshot October 2026, license CC BY-NC-SA 4.0 (non-commercial). The app credits the source in its footer.

| Group | Countries (listings) | In the app (**proposed**) |
|---|---|---|
| Plenty of data | DE 944k, NL 305k, IT 246k, AT 171k, ES 99k, BE 90k, CH 77k, FR 66k | Import options |
| Reference | SE 304 | Comparison price, often low confidence |
| Very little | DK 1,635, LU 748, CZ 592, PL 411, FI 65, NO 13, GB 12 | Not offered |

| Data gap | Handling |
|---|---|
| Little Swedish data | Show confidence; user may enter their own Swedish price, labelled "your figure" |
| No VAT field | User states whether VAT is included |
| Fuel and gearbox names differ by site | One fixed list ([model-api.yaml](model-api.yaml)); the model side maps the data |
| Plug-in hybrid not labelled consistently | Model side detects it |
| Accident information often missing | "Unusually cheap" warning |

## 8. Architecture

```
Browser (React app, loaded from Netlify)
  ├─ screens ── landed cost calculation (runs in the browser)
  └─ model client (one interface)
        ├─ mock client   → data made in the browser          (now)
        └─ HTTP client   → Python API with the real model    (later)
```

Local services run in Docker (see the [README](../README.md)). Deployment is not set up yet.

**Agreed:** the website is static and hosted on Netlify. The real model runs as a separate Python service. Its host is chosen once the model's size and memory use are known.

| Choice (**proposed**) | Why |
|---|---|
| React, Vite, TypeScript | Common, fast, catches mistakes early |
| React Router | Separate address per screen |
| react-i18next, `Intl` formatting | Adding Swedish means adding one text file |
| Types generated from `model-api.yaml` | App and model cannot silently drift apart |
| Response validation in the HTTP client | Bad model output gives a clear error |
| Recharts | Price curves |
| One shared stylesheet, CSS Modules for the app frame | Simple, few styles to maintain |
| Vitest, React Testing Library, Playwright | Test calculations, screens and main journeys |

Planned folders:

```
src/
  domain/      landed cost, flags, ranking (plain TypeScript, no screens)
  model/       interface, mock client, HTTP client
  features/    find, check, compare, curves, onboarding
  components/  shared parts
  storage/     browser storage
  i18n/        en.json (later sv.json)
```

The setting `VITE_MODEL_API_URL` chooses the client: empty means mock. No secret keys are placed in the website.

### 8.1 Saved in the browser

Persona, edited assumptions, the user's Swedish prices, and feedback. Each feedback entry holds time, screen, persona, thumb, reason, car, estimate shown and whether it came from the mock.

Because feedback stays on the tester's device, a button **"Export feedback"** downloads it as a file after a user test (**proposed**).

### 8.2 Quality

Works on phone and desktop, usable with a keyboard, readable contrast.

## 9. Model interface

One call, `POST /estimate`: one car in one country goes in, a price comes out. Details are in [model-api.yaml](model-api.yaml).

The response format comes from the model owner:

```json
{
  "low": 17730.0,
  "mid": 19940.0,
  "high": 22510.0,
  "currency": "EUR",
  "confidence": "high",
  "confidence_reason": "based on 34,445 similar-model listings; range is \u00b112%",
  "explanation": [
    { "feature": "Age", "value": "6", "effect_percent": -10.8 },
    { "feature": "Model", "value": "golf", "effect_percent": -9.0 },
    { "feature": "Gearbox", "value": "automatic", "effect_percent": 5.1 },
    { "feature": "Country", "value": "DE", "effect_percent": -3.4 }
  ],
  "explanation_baseline": "compared with an average car in the data"
}
```

The input comes from the model owner. The asking price is not sent.

```python
car = {'make': 'volkswagen', 'model_group': 'golf', 'reg_year': 2020, 'mileage_km': 60000,
       'fuel': 'petrol', 'transmission': 'automatic', 'power_hp': 150, 'seller_country': 'DE'}
```

`confidence` is `low`, `medium` or `high`.

How the app uses the response:

- The app decides below / fair / above and calculates landed cost, ranking and margin.
- Factors stay in percent. The app does not turn them into euros, because the average car's price is not given (**proposed**).
- `confidence_reason` and `explanation_baseline` are English text, shown as they are. A Swedish version would need the numbers as separate fields.
- Mileage is sent, but is not yet in the explanation. The app shows whatever factors arrive, so mileage appears once the model adds it.
- **Unknown car or too little data: not decided yet.** The app's model client returns either an estimate or "no estimate" with a reason. New reasons can be added later without changing how screens call it.

### Brands and models

A short list for now, kept in one file so it can grow. Names are sent in lower case, as in the example input (**proposed**).

| Brand | Models |
|---|---|
| volkswagen | golf, passat, tiguan |
| volvo | v60, v90, xc60 |
| audi | a4, a6, q5 |
| bmw | x3 |
| toyota | corolla, rav4 |
| tesla | model 3 |

Each name was found in the dataset on 2026-12-03. Some models have more than one name there: BMW `3er` and `3 Series`, Mercedes-Benz `C-Klasse` and `C-Class`. These are left out until the model owner says which name the model uses.

## 10. Mock model

**Agreed** behaviour:

- Same input gives the same answer.
- Sensible direction: more mileage lowers the price, newer raises it.
- Can show low confidence and no estimate.
- Clearly labelled as demo data.

The mock returns exactly the format in section 9.

**Proposed** details: Sweden usually has low confidence. Model years before 2005 give no estimate. A short delay imitates a network call. A developer setting forces an error for testing.

## 11. Testing

- Unit tests: every row in 6.6, the new-car limits (6 months, 6,000 km), flag edges, "too close to call".
- Contract tests: mock answers must match `model-api.yaml`. The same tests can run against the real service.
- Journey tests: first visit, check an ad, compare, edit an assumption, switch persona, give feedback.

## 12. Build order (done, except the Netlify deploy)

1. Project setup, first deploy to Netlify, text files for translation
2. Landed cost calculation with tests
3. Model interface and mock
4. Check an ad
5. Compare countries
6. Find cars
7. Persona differences and feedback
8. Price curves

## 13. Open questions

### Project owner

1. Are the persona differences (section 3) right?
2. Are the extra form fields (4.3) acceptable?
3. Are the flag and "too close to call" rules acceptable?
4. Do you have better figures for transport and registration inspection?
5. Offer only the eight countries with plenty of data?
6. Add the "Export feedback" button?
7. May the unverified tax rules stay, clearly labelled, in a prototype? Who checks them?

### Model owner

1. Which values are accepted for `fuel` and `transmission`? Only `petrol` and `automatic` are known; the full lists in model-api.yaml are guesses.
2. Is `confidence` spelled exactly `low`, `medium`, `high`? (Yes, confirmed by the handover.)
3. Does `mileage_km` already change the price, or is it missing only from the explanation? If it has no effect yet, the mileage curve will be flat.
4. Will it run as a web service (`POST /estimate`), and where?
5. What happens for an unknown car or too little data? (Can be decided later.)
6. Which name does the model use for models with two names, such as `3er` and `3 Series`?
7. What does the range from `low` to `high` mean?
8. Can you create the price table for Find cars (section 4.2)?
9. Optional: can it also return similar listings?
10. How long does one estimate take, and how much memory does the model need?
11. Do estimates include VAT? The app assumes they do.
