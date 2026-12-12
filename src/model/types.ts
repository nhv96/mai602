// Generated from docs/model-api.yaml (npm run api:types). Do not repeat the fields here.
import type { components } from './api-types'

export type EstimateRequest = components['schemas']['EstimateRequest']
export type Estimate = components['schemas']['Estimate']
export type Fuel = EstimateRequest['fuel']
export type Transmission = EstimateRequest['transmission']
export type Confidence = Estimate['confidence']

/** The car without the country: one car can be priced in many countries. */
export type CarSpec = Omit<EstimateRequest, 'seller_country'>

/**
 * Why there is no price. How the model reports unknown cars is not decided yet:
 * add a reason here and a text "noEstimate.<reason>" in the language file.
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
  /** Never rejects: problems come back as "no_estimate". */
  estimate(request: EstimateRequest): Promise<EstimateResult>
}

export const isRetryable = (reason: NoEstimateReason) => reason === 'service_error' || reason === 'unreachable'
