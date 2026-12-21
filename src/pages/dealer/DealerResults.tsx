import { Link } from 'react-router'
import { dealerRows } from '../../data'
import { NotYet } from '../../ui/Toast'
import { ResultsTable } from './ResultsTable'
import { SettingsChips } from './Chips'

export function DealerResults() {
  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>3 ads checked</h1>
          <p className="muted-lg">Best margin: Volkswagen Golf, +19 200 kr after own costs · 1 resale price looks wrong</p>
          <p className="muted-lg">Sourcing tip: this Corolla Hybrid is about 9% cheaper in NL than in DE.</p>
          <p style={{ marginTop: '0.4rem' }}><Link to="/dealer/watchlist" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Watchlist (1) →</Link></p>
        </div>
        <div className="title-actions">
          <NotYet className="btn">Paste resale prices</NotYet>
          <NotYet className="btn">Export to Excel</NotYet>
          <Link to="/dealer/countries" className="btn btn-primary">Compare countries</Link>
        </div>
      </div>
      <SettingsChips />
      <ResultsTable rows={dealerRows} />
      <p className="note-line">
        Margin = resale price − total cost in Sweden − own costs. BMW: price converted from CHF (check it); non-EU import – customs
        declaration and import VAT through your company, duty 0% only with proof of EU origin. Click a row for details. Confidence:
        High = many similar ads and a narrow range; Medium = fewer ads or a wider range; Low = rough guide only.
      </p>
    </div>
  )
}
