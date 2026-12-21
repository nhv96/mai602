import { car } from '../../data'

// The spec lines of the "Your car" card. Each page picks the ones it shows.
export const specs = {
  brand: ['Brand', car.brand],
  model: ['Model', car.model],
  modelShort: ['Model', car.modelShort],
  registration: ['First registration', car.registration],
  mileage: ['Mileage', car.mileage],
  power: ['Power', car.power],
  fuel: ['Fuel', car.fuel],
  gearbox: ['Gearbox', car.gearbox],
  country: ['Country', car.country],
  asking: ['Asking price', car.asking],
  askingBoth: ['Asking price', `${car.asking} (${car.askingKr})`],
} satisfies Record<string, [string, string]>
