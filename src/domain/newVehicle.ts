/** A car is "new" for VAT if it is at most 6 months old OR driven at most 6,000 km. */
export const NEW_MAX_KM = 6000
export const NEW_MAX_MONTHS = 6

/** `firstRegistration` is "YYYY-MM". The car is assumed to be bought today. */
export function isNewVehicle(mileageKm: number, firstRegistration: string | undefined, today: Date): boolean {
  if (mileageKm <= NEW_MAX_KM) return true
  if (!firstRegistration) return false
  const [year, month] = firstRegistration.split('-').map(Number)
  // Only the month is known, so the border month counts as new (the more expensive case).
  return (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month) <= NEW_MAX_MONTHS
}

/** True when the model year alone cannot tell whether the car counts as new. */
export function needsFirstRegistration(mileageKm: number, regYear: number, today: Date): boolean {
  if (mileageKm <= NEW_MAX_KM) return false
  const monthsSinceEndOfRegYear = (today.getFullYear() - regYear) * 12 + (today.getMonth() + 1 - 12)
  return monthsSinceEndOfRegYear <= NEW_MAX_MONTHS
}

/** Higher vehicle tax lasts 3 years from first use, for cars first used from June 2022. */
export function mayHaveMalus(regYear: number, today: Date): boolean {
  return regYear >= 2022 && today.getFullYear() - regYear <= 3
}
