import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { readingSteps } from '../../data'
import { Stepper } from '../../ui/parts'

// Pretends to read the ad: the fields are ticked one by one, then the next page opens.
export function BuyerReading() {
  const navigate = useNavigate()
  const [done, setDone] = useState(0)
  const total = readingSteps.length

  useEffect(() => {
    if (done >= total) {
      const t = setTimeout(() => navigate('/buyer/details'), 700)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setDone((d) => d + 1), 800)
    return () => clearTimeout(t)
  }, [done, total, navigate])

  return (
    <div className="page container">
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <Stepper current={1} />
        <section className="card reading-card" style={{ margin: 0, maxWidth: 440 }} aria-live="polite">
          <h2>Reading the ad…</h2>
          <p className="muted-lg">Our AI model is picking out the details. This usually takes a few seconds.</p>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((done + 0.5) / (total + 0.5)) * 100)}>
            <div style={{ width: `${Math.min(100, ((done + 0.5) / (total + 0.5)) * 100)}%` }} />
          </div>
          <ul className="read-list">
            {readingSteps.map((s, i) => (
              <li key={s.label} className={i < done ? 'done' : ''}>
                <span>{s.label}</span>
                <span>{i < done ? s.value : i === done ? 'reading…' : ''}</span>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: '1rem' }}>
            <Link to="/buyer/paste" className="link-btn small">
              Cancel – back to the ad text
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}
