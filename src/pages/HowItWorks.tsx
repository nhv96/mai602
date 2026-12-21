import { useNavigate } from 'react-router'
import { Confidence } from '../ui/parts'

export function HowItWorks() {
  const navigate = useNavigate()
  // Go back to the page the user came from (or to the start page if there is none).
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  return (
    <div className="page container container-narrow">
      <h1>How the price is estimated</h1>
      <p className="lead-left">What the estimate is based on, how accurate it is, and what it cannot tell you.</p>

      <div className="how-grid">
        <div className="stack">
          <section className="card">
            <h3>The data</h3>
            <p>
              About 1.6 million asking prices from used-car ads in 8 countries (DE, NL, IT, AT, BE, CH, ES, FR), collected
              in autumn 2026. Cars first registered 2016–2026.
            </p>
            <p>
              Model version 1.2, data updated 15 Dec 2026. When the model or data change, results you checked before are
              marked "Updated" and the old range is shown next to the new one.
            </p>
          </section>
          <section className="card">
            <h3>The AI model</h3>
            <p>
              A machine-learning model compares your car with similar cars in the data: brand, model, age, mileage, power,
              fuel, gearbox and country. It gives a range that 8 out of 10 similar cars fall inside.
            </p>
          </section>
          <section className="card">
            <h3>How accurate is it?</h3>
            <p>
              Tested on ads the model had never seen, the estimate was on average about 10% from the real asking price –
              about half the error of simply taking the median of similar ads.
            </p>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <h3>What confidence means</h3>
            <ul className="legend">
              <li>
                <Confidence level="high" text="High confidence" />
                <span className="muted">Many similar ads and a narrow range.</span>
              </li>
              <li>
                <Confidence level="medium" text="Medium confidence" />
                <span className="muted">Fewer similar ads or a wider range – compare a few ads yourself.</span>
              </li>
              <li>
                <Confidence level="low" text="Low confidence" />
                <span className="muted">Few similar ads or missing details – treat it as a rough guide only.</span>
              </li>
            </ul>
          </section>
          <section className="card">
            <h3>What it cannot tell you</h3>
            <ul className="bullets">
              <li>Prices are what sellers ask, not what cars sell for.</li>
              <li>No Swedish ads yet, so we cannot show the Swedish price ourselves. Swedish, Norwegian, Danish and Polish data are planned.</li>
              <li>Import costs are simplified estimates, not tax advice.</li>
              <li>Some countries have far fewer ads (Switzerland 480, Germany 9 840), so their ranges are wider and less certain.</li>
              <li>The condition of a specific car can only be checked by seeing it.</li>
            </ul>
          </section>
          <section className="card">
            <h3>Your data</h3>
            <p>
              The ad text you paste is read by our own AI model on our server and deleted after the estimate. We do not
              save your searches.
            </p>
          </section>
        </div>
      </div>

      <div className="footer-bar">
        <button type="button" className="link-btn" onClick={back} style={{ textDecoration: 'none' }}>
          ← Back
        </button>
        <button type="button" className="btn btn-primary" onClick={back}>
          Back to where you were
        </button>
      </div>
    </div>
  )
}
