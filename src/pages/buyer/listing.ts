import type { SimilarListing } from '../../model/types'
import { capitalize, countryName, eur, km } from '../../ui/format'

/** One similar ad as a line of text. */
export const listingLine = (ad: SimilarListing) =>
  [
    `${capitalize(ad.make)} ${capitalize(ad.model_group)}${ad.version ? ` ${ad.version}` : ''}`,
    ad.reg_year ?? undefined,
    ad.mileage_km !== undefined ? km(ad.mileage_km) : undefined,
    ad.seller_country ? countryName(ad.seller_country) : undefined,
    eur(ad.price_eur),
  ]
    .filter(Boolean)
    .join(' · ')

/** True when the text is only a web link. Links are not supported yet: we read pasted ad text only. */
export const isLink = (text: string) => /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(text)
