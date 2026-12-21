import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { adText } from '../../data'
import { NotYet } from '../../ui/Toast'
import { BackLink, Stepper } from '../../ui/parts'

// A link is not supported yet. This tiny check is the only logic on the page.
const isLink = (text: string) => /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(text)

export function BuyerPaste() {
  const navigate = useNavigate()
  const [text, setText] = useState(adText)
  const [tried, setTried] = useState(false)
  const linkError = tried && isLink(text)

  const readAd = () => {
    if (isLink(text)) setTried(true)
    else navigate('/buyer/reading')
  }

  // ----- Error: the user pasted a link -----
  if (linkError) {
    return (
      <div className="page container container-narrow">
        <Stepper current={1} />
        <h1>Paste the ad you found</h1>
        <section className="card" style={{ marginTop: '1rem' }}>
          <label className="label" htmlFor="ad" style={{ display: 'none' }}>Ad text</label>
          <textarea id="ad" className="textarea textarea-error" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="notice notice-red" role="alert" style={{ marginTop: '0.9rem' }}>
            <strong>We can't open links yet</strong>
            <p>
              We can't read ad pages directly yet. Open the ad, copy all its text (Ctrl+A, Ctrl+C) and paste it here instead
              – it takes a few seconds.
            </p>
          </div>
        </section>
        <div className="footer-bar">
          <BackLink to="/" />
          <div className="right">
            <Link to="/buyer/details?manual=1" className="link-btn" style={{ textDecoration: 'none' }}>
              Enter details manually
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setText('')
                setTried(false)
              }}
            >
              Clear and paste the text
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page container container-narrow">
      <Stepper current={1} />
      <h1>Paste the ad information</h1>
      <p className="lead-left">
        Open the ad, select all its text (Ctrl+A), copy it (Ctrl+C) and paste it below (Ctrl+V). We read only what you paste.
      </p>

      <div className="grid-main">
        <section className="card">
          <label className="label" htmlFor="ad">Ad text</label>
          <textarea id="ad" className="textarea" value={text} onChange={(e) => setText(e.target.value)} />
          {text.trim() && (
            <div className="notice notice-green" style={{ marginTop: '0.9rem' }}>
              ✓ Looks like a car ad: brand, year, mileage and price found.
            </div>
          )}
          <div className="paste-foot">
            <span>Works with ads in German, Dutch, French, Italian, Spanish and English.</span>
            <NotYet className="link-btn">Have a link instead?</NotYet>
          </div>
        </section>

        <aside className="stack">
          <section className="card card-small card-info">
            <h3>Your recent checks</h3>
            <p>VW Golf 1.5 eTSI · Germany · 15 900 € · checked today</p>
            <Link to="/buyer/result" className="link-btn small">
              Open the result →
            </Link>
          </section>
          <section className="card card-small">
            <h3>How it works</h3>
            <ol className="plain-list">
              <li>We read the car's details from the ad text.</li>
              <li>You check them. You can change anything before we estimate.</li>
              <li>You get a fair price range and the total cost of bringing the car to Sweden.</li>
            </ol>
          </section>
          <section className="card card-small card-info">
            <h3>What happens to your ad text</h3>
            <p>Our own AI model reads it on our server. It is deleted as soon as the estimate is done and never shared.</p>
          </section>
        </aside>
      </div>

      <div className="footer-bar">
        <BackLink to="/" />
        <div className="right">
          <Link to="/buyer/details?manual=1" className="link-btn" style={{ textDecoration: 'none' }}>
            Enter details manually
          </Link>
          <button type="button" className="btn btn-primary" onClick={readAd} disabled={!text.trim()}>
            Read the ad →
          </button>
        </div>
      </div>
    </div>
  )
}
