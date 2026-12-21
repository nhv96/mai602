import { Link } from 'react-router'
import { DEFAULT_ASSUMPTIONS } from '../../domain/assumptions'
import { sek } from '../../ui/format'
import { useCheck } from '../buyer/CheckProvider'
import { useDealer } from './DealerProvider'

export function SettingsChips() {
  const { settings } = useDealer()
  const { assumptions } = useCheck()
  const ownRates = JSON.stringify(assumptions.transportSek) !== JSON.stringify(DEFAULT_ASSUMPTIONS.transportSek)
  const chips = [
    settings.scheme === 'margin' ? 'VAT-registered · margin scheme' : 'VAT-registered · deductible VAT',
    ownRates ? 'Transport: your own rates' : 'Transport: example rates',
    `Own costs ${sek(settings.ownCostsSek)}`,
    `1 € = ${assumptions.sekPerEur.toFixed(2)} kr`,
  ]
  return (
    <div className="chips">
      <span>Settings:</span>
      {chips.map((c) => (
        <span key={c} className="chip">{c}</span>
      ))}
      <Link to="/dealer/check" className="link-btn small">Edit settings</Link>
    </div>
  )
}
