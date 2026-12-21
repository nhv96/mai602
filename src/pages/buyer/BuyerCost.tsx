import { Link, Navigate } from 'react-router'
import type { CostLineKey, LandedCost } from '../../domain/landedCost'
import { mayHaveMalus } from '../../domain/newVehicle'
import { countryName, eur, sek } from '../../ui/format'
import { BackLink, CarCard, Stepper } from '../../ui/parts'
import { CostLines, VAT_NOTES } from './CostLines'
import { useCheck } from './CheckProvider'
import { isImportCountry, privateCost } from './buyerCost'
import { specsOf } from './carSpecs'

export function BuyerCost() {
  const { answer, assumptions, swedishPrice, setSwedishPrice } = useCheck()

  if (!answer || answer.result.status !== 'ok') return <Navigate to="/buyer/paste" replace />
  const { request, askingEur } = answer
  const country = request.seller_country
  if (askingEur === null || !isImportCountry(country)) {
    return (
      <div className="page container container-narrow">
        <Stepper current={4} />
        <h1>What it costs to bring this car to Sweden</h1>
        <section className="notice notice-info" style={{ marginTop: '1rem' }}>
          <strong>{askingEur === null ? 'We need the asking price' : `We have no costs for ${countryName(country)}`}</strong>
          <p>
            {askingEur === null
              ? 'Add the price from the ad on the details page to see the total cost.'
              : 'We calculate costs for the 8 countries in our data.'}
          </p>
        </section>
        <div className="footer-bar">
          <BackLink to="/buyer/result" />
          <Link to="/buyer/details" className="btn btn-primary">Edit details</Link>
        </div>
      </div>
    )
  }

  const cost: LandedCost = privateCost(answer, country, askingEur, assumptions)
  const sellerVat = cost.warnings.includes('sellerVatAdded')
  const total = Math.round(cost.totalSek)
  const seTotal = Number(swedishPrice.replace(/\s/g, ''))
  const saving = seTotal > 0 ? seTotal - total : null

  const note = (key: CostLineKey): string => {
    switch (key) {
      case 'carPrice':
        return `${eur(askingEur)} at ${assumptions.sekPerEur.toFixed(2)} kr per € (fixed rate)${sellerVat ? ' · the seller\'s VAT was added, because the price had none' : ''}`
      case 'transport':
        return '' // CostLines writes this one
      case 'duty':
        return `${assumptions.dutyPct}% of price + transport (unverified). Cars made in the EU can be duty-free with a proof of origin.`
      case 'vat':
        return VAT_NOTES[cost.vatCase]
      case 'originCheck':
        return 'Check that the car is not stolen and matches its papers'
      case 'inspection':
        return 'Inspection before the car can be registered (example value)'
      case 'plates':
        return 'Fee to Transportstyrelsen and Swedish number plates'
    }
  }

  return (
    <div className="page container container-narrow">
      <Stepper current={4} />
      <h1>What it costs to bring this car to Sweden</h1>
      <p className="lead-left">Change any value to use your own numbers, e.g. a real transport quote.</p>
      <CarCard
        sub="From the ad you checked"
        specs={specsOf(request, askingEur)}
        action={<Link to="/buyer/details" className="btn">Edit details</Link>}
      />

      <div className="grid-main" style={{ gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)' }}>
        <div className="stack">
          <section className="card">
            <CostLines cost={cost} country={country} note={note} zeroVatNote={VAT_NOTES[cost.vatCase]} />
            <div className="total">
              <span>Total in Sweden (estimate)</span>
              <span className="total-amount">{sek(total)}</span>
            </div>
          </section>
          {mayHaveMalus(request.reg_year, new Date()) && (
            <section className="notice notice-warn">
              <strong>Higher vehicle tax may apply</strong>
              <p>Cars first used from June 2022 can pay a higher vehicle tax (malus) for 3 years if they have high emissions. We have no emission data, so check with Transportstyrelsen.</p>
            </section>
          )}
          <section className="notice notice-info">
            <strong>Buying from outside the EU, e.g. Switzerland?</strong>
            <p>
              Swedish VAT (25%) is added, and usually 10% customs duty. Cars made in the EU can be duty-free with a proof of
              origin. See the import checklist and Tullverket.
            </p>
          </section>
          <p className="footnote" style={{ margin: 0 }}>
            All costs are estimates. Check the rules with Transportstyrelsen, Skatteverket and Tullverket before you buy.
          </p>
        </div>

        <aside className="stack">
          <section className="card card-small">
            <h3>Cheaper than buying in Sweden?</h3>
            <p className="muted">Enter the price of a similar car you have seen in Sweden, e.g. on Blocket.</p>
            <label className="label" htmlFor="se-price" style={{ marginTop: '0.8rem' }}>Price in Sweden</label>
            <div className="input-wrap">
              <input id="se-price" className="input" inputMode="numeric" value={swedishPrice} onChange={(e) => setSwedishPrice(e.target.value)} />
              <span className="unit">kr</span>
            </div>
            {saving !== null && (
              <div className="save-box">
                <strong>
                  {saving >= 0 ? `You save about ${sek(saving)}` : `Importing costs about ${sek(-saving)} more`}
                </strong>
                <span>{sek(seTotal)} in Sweden − {sek(total)} total import cost</span>
              </div>
            )}
          </section>
          <section className="card card-small">
            <h3>What do I need to do?</h3>
            <p className="muted" style={{ marginBottom: '0.8rem' }}>7 steps from paying the seller to Swedish plates.</p>
            <Link to="/buyer/checklist" className="btn btn-block">Open the import checklist</Link>
          </section>
        </aside>
      </div>

      <div className="footer-bar">
        <BackLink to="/buyer/result" />
        <Link to="/buyer/countries" className="btn btn-primary">Is it cheaper in another country? →</Link>
      </div>
    </div>
  )
}
