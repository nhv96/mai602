// Generated from docs/model-api.yaml (npm run api:types). Do not repeat the fields here.
import type { components } from './api-types'

export type EstimateRequest = components['schemas']['EstimateRequest']
export type Estimate = components['schemas']['Estimate']
export type Fuel = NonNullable<EstimateRequest['fuel']>
export type Transmission = NonNullable<EstimateRequest['transmission']>
export type Confidence = Estimate['confidence']
export type Options = components['schemas']['Options']
export type ExtractedAd = components['schemas']['ExtractedAd']
export type SimilarListing = components['schemas']['SimilarListing']
/** A car as the model's other endpoints take it: only make and model are required. */
export type Car = components['schemas']['Car']
/** The price of one car in one country, from /compare. */
export type CountryPrice = components['schemas']['CountryRow']

/** The car without the country: one car can be priced in many countries. */
export type CarSpec = Omit<EstimateRequest, 'seller_country'>

/**
 * Why there is no price. The service answers every car, so the client decides:
 * a make or model missing from /options is 'unknown_car'; a year or country outside the
 * model's data is 'not_enough_data'. Add a reason here and a text "noEstimate.<reason>" in the language file.
 */
export type NoEstimateReason =
  | 'unknown_car'
  | 'not_enough_data'
  | 'service_error'
  | 'unreachable'
  | 'invalid_response'

export type EstimateResult =
  | { status: 'ok'; estimate: Estimate }
  | { status: 'no_estimate'; reason: NoEstimateReason }

export interface ModelClient {
  source: 'mock' | 'model'
  /** Makes, models, fuels... the model knows, for the form dropdowns. Null when they cannot be loaded. */
  options(): Promise<Options | null>
  /** Never rejects: problems come back as "no_estimate". */
  estimate(request: EstimateRequest): Promise<EstimateResult>
  /** Ads like this one from the model's data. An empty list when there are none or the call fails. */
  similar(car: Car, k?: number): Promise<SimilarListing[]>
  /** The price of the same car in each country (the car's own country is ignored). Null when the call fails. */
  compare(car: Car): Promise<CountryPrice[] | null>
  /** Reads pasted ad text. Never rejects: null means the ad could not be read. */
  extractAd(text: string): Promise<ExtractedAd | null>
}

export const isRetryable = (reason: NoEstimateReason) => reason === 'service_error' || reason === 'unreachable'
