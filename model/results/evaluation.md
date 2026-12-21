# Model evaluation

Listings used: 400,000 (near-duplicate share: 22.6 %). Test set: 20 %.


### 1. Overall accuracy (AI vs. baseline)

| split – model | n | MAE (EUR) | median abs error (EUR) | MAPE (%) | median APE (%) | within ±10 % (%) | within ±20 % (%) | in range (%) | range width, median (%) |
|---|---|---|---|---|---|---|---|---|---|
| random – AI model | 80,000 | 2,897 | 1,636 | 10.4 | 7.3 | 63.7 | 89.0 | 76.3 | 26.7 |
| random – Baseline | 80,000 | 4,754 | 2,645 | 17.4 | 11.5 | 44.6 | 72.0 | – | – |
| grouped (no duplicates) – AI model | 80,083 | 2,956 | 1,661 | 10.5 | 7.4 | 63.2 | 88.7 | 75.7 | 26.7 |
| grouped (no duplicates) – Baseline | 80,083 | 4,903 | 2,760 | 17.8 | 11.9 | 43.3 | 71.1 | – | – |


## 2. Where the model is better or worse (grouped split)


### By country

| country | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| ES | 3290 | 9.7 | 15.1 | 7.4 | 74.2 |
| AT | 7495 | 9.8 | 16.6 | 6.9 | 75.5 |
| NL | 7403 | 10.3 | 17.6 | 6.9 | 74.4 |
| DE | 40830 | 10.4 | 18.0 | 7.3 | 76.2 |
| FR | 2702 | 10.9 | 18.1 | 7.4 | 75.3 |
| CH | 3408 | 11.1 | 19.5 | 8.0 | 74.1 |
| IT | 10944 | 11.3 | 17.4 | 8.1 | 76.1 |
| BE | 4011 | 11.3 | 19.2 | 7.6 | 74.3 |


### By price band

| price band | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| < 10k | 7099 | 22.5 | 40.8 | 12.2 | 70.8 |
| 10–20k | 25293 | 10.1 | 17.3 | 7.4 | 77.0 |
| 20–35k | 27301 | 8.7 | 14.2 | 6.7 | 77.0 |
| 35–60k | 14543 | 8.9 | 13.9 | 6.8 | 75.2 |
| > 60k | 5847 | 10.8 | 18.3 | 7.9 | 71.3 |


### By age

| age | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| 0–1 yr | 22302 | 8.4 | 12.7 | 6.4 | 75.4 |
| 2–3 yr | 17457 | 9.4 | 15.4 | 6.8 | 76.6 |
| 4–6 yr | 20446 | 10.6 | 18.1 | 7.4 | 76.2 |
| 7–10 yr | 19878 | 13.9 | 25.2 | 9.2 | 74.7 |


### By fuel

| fuel | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| hybrid | 10917 | 8.8 | 13.0 | 6.7 | 74.6 |
| plug-in hybrid | 1723 | 8.9 | 13.6 | 6.8 | 75.5 |
| electric | 3863 | 9.3 | 14.5 | 6.7 | 73.1 |
| petrol | 35932 | 10.0 | 17.2 | 7.0 | 75.9 |
| other | 219 | 10.1 | 16.9 | 7.8 | 76.3 |
| unknown | 1599 | 10.1 | 14.6 | 6.4 | 76.0 |
| diesel | 25184 | 12.4 | 21.6 | 8.6 | 76.1 |
| gas | 646 | 12.5 | 20.0 | 7.6 | 77.2 |


### By brand

| brand | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| skoda | 3160 | 8.5 | 16.1 | 6.3 | 77.8 |
| bmw | 6291 | 9.8 | 18.5 | 7.1 | 74.7 |
| volkswagen | 10444 | 9.9 | 17.8 | 7.0 | 77.1 |
| audi | 4643 | 10.0 | 16.1 | 7.3 | 76.2 |
| mercedes-benz | 9295 | 10.3 | 18.7 | 7.7 | 76.1 |
| other brands | 25891 | 10.3 | 17.0 | 7.1 | 74.4 |
| peugeot | 3701 | 10.9 | 17.3 | 7.9 | 77.8 |
| renault | 3407 | 11.0 | 17.2 | 7.3 | 75.3 |
| opel | 4738 | 11.4 | 17.9 | 7.8 | 76.6 |
| fiat | 2743 | 12.6 | 18.8 | 8.7 | 77.1 |
| ford | 5770 | 13.0 | 21.1 | 8.6 | 74.9 |


### By model frequency

| model frequency | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| rare (< 50 ads) | 339 | 19.1 | 30.9 | 14.2 | 70.2 |
| 50–500 | 4797 | 12.0 | 21.7 | 8.1 | 72.5 |
| 500–5,000 | 33094 | 10.9 | 17.9 | 7.5 | 74.4 |
| common (> 5,000) | 41853 | 10.0 | 17.1 | 7.1 | 77.1 |


### By confidence

| confidence | n | AI MAPE (%) | baseline MAPE (%) | AI median APE (%) | in range (%) |
|---|---|---|---|---|---|
| high | 60816 | 8.8 | 14.3 | 6.6 | 75.1 |
| medium | 16079 | 14.3 | 25.2 | 9.9 | 77.7 |
| low | 3188 | 24.4 | 46.0 | 17.4 | 76.1 |


## 3. Is the price range honest?

### Range calibration (grouped split)

| check | expected (%) | actual (%) |
|---|---|---|
| real price below 'low' | 10 | 12.3 |
| real price below 'mid' | 50 | 50.1 |
| real price above 'high' | 10 | 12.0 |
| real price inside range | 80 | 75.7 |


## Charts

![fig_1_overall](fig_1_overall.png)
![fig_2_by_country](fig_2_by_country.png)
![fig_3_by_price](fig_3_by_price.png)
![fig_4_estimate_vs_real](fig_4_estimate_vs_real.png)
![fig_5_by_confidence](fig_5_by_confidence.png)


## Notes for the report

- Prices are asking prices in ads, not final sale prices.
- The grouped split is the main result; the random split is shown to explain the gap caused by the same car being listed more than once.
- The baseline is what a careful user could do by hand: look at the median of similar ads.
