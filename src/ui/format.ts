import { COUNTRY_NAMES } from '../data'

const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')

export const eur = (n: number) => `${group(n)} €`
export const sek = (n: number) => `${group(n)} kr`
export const km = (n: number) => `${group(n)} km`

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const countryName = (code: string) => COUNTRY_NAMES[code] ?? code
