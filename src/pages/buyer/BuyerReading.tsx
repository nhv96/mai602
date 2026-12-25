import { isTransparent } from '../../variant'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useModel } from '../../model/ModelProvider'
import { Stepper } from '../../ui/parts'
import { EMPTY_DRAFT, useCheck, type Draft } from './CheckProvider'

/** After this many seconds we tell the user that it is slow, not stuck. */
const SLOW_AFTER_SECONDS = 30

/** Counts the seconds while `running`. Starts from 0 again when `restart` changes. */
function useSeconds(running: boolean, restart: number) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    const start = Date.now()
    setSeconds(0)
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [running, restart])
  return seconds
}

const text = (v: unknown) => (v === undefined || v === null ? '' : String(v))

// Sends the pasted text to the model service, then opens the details page with what it found.
export function BuyerReading() {
  const transparent = isTransparent()
  const navigate = useNavigate()
  const model = useModel()
  const { adText, setDraft, setNotes } = useCheck()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const seconds = useSeconds(!failed, attempt)

  useEffect(() => {
    if (!adText.trim()) {
      navigate('/buyer/paste', { replace: true })
      return
    }
    let alive = true
    setFailed(false)
    model.extractAd(adText).then((ad) => {
      if (!alive) return
      if (!ad) {
        setFailed(true)
        return
      }
      const c = ad.car
      const draft: Draft = {
        ...EMPTY_DRAFT,
        make: text(c.make),
        model_group: text(c.model_group),
        reg_year: text(c.reg_year),
        mileage_km: text(c.mileage_km),
        seller_country: text(c.seller_country),
        asking_price: text(ad.asking_price),
        power_hp: text(c.power_hp),
        fuel: text(c.fuel),
        transmission: text(c.transmission),
      }
      setDraft(draft)
      setNotes({ check: ad.check ?? [], missing: ad.missing ?? [] })
      navigate('/buyer/details', { replace: true })
    })
    return () => {
      alive = false
    }
  }, [adText, attempt, model, navigate, setDraft, setNotes])

  return (
    <div className="page container container-narrow">
      <Stepper current={1} />
      <section className="card reading-card" style={{ margin: 0, maxWidth: 440 }} aria-live="polite">
        {failed ? (
          <>
            <h2>We could not read the ad</h2>
            <p className="muted-lg">The price service did not answer. You can try again or enter the details yourself.</p>
            <p style={{ marginTop: '1rem', display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
              <Link to="/buyer/details?manual=1" className="btn">
                Enter details manually
              </Link>
            </p>
          </>
        ) : (
          <>
            <h2>{transparent ? 'Reading the ad…' : 'Loading…'}</h2>
            {transparent && <p className="muted-lg">Our AI model is picking out the details. This usually takes a few seconds.</p>}
            {/* We cannot know how far the model is, so the bar just keeps moving. */}
            <div className="progress progress-moving" role="progressbar" aria-label={transparent ? 'Reading the ad' : 'Loading'}>
              <div />
            </div>
            <p className="muted" aria-hidden="true">{seconds} s</p>
            {seconds >= SLOW_AFTER_SECONDS && (
              <p className="muted">Still working. A slow model can take a minute or more.</p>
            )}
            <p style={{ marginTop: '1rem' }}>
              <Link to="/buyer/paste" className="link-btn small">
                Cancel – back to the ad text
              </Link>
            </p>
          </>
        )}
      </section>
    </div>
  )
}
