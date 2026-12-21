import { dealerChips } from '../../data'
import { NotYet } from '../../ui/Toast'

export function SettingsChips() {
  return (
    <div className="chips">
      <span>Settings:</span>
      {dealerChips.map((c) => (
        <span key={c} className="chip">{c}</span>
      ))}
      <NotYet className="link-btn small">Edit settings</NotYet>
    </div>
  )
}
