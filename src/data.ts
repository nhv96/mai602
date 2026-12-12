// All the sample content shown on the pages lives here, as plain text.
// Edit a value here and every page that uses it changes. No calculation happens anywhere.

export type Confidence = 'High' | 'Medium'

// ---------- Private buyer: step 1 ----------
export const adText = `Volkswagen Golf VIII 1.5 eTSI DSG Life
15.900 € Brutto
EZ 05/2020 · 62.400 km · 110 kW (150 PS) · Benzin · Automatik
Unfallfrei, Scheckheftgepflegt, Navi, ACC, LED
Autohaus Müller GmbH, 80331 München, Deutschland, Tel. +49 89 1234567`

// ---------- Private buyer: step 2 ----------
export type DetailField = {
  label: string
  value: string
  unit?: string
  note: string
  warn?: boolean // true = highlighted in yellow
}

export const detailFields: DetailField[] = [
  { label: 'Brand', value: 'Volkswagen', note: 'Found in the ad' },
  { label: 'Model', value: 'Golf', note: 'Found in the ad' },
  { label: 'First registration', value: '05 / 2020', note: 'Found in the ad' },
  { label: 'Mileage', value: '62 400', unit: 'km', note: 'Found in the ad' },
  { label: 'Power', value: '150', unit: 'hp', note: 'Converted from 110 kW – please check', warn: true },
  { label: 'Fuel', value: 'Petrol', note: 'Found in the ad (Benzin)' },
  { label: 'Gearbox', value: 'Automatic', note: 'Found in the ad (Automatik)' },
  { label: 'Country', value: 'Germany', note: 'Found in the ad (Deutschland, +49)' },
  { label: 'Asking price', value: '15 900', unit: 'EUR', note: 'Found in the ad' },
]

// ---------- Private buyer: step 3 ----------
export const factors = [
  { label: 'Registered in 2020 (6 years old)', percent: -11 },
  { label: 'Automatic gearbox', percent: 6 },
  { label: 'Mileage 62 400 km', percent: -4 },
  { label: '150 hp', percent: 3 },
]

export const similarAds = [
  { title: 'Golf 1.5 eTSI Life', detail: '2020 · 58 900 km', price: '€19,490' },
  { title: 'Golf 1.5 TSI DSG', detail: '2020 · 66 000 km', price: '€20,250' },
  { title: 'Golf 1.5 eTSI Style', detail: '2020 · 61 200 km', price: '€21,900' },
]

// ---------- Private buyer: step 4 ----------
export const costLines = [
  { label: 'Car price', note: '€15,900 at 11.00 SEK per EUR (rate from today)', amount: '174 900 SEK' },
  { label: 'Transport from Germany', note: 'Typical truck transport to southern Sweden. Enter your own quote if you have one.', amount: '9 900 SEK' },
  { label: 'Origin check', note: 'Swedish check that the car is not stolen and matches its papers', amount: '1 500 SEK' },
  { label: 'Registration inspection', note: 'Inspection before the car can be registered in Sweden', amount: '1 000 SEK' },
  { label: 'Registration and plates', note: 'Fee to Transportstyrelsen and Swedish number plates', amount: '500 SEK' },
  { label: 'Swedish VAT', note: 'No VAT: the car is older than 6 months and has more than 6 000 km', amount: '0 SEK' },
]

// ---------- Countries (used by both the buyer and the dealer) ----------
// `bar` is the length of the bar on the buyer page, 33 to 100 (percent).
export const countries: {
  name: string
  code: string
  ads: string
  fair: string
  range: string
  total: string
  difference: string // "cheapest" for the first row
  confidence: Confidence
  bar: number
}[] = [
  { name: 'Germany', code: 'DE', ads: '9 840', fair: '€20,100', range: '€17,580 – 22,440', total: '234 000 SEK', difference: 'cheapest', confidence: 'High', bar: 33 },
  { name: 'Austria', code: 'AT', ads: '1 420', fair: '€20,600', range: '€18,030 – 22,970', total: '242 800 SEK', difference: '+8 800 SEK', confidence: 'High', bar: 45 },
  { name: 'Netherlands', code: 'NL', ads: '1 350', fair: '€21,000', range: '€18,380 – 23,420', total: '245 000 SEK', difference: '+11 000 SEK', confidence: 'High', bar: 48 },
  { name: 'Belgium', code: 'BE', ads: '760', fair: '€21,200', range: '€18,550 – 23,640', total: '247 800 SEK', difference: '+13 800 SEK', confidence: 'High', bar: 52 },
  { name: 'France', code: 'FR', ads: '540', fair: '€21,300', range: '€18,640 – 23,750', total: '251 600 SEK', difference: '+17 600 SEK', confidence: 'Medium', bar: 57 },
  { name: 'Italy', code: 'IT', ads: '2 110', fair: '€22,000', range: '€19,250 – 24,530', total: '262 600 SEK', difference: '+28 600 SEK', confidence: 'High', bar: 72 },
  { name: 'Spain', code: 'ES', ads: '610', fair: '€21,900', range: '€19,160 – 24,420', total: '264 800 SEK', difference: '+30 800 SEK', confidence: 'Medium', bar: 75 },
  { name: 'Switzerland', code: 'CH', ads: '480', fair: '€24,100', range: '€21,090 – 26,870', total: '283 500 SEK', difference: '+49 500 SEK', confidence: 'Medium', bar: 100 },
]

// ---------- Car dealer ----------
export const dealerAdsText = `Volkswagen Golf VIII 1.5 eTSI DSG Life – 15.900 € – EZ 05/2020 – 62.400 km – 110 kW – München

Toyota Corolla Touring Sports 1.8 Hybrid – € 21.450,- – 2021 – 48.210 km – 122 pk – Utrecht

BMW X3 xDrive20d M Sport – CHF 34'900.– – 03/2019 – 89'000 km – 190 PS – Zürich`

export const dealerSettings = [
  { label: 'Buyer', note: 'VAT is handled by your company', value: 'VAT-registered company', editable: false },
  { label: 'Transport', note: 'Or your own price list', value: 'Default rates', editable: true },
  { label: 'Own costs per car', note: 'Preparation, warranty, admin', value: '8 000 SEK', editable: true },
]

export const dealerRows: {
  name: string
  detail: string
  country: string
  asking: string
  fairRange: string
  verdict: string
  verdictKind: 'below' | 'above'
  total: string
  resale: string
  margin: string
  marginKind: 'good' | 'bad'
  confidence: Confidence
  best?: boolean // highlighted row
}[] = [
  { name: 'VW Golf 1.5 eTSI DSG', detail: '2020 · 62 400 km · 150 hp', country: 'DE', asking: '€15,900', fairRange: '€17,580 – 22,440', verdict: '−20% below', verdictKind: 'below', total: '187 800', resale: '215 000', margin: '+19 200', marginKind: 'good', confidence: 'High', best: true },
  { name: 'Toyota Corolla TS 1.8 Hybrid', detail: '2021 · 48 210 km · 122 hp', country: 'NL', asking: '€21,450', fairRange: '€21,750 – 24,490', verdict: '−9% below', verdictKind: 'below', total: '250 000', resale: '262 000', margin: '+4 000', marginKind: 'good', confidence: 'High' },
  { name: 'BMW X3 xDrive20d M Sport', detail: '2019 · 89 000 km · 190 hp', country: 'CH', asking: '€36,650', fairRange: '€26,330 – 34,050', verdict: '+23% above', verdictKind: 'above', total: '421 600', resale: '395 000', margin: '−34 600', marginKind: 'bad', confidence: 'Medium' },
]
