import { isTransparent } from '../../variant'
import { Link, useNavigate } from 'react-router'
import { capitalize, eur, sek } from '../../ui/format'
import { Confidence, Tag } from '../../ui/parts'
import { useCheck } from '../buyer/CheckProvider'
import { sortByMargin, viewRow, type DealerRow } from './dealerCalc'
import { useDealer } from './DealerProvider'

const NO_ESTIMATE_TEXT: Record<string, string> = {
  unknown_car: 'Car not in our data',
  not_enough_data: 'Outside our data',
  service_error: 'Price service error',
  unreachable: 'Price service not reachable',
  invalid_response: 'Price service error',
}

// Used by the results page and the watchlist. Best margin first.
export function ResultsTable({ rows }: { rows: DealerRow[] }) {
  const navigate = useNavigate()
  const { assumptions } = useCheck()
  const transparent = isTransparent()
  const { settings, setResale } = useDealer()
  const views = sortByMargin(rows.map((row) => ({ row, view: viewRow(row, assumptions, settings) })))
  const bestId = views.find((v) => v.view.margin !== null)?.row.id
  const open = (id: string) => navigate(`/dealer/detail?row=${id}`)

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Car</th>
            <th>Country</th>
            <th className="num">Asking</th>
            <th>{transparent ? 'Fair range' : 'Price'}</th>
            <th>Verdict</th>
            <th className="num">Total (kr)</th>
            <th>Resale (kr)</th>
            <th className="num sorted">Margin (kr) ↓</th>
            {transparent && <th>Confidence</th>}
            <th><span className="sr-only" style={{ position: 'absolute', left: -9999 }}>Open</span></th>
          </tr>
        </thead>
        <tbody>
          {views.map(({ row, view: v }) => (
            <tr
              key={row.id}
              className={v.state === 'loading' ? `row-loading${row.reading ? ' row-reading' : ''}` : `row-click${row.id === bestId ? ' row-best' : ''}`}
              aria-busy={v.state === 'loading' || undefined}
              onClick={v.state === 'loading' ? undefined : () => open(row.id)}
            >
              <td>
                <span className="car-name">
                  {row.reading && <span className="spinner" role="status" aria-label={transparent ? 'Reading this ad' : 'Loading'} />}
                  {v.state === 'loading' ? `Ad ${rows.findIndex((r) => r.id === row.id) + 1}` : v.name}
                </span>
                <span className="car-detail">{v.detail}</span>
                {v.tags.length > 0 && (
                  <span className="tags">
                    {v.tags.map((t) => <Tag key={t} kind="orange">{t}</Tag>)}
                  </span>
                )}
              </td>
              <td>{v.country}</td>
              <td className="num">{v.asking !== null ? eur(v.asking) : '–'}</td>
              <td>
                {v.state === 'loading' && (!transparent ? 'Loading…' : row.reading ? 'Reading…' : 'Waiting…')}
                {v.state === 'incomplete' && <Link to={`/dealer/edit?row=${row.id}`} onClick={(e) => e.stopPropagation()}>Add details</Link>}
                {v.state === 'no_estimate' && NO_ESTIMATE_TEXT[v.reason ?? 'service_error']}
                {v.estimate && (transparent ? `${eur(v.estimate.low)} – ${eur(v.estimate.high)}` : eur(v.estimate.mid))}
              </td>
              <td>
                {v.flag === 'below' && <Tag kind="green">{`${v.diffPct}% below`.replace('-', '−')}</Tag>}
                {v.flag === 'above' && <Tag kind="red">+{v.diffPct}% above</Tag>}
                {v.flag === 'fair' && <Tag kind="grey">Fair</Tag>}
              </td>
              <td className="num">{v.cost ? sek(v.cost.totalSek) : '–'}</td>
              <td onClick={(e) => e.stopPropagation()}>
                <input
                  className={`resale-input${v.resaleLooksWrong ? ' resale-error' : ''}`}
                  value={row.resale}
                  inputMode="numeric"
                  placeholder="kr"
                  onChange={(e) => setResale(row.id, e.target.value)}
                  aria-label={`Resale price for ${capitalize(v.name)}`}
                  aria-invalid={v.resaleLooksWrong ? true : undefined}
                />
                {v.resaleLooksWrong && <span className="cell-error">Missing a zero?</span>}
              </td>
              <td className={`num ${v.margin !== null && v.margin >= 0 ? 'good' : 'bad'}`} style={{ fontWeight: 700 }}>
                {v.margin !== null ? `${v.margin >= 0 ? '+' : '−'}${sek(Math.abs(v.margin))}` : v.resaleLooksWrong ? 'check price' : '–'}
              </td>
              {transparent && <td>{v.estimate ? <Confidence level={v.estimate.confidence} /> : '–'}</td>}
              <td>
                <Link to={`/dealer/detail?row=${row.id}`} className="open-row" aria-label={`Open ${v.name}`} onClick={(e) => e.stopPropagation()}>›</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
