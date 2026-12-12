export const IMPORT_COUNTRIES = ['DE', 'NL', 'IT', 'AT', 'ES', 'BE', 'CH', 'FR'] as const
export type ImportCountry = (typeof IMPORT_COUNTRIES)[number]

/** Sweden is the comparison price, never an import option. */
export const REFERENCE_COUNTRY = 'SE'

export const isEuCountry = (country: ImportCountry) => country !== 'CH'
