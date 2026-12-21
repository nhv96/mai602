// Text that is not calculated anywhere: the import checklist, and the country names.

export type Level = 'high' | 'medium' | 'low'

// ---------- Import checklist (private buyer) ----------
export const checklist = [
  { title: 'Check the car before you pay', text: 'Ask for the service book and the vehicle history; check the VIN matches the papers.', who: 'You' },
  { title: 'Pay and collect the documents', text: 'Invoice or contract, the foreign registration certificate and, if you have it, the certificate of conformity (COC).', who: 'Seller' },
  { title: 'Transport the car to Sweden', text: 'By truck, or drive it home on temporary export plates.', who: 'Transport company' },
  { title: 'Origin check (ursprungskontroll)', text: 'Proves the car is not stolen and matches its papers.', who: 'Inspection station' },
  { title: 'Registration inspection (registreringsbesiktning)', text: 'Technical check before the car can be registered.', who: 'Inspection station' },
  { title: 'Register the car and get plates', text: 'The car gets a Swedish registration number.', who: 'Transportstyrelsen' },
  { title: 'Insurance and vehicle tax', text: 'Insure the car before you drive it; vehicle tax is billed after registration.', who: 'Insurer, Transportstyrelsen' },
]

// ---------- Countries the model knows (plus Sweden, the reference) ----------
export const COUNTRY_NAMES: Record<string, string> = {
  DE: 'Germany',
  AT: 'Austria',
  NL: 'Netherlands',
  BE: 'Belgium',
  FR: 'France',
  IT: 'Italy',
  ES: 'Spain',
  CH: 'Switzerland',
  SE: 'Sweden',
}
