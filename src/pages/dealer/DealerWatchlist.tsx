import { Link } from 'react-router'
import { dealerRows } from '../../data'
import { NotYet } from '../../ui/Toast'
import { ResultsTable } from './ResultsTable'
import { SettingsChips } from './Chips'

export function DealerWatchlist() {
  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>Watchlist · 1 car</h1>
          <p className="muted-lg">Updated 15 Dec (model v1.2): range was 17 400 – 22 300 €.</p>
        </div>
        <div className="title-actions">
          <NotYet className="btn">Paste resale prices</NotYet>
          <NotYet className="btn">Export to Excel</NotYet>
          <Link to="/dealer/countries" className="btn btn-primary">Compare countries</Link>
        </div>
      </div>
      <SettingsChips />
      <ResultsTable rows={dealerRows.filter((r) => r.best)} />
      <p className="note-line">
        Margin = resale price − total cost in Sweden − own costs. Click a row for details. Confidence: High = many similar ads and a
        narrow range; Medium = fewer ads or a wider range; Low = rough guide only.
      </p>
    </div>
  )
}
