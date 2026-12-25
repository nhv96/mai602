import { isTransparent } from '../../variant'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { NotYet } from '../../ui/Toast'
import { eur } from '../../ui/format'
import { SettingsChips } from './Chips'
import { useDealer } from './DealerProvider'
import { ResultsTable } from './ResultsTable'

export function DealerWatchlist() {
  const transparent = isTransparent()
  const { watch, refreshWatch } = useDealer()

  // Ask for today's prices when the page opens.
  useEffect(() => {
    refreshWatch()
  }, [refreshWatch])

  const withRange = watch.find((r) => r.saved)
  const first = watch[0]

  return (
    <div className="page container">
      <div className="title-row">
        <div>
          <h1>Watchlist · {watch.length} car{watch.length === 1 ? '' : 's'}</h1>
          <p className="muted-lg">
            {watch.length === 0
              ? 'Cars you add with "Add to watchlist" on the ad detail page are kept here, in this browser.'
              : `Prices are asked again each time you open this page.${transparent && withRange?.saved ? ` The first car's range was ${eur(withRange.saved.low)} – ${eur(withRange.saved.high)} when saved.` : ''}`}
          </p>
        </div>
        <div className="title-actions">
          <NotYet className="btn">Paste resale prices</NotYet>
          <NotYet className="btn">Export to Excel</NotYet>
          {first && <Link to={`/dealer/countries?row=${first.id}`} className="btn btn-primary">Compare countries</Link>}
        </div>
      </div>
      <SettingsChips />
      <ResultsTable rows={watch} />
      <p className="note-line">
        Margin = resale price − total cost in Sweden − own costs. Click a row for details.
        {transparent && ' Confidence: High = many similar ads and a narrow range; Medium = fewer ads or a wider range; Low = rough guide only.'}
      </p>
    </div>
  )
}
