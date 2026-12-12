import { Link } from 'react-router'

export function Landing() {
  return (
    <div className="page landing">
      <p className="eyebrow">
        <span className="eyebrow-dot" /> Based on 1.6 million ads from 8 European countries · Oct 2026
      </p>
      <h1 className="hero">Is that car abroad really a good deal?</h1>
      <p className="lead">
        ImportCheck estimates a fair price for a used car in Germany, the Netherlands and 6 other countries, and what it
        costs to bring it to Sweden.
      </p>

      <div className="persona-cards">
        <section className="card persona persona-selected">
          <span className="badge badge-blue">Private buyer</span>
          <h2>I'm buying a car for myself</h2>
          <ul>
            <li>Step-by-step help</li>
            <li>Price explained in plain words</li>
            <li>Total cost in Sweden, including fees</li>
            <li>Import checklist</li>
          </ul>
          <Link to="/buyer/paste" className="btn btn-primary btn-block">
            Start as private buyer
          </Link>
        </section>

        <section className="card persona">
          <span className="badge badge-grey">Car dealer</span>
          <h2>I'm a car dealer</h2>
          <ul>
            <li>Check many ads at once</li>
            <li>Margin per car in SEK</li>
            <li>Compact tables, details on demand</li>
            <li>Export to Excel</li>
          </ul>
          <Link to="/dealer/check" className="btn btn-outline btn-block">
            Start as car dealer
          </Link>
        </section>
      </div>

      <p className="footnote center">
        You can switch mode at any time. Estimates are a guide, not a guarantee: they are based on asking prices in ads.
      </p>
    </div>
  )
}
