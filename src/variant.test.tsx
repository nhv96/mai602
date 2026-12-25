import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { createMockClient } from './model/mockClient'
import { ModelProvider } from './model/ModelProvider'
import { CheckProvider } from './pages/buyer/CheckProvider'
import { DealerProvider } from './pages/dealer/DealerProvider'

/** Words that only version A may show: they tell the user how sure the price is, or why. */
const TRANSPARENCY = /confidence|range|similar|why this|how it works|how is|1\.6 million|8 out of 10|our AI model|too close|our data/i

// One block without empty lines, so the dealer screen reads it as one ad.
const AD = 'Volkswagen Golf\n15.900 € Brutto\nEZ 05/2020 · 62.400 km · 150 PS · Benzin · Automatik\n80331 München, Deutschland'

function open(path: string) {
  render(
    <ModelProvider client={createMockClient()}>
      <CheckProvider>
        <DealerProvider>
          <MemoryRouter initialEntries={[path]}>
            <App />
          </MemoryRouter>
        </DealerProvider>
      </CheckProvider>
    </ModelProvider>,
  )
  return userEvent.setup()
}

const page = () => document.body.textContent ?? ''
const wait = { timeout: 5000 }
const click = async (user: ReturnType<typeof userEvent.setup>, name: RegExp, role: 'link' | 'button' = 'link') =>
  user.click(await screen.findByRole(role, { name }, wait))

/** The list of countries loads just after the screen, so wait for it. */
async function chooseCountry(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('option', { name: 'Germany' }, wait)
  await user.selectOptions(screen.getByLabelText(/^country/i), 'DE')
}

/** Walks the private buyer journey and returns the text of every screen. */
async function buyerJourney() {
  const user = open('/')
  const seen: Record<string, string> = { landing: page() }
  await click(user, /start as private buyer/i)
  seen.paste = page()
  await user.type(screen.getByLabelText('Ad text'), AD)
  await click(user, /read the ad/i, 'button')
  await screen.findByRole('button', { name: /estimate the price/i }, wait)
  seen.details = page()
  await chooseCountry(user)
  await click(user, /estimate the price/i, 'button')
  await screen.findByRole('link', { name: /see total cost/i }, wait)
  seen.result = page()
  // The menu and the bottom of the page both have this link: use the one at the bottom.
  await user.click(screen.getAllByRole('link', { name: 'Compare countries' }).at(-1)!)
  await screen.findByText(/cheapest:/i, undefined, wait)
  seen.countries = page()
  return seen
}

/** Walks the car dealer journey and returns the text of every screen. */
async function dealerJourney() {
  const user = open('/dealer/check')
  const seen: Record<string, string> = { check: page() }
  await user.type(screen.getByLabelText('Ads'), AD)
  await click(user, /check ad/i, 'button')
  await screen.findByRole('link', { name: /^compare countries$/i }, wait)
  await waitFor(() => expect(page()).toContain('€'), wait)
  seen.results = page()
  await user.click(screen.getByText('Volkswagen Golf'))
  await screen.findByRole('heading', { name: 'Ad detail' }, wait)
  // The demo ad reader never finds the country, so the dealer fills it in.
  seen.incomplete = page()
  await click(user, /edit details/i)
  seen.edit = page()
  await chooseCountry(user)
  await click(user, /save and update/i, 'button')
  await screen.findByRole('button', { name: /add to watchlist/i }, wait)
  seen.detail = page()
  await click(user, /add to watchlist/i, 'button')
  await click(user, /compare countries for this car/i)
  await screen.findByRole('table', undefined, wait)
  seen.countries = page()
  return seen
}

describe('A/B test versions', () => {
  it('A (default) explains the price', async () => {
    const seen = await buyerJourney()
    expect(seen.landing).toMatch(/1\.6 million/)
    expect(seen.result).toMatch(/why this price/i)
    expect(seen.result).toMatch(/confidence/i)
    expect(seen.countries).toMatch(/confidence/i)
  }, 20000)

  it('B shows none of it to a private buyer', async () => {
    sessionStorage.setItem('carcheck.s', '2')
    const seen = await buyerJourney()
    for (const [screenName, text] of Object.entries(seen)) expect(text, screenName).not.toMatch(TRANSPARENCY)
  }, 20000)

  it('B shows none of it to a car dealer', async () => {
    sessionStorage.setItem('carcheck.s', '2')
    const seen = await dealerJourney()
    for (const [screenName, text] of Object.entries(seen)) expect(text, screenName).not.toMatch(TRANSPARENCY)
  }, 20000)

  it('B has no "How it works" page', () => {
    sessionStorage.setItem('carcheck.s', '2')
    open('/how-it-works')
    expect(screen.getByRole('heading', { name: /is that car abroad/i })).toBeInTheDocument()
  })
})
