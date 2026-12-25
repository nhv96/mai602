import { isTransparent } from '../../variant'
import { Link, Navigate } from 'react-router'
import { NotYet } from '../../ui/Toast'
import { sek } from '../../ui/format'
import { useCheck } from '../buyer/CheckProvider'
import { sortByMargin, viewRow } from './dealerCalc'
import { SettingsChips } from './Chips'
import { useDealer } from './DealerProvider'
import { ResultsTable } from './ResultsTable'

export function DealerResults() {
  const { rows, watch, settings } = useDealer()
  const { assumptions } = useCheck()
  const transparent = isTransparent()
  if (rows.length === 0) return <Navigate to="/dealer/check" replace />

  const views = sortByMargin(rows.map((row) => ({ row, view: viewRow(row, assumptions, settings) })))
  const best = views.find((v) => v.view.margin !== null)
  const wrong = views.filter((v) => v.view.resaleLooksWrong).length
  const waiting = views.filter((v) => v.view.state === 'loading').length
  const first = views.find((v) => v.view.state === 'ok')

  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>{rows.length} ad{rows.length > 1 ? 's' : ''} checked</h1>
          <p className="muted-lg" role="status">
            {waiting > 0
              ? `${transparent ? 'Reading and pricing' : 'Loading'} ${waiting} ad${waiting > 1 ? 's' : ''}…`
              : best
                ? `Best margin: ${best.view.name}, ${best.view.margin! >= 0 ? '+' : '−'}${sek(Math.abs(best.view.margin!))} after own costs`
                : 'Enter the expected resale price of each car to see the margin.'}
            {wrong > 0 && ` · ${wrong} resale price${wrong > 1 ? 's look' : ' looks'} wrong`}
          </p>
          <p style={{ marginTop: '0.4rem' }}><Link to="/dealer/watchlist" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Watchlist ({watch.length}) →</Link></p>
        </div>
        <div className="title-actions">
          <NotYet className="btn">Paste resale prices</NotYet>
          <NotYet className="btn">Export to Excel</NotYet>
          {first && <Link to={`/dealer/countries?row=${first.row.id}`} className="btn btn-primary">Compare countries</Link>}
        </div>
      </div>
      <SettingsChips />
      <ResultsTable rows={rows} />
      <p className="note-line">
        Margin = resale price − total cost in Sweden − own costs. Prices written in CHF are converted by the ad reader: check them.
        Non-EU import (Switzerland): customs declaration and import VAT through your company, duty assumed 10% (unverified).
        Click a row for details.
        {transparent && ' Confidence: High = many similar ads and a narrow range; Medium = fewer ads or a wider range; Low = rough guide only.'}
      </p>
    </div>
  )
}
