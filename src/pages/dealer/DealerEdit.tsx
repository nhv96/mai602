import { isTransparent } from '../../variant'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { CarForm } from '../../ui/CarForm'
import { BackLink } from '../../ui/parts'
import { toRequest, type Draft } from '../buyer/CheckProvider'
import { useDealer } from './DealerProvider'

export function DealerEdit() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { find, saveDetails, rows } = useDealer()
  const id = params.get('row')
  const row = find(id)
  const [draft, setDraft] = useState<Draft | null>(null)
  useEffect(() => {
    if (row && draft === null) setDraft(row.draft)
  }, [row, draft])

  if (!row) return <Navigate to="/dealer/check" replace />
  if (!draft) return null
  const position = rows.findIndex((r) => r.id === id) + 1

  return (
    <div className="page container container-narrow">
      <h1>{position > 0 ? `Edit the details of row ${position}` : 'Edit the details'}</h1>
      <p className="lead-left">Every field can be changed. Fields marked * are needed for an estimate{isTransparent() && '; the others make the price range narrower'}.</p>
      <CarForm draft={draft} setDraft={setDraft} notes={row.notes} />
      <div className="footer-bar">
        <BackLink to={`/dealer/detail?row=${id}`} />
        <button
          type="button"
          className="btn btn-primary"
          disabled={!toRequest(draft)}
          onClick={() => {
            saveDetails(row.id, draft)
            navigate(`/dealer/detail?row=${row.id}`)
          }}
        >
          Save and update the car →
        </button>
      </div>
    </div>
  )
}
