import { isTransparent } from '../../variant'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useModel } from '../../model/ModelProvider'
import { CarForm } from '../../ui/CarForm'
import { BackLink, Stepper } from '../../ui/parts'
import { toAnswer, toRequest, useCheck } from './CheckProvider'

export function BuyerDetails() {
  const transparent = isTransparent()
  const [params] = useSearchParams()
  const manual = params.get('manual') === '1'
  const navigate = useNavigate()
  const model = useModel()
  const { draft, setDraft, notes, setAnswer } = useCheck()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const request = toRequest(draft)

  const estimate = async () => {
    if (!request || busy) return
    setBusy(true)
    setProblem(null)
    const result = await model.estimate(request)
    setBusy(false)
    setAnswer(toAnswer(draft, request, result))
    if (result.status === 'ok') navigate('/buyer/result')
    else if (result.reason === 'unknown_car' || result.reason === 'not_enough_data') navigate('/buyer/no-estimate')
    else setProblem(result.reason)
  }

  return (
    <div className="page container container-narrow">
      <Stepper current={2} />
      <h1>{manual ? 'Enter the car details' : 'Check what we read from the ad'}</h1>
      <p className="lead-left">Every field can be changed. Fields marked * are needed for an estimate{transparent && '; the others make the price range narrower'}.</p>

      <CarForm draft={draft} setDraft={setDraft} notes={notes} manual={manual} />

      {problem && (
        <section className="notice notice-red" role="alert" style={{ marginTop: '1.1rem' }}>
          <strong>We could not get a price right now</strong>
          <p>The price service did not give a usable answer ({problem.replace('_', ' ')}). Please try again in a moment.</p>
        </section>
      )}

      <div className="footer-bar">
        <BackLink to="/buyer/paste" />
        <button type="button" className="btn btn-primary" disabled={!request || busy} onClick={estimate}>
          {busy ? 'Estimating…' : 'Estimate the price →'}
        </button>
      </div>
    </div>
  )
}
