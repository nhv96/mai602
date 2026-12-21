// All the sample content shown on the pages lives here, as plain text.
// Edit a value here and every page that uses it changes. No calculation happens anywhere.

export type Level = 'high' | 'medium' | 'low'

// ---------- The example car (used on most pages) ----------
export const car = {
  brand: 'Volkswagen',
  model: 'Golf 1.5 eTSI DSG',
  modelShort: 'Golf 1.5 eTSI',
  registration: '05/2020',
  mileage: '62 400 km',
  power: '150 hp',
  fuel: 'Petrol',
  gearbox: 'Automatic',
  country: 'Germany',
  asking: '15 900 €',
  askingKr: '174 900 kr',
}

// ---------- Settings chips (dealer) ----------
export const dealerChips = ['VAT-registered company', 'Transport: default rates', 'Own costs 8 000 kr', '1 € = 11.00 kr']

// ---------- Private buyer: paste ----------
export const adText = `Volkswagen Golf VIII 1.5 eTSI DSG Life
15.900 € Brutto
EZ 05/2020 · 62.400 km · 110 kW (150 PS) · Benzin · Automatik
Unfallfrei, Scheckheftgepflegt, Navi, ACC, LED
Autohaus Müller GmbH, 80331 München, Deutschland, Tel. +49 89 1234567`

export const exampleLink = 'https://www.example-cars.de/ad/123456789'

// ---------- Reading the ad ----------
export const readingSteps = [
  { label: 'Brand and model', value: 'Volkswagen Golf' },
  { label: 'First registration', value: '05/2020' },
  { label: 'Mileage', value: '62 400 km' },
  { label: 'Price', value: '15 900 €' },
  { label: 'Power, fuel, gearbox', value: '150 hp · Petrol · Automatic' },
]

// ---------- Check details form ----------
export type DetailField = {
  label: string
  required?: boolean
  value: string
  unit?: string
  note: string
  warn?: boolean // true = highlighted in yellow until the user marks it as checked
}

export const requiredFields: DetailField[] = [
  { label: 'Brand', required: true, value: 'Volkswagen', note: 'Found in the ad' },
  { label: 'Model', required: true, value: 'Golf', note: 'Found in the ad' },
  { label: 'First registration', required: true, value: '05 / 2020', note: 'Found in the ad' },
  { label: 'Mileage', required: true, value: '62 400', unit: 'km', note: 'Found in the ad · normal for a 2020 car' },
  { label: 'Country', required: true, value: 'Germany', note: 'Found in the ad (Deutschland, +49)' },
  { label: 'Asking price', value: '15 900', unit: '€', note: 'Found in the ad · needed to judge the deal' },
]

export const optionalFields: DetailField[] = [
  { label: 'Engine / variant', value: '1.5 eTSI', note: 'Found in the ad · also tells the equipment level' },
  { label: 'Power', value: '150', unit: 'hp', note: 'Converted from 110 kW – please check', warn: true },
  { label: 'Fuel', value: 'Petrol', note: 'Found in the ad (Benzin)' },
  { label: 'Gearbox', value: 'Automatic', note: 'Found in the ad (Automatik)' },
]

// ---------- Price result ----------
export const factors = [
  { label: 'Registered in 2020 (6 years old)', percent: -11 },
  { label: 'Automatic gearbox', percent: 6 },
  { label: 'Mileage 62 400 km', percent: -4 },
  { label: '150 hp', percent: 3 },
]

export const similarAds = [
  'VW Golf 1.5 TSI · 2020 · 58 000 km · Munich · 19 900 €',
  'VW Golf 1.5 eTSI DSG · 2020 · 71 000 km · Cologne · 18 450 €',
  'VW Golf 1.5 eTSI · 2019 · 60 500 km · Hamburg · 18 900 €',
]

// Axis of the range bar, in euro. Positions are worked out from these.
export const range = { axisMin: 14750, axisMax: 23600, asking: 15900, low: 17580, mid: 20100, high: 22440 }

// ---------- Cost to Sweden (private buyer) ----------
export const buyerCostLines = [
  { label: 'Car price', note: '15 900 € at 11.00 kr per € (today\'s rate)', amount: '174 900 kr' },
  {
    label: 'Transport from Germany',
    note: 'Your own quote. Our estimate was 9 900 kr. We remember this quote for cars from Germany.',
    amount: '8 500 kr',
    reset: true,
  },
  { label: 'Origin check (ursprungskontroll)', note: 'Check that the car is not stolen and matches its papers', amount: '1 500 kr' },
  { label: 'Registration inspection (registreringsbesiktning)', note: 'Inspection before the car can be registered', amount: '1 000 kr' },
  { label: 'Registration and plates', note: 'Fee to Transportstyrelsen and Swedish number plates', amount: '500 kr' },
  { label: 'Swedish VAT', note: 'No VAT: bought within the EU, older than 6 months and over 6 000 km', amount: '0 kr' },
]

export const checklist = [
  { title: 'Check the car before you pay', text: 'Ask for the service book and the vehicle history; check the VIN matches the papers.', who: 'You' },
  { title: 'Pay and collect the documents', text: 'Invoice or contract, the foreign registration certificate and, if you have it, the certificate of conformity (COC).', who: 'Seller' },
  { title: 'Transport the car to Sweden', text: 'By truck, or drive it home on temporary export plates.', who: 'Transport company' },
  { title: 'Origin check (ursprungskontroll)', text: 'Proves the car is not stolen and matches its papers.', who: 'Inspection station' },
  { title: 'Registration inspection (registreringsbesiktning)', text: 'Technical check before the car can be registered.', who: 'Inspection station' },
  { title: 'Register the car and get plates', text: 'The car gets a Swedish registration number.', who: 'Transportstyrelsen' },
  { title: 'Insurance and vehicle tax', text: 'Insure the car before you drive it; vehicle tax is billed after registration.', who: 'Insurer, Transportstyrelsen' },
]

// ---------- Countries (used by both the buyer and the dealer) ----------
export type Country = {
  name: string
  code: string
  ads: string
  fair: string
  fairKr: string
  range: string
  total: string
  totalNum: number
  difference: string // "cheapest" for the first row
  level: Level
  levelNote: string
  outsideEu?: boolean
}

export const countries: Country[] = [
  { name: 'Germany', code: 'DE', ads: '9 840', fair: '20 100 €', fairKr: '221 100 kr', range: '17 580 – 22 440 €', total: '234 000 kr', totalNum: 234000, difference: 'cheapest', level: 'high', levelNote: '34 445 similar ads' },
  { name: 'Austria', code: 'AT', ads: '1 420', fair: '20 600 €', fairKr: '226 600 kr', range: '18 030 – 22 970 €', total: '242 800 kr', totalNum: 242800, difference: '+8 800 kr', level: 'high', levelNote: 'many similar ads' },
  { name: 'Netherlands', code: 'NL', ads: '1 350', fair: '21 000 €', fairKr: '231 000 kr', range: '18 380 – 23 420 €', total: '245 000 kr', totalNum: 245000, difference: '+11 000 kr', level: 'high', levelNote: 'many similar ads' },
  { name: 'Belgium', code: 'BE', ads: '760', fair: '21 200 €', fairKr: '233 200 kr', range: '18 550 – 23 640 €', total: '247 800 kr', totalNum: 247800, difference: '+13 800 kr', level: 'high', levelNote: 'many similar ads' },
  { name: 'France', code: 'FR', ads: '540', fair: '21 300 €', fairKr: '234 300 kr', range: '18 640 – 23 750 €', total: '251 600 kr', totalNum: 251600, difference: '+17 600 kr', level: 'medium', levelNote: 'fewer ads, wider range' },
  { name: 'Italy', code: 'IT', ads: '2 110', fair: '22 000 €', fairKr: '242 000 kr', range: '19 250 – 24 530 €', total: '262 600 kr', totalNum: 262600, difference: '+28 600 kr', level: 'high', levelNote: 'many similar ads' },
  { name: 'Spain', code: 'ES', ads: '610', fair: '21 900 €', fairKr: '240 900 kr', range: '19 160 – 24 420 €', total: '264 800 kr', totalNum: 264800, difference: '+30 800 kr', level: 'medium', levelNote: 'fewer ads, wider range' },
  { name: 'Switzerland', code: 'CH', ads: '480', fair: '24 100 €', fairKr: '265 100 kr', range: '21 090 – 26 870 €', total: '353 600 kr', totalNum: 353600, difference: '+119 600 kr', level: 'low', levelNote: 'few ads, outside the EU', outsideEu: true },
]

// ---------- Car dealer ----------
export const dealerAdsText = `Volkswagen Golf VIII 1.5 eTSI DSG Life – 15.900 € – EZ 05/2020 – 62.400 km – 110 kW – München

Toyota Corolla Touring Sports 1.8 Hybrid – € 21.450,- – 2021 – 48.210 km – 122 pk – Utrecht

BMW X3 xDrive20d M Sport – CHF 34'900.– – 03/2019 – 89'000 km – 190 PS – Zürich`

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
  resaleError?: string
  margin: string
  marginKind: 'good' | 'bad' | 'check'
  level: Level
  tags?: string[]
  best?: boolean // highlighted row
}[] = [
  { name: 'VW Golf 1.5 eTSI DSG', detail: '2020 · 62 400 km · 150 hp', country: 'DE', asking: '15 900 €', fairRange: '17 580 – 22 440 €', verdict: '−20% below', verdictKind: 'below', total: '187 800', resale: '215 000', margin: '+19 200', marginKind: 'good', level: 'high', best: true },
  { name: 'BMW X3 xDrive20d M Sport', detail: '2019 · 89 000 km · 190 hp', country: 'CH', asking: '36 650 €', fairRange: '26 330 – 34 050 €', verdict: '+23% above', verdictKind: 'above', total: '421 600', resale: '395 000', margin: '−34 600', marginKind: 'bad', level: 'medium', tags: ['Non-EU', '1 field to check'] },
  { name: 'Toyota Corolla TS 1.8 Hybrid', detail: '2021 · 48 210 km · 122 hp', country: 'NL', asking: '21 450 €', fairRange: '21 750 – 24 490 €', verdict: '−9% below', verdictKind: 'below', total: '250 000', resale: '26 200', resaleError: 'Missing a zero?', margin: 'check price', marginKind: 'check', level: 'high' },
]

export const dealerCostLines = [
  { label: 'Car price (15 900 € × 11.00)', amount: '174 900 kr' },
  { label: 'Transport DE → SE', amount: '9 900 kr' },
  { label: 'Ursprungskontroll + registreringsbesiktning + registration', amount: '3 000 kr' },
  { label: 'VAT', amount: 'Handled by company' },
]
