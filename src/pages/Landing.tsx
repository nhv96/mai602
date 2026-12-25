import { isTransparent } from '../variant'
import { Link } from 'react-router'

export function Landing() {
  const transparent = isTransparent()
  return (
    <div className="page landing">
      <img className="landing-logo" src="/logo.png" alt="autocompAIr logo" width={112} height={112} />
      {transparent && (
        <p>
          <span className="pill">Based on 1.6 million car ads from 8 European countries · autumn 2026</span>
        </p>
      )}
      <h1 className="hero">Is that car abroad really a good deal?</h1>
      <p className="lead">
        Check the fair price of a used car in Germany, the Netherlands and 6 other countries, and see what it costs in
        total to bring it home to Sweden.
      </p>

      <div className="persona-cards">
        <section className="card persona persona-selected">
          <span className="pill">Private buyer · Standard</span>
          <h2>I'm buying a car for myself</h2>
          <ul>
            <li>Step-by-step help</li>
            {transparent && <li>The price explained in plain words</li>}
            <li>Total cost in Sweden, with every fee</li>
            <li>Import checklist</li>
          </ul>
          <Link to="/buyer/paste" className="btn btn-primary btn-block">
            Start as private buyer
          </Link>
        </section>

        <section className="card persona">
          <span className="pill">Car dealer · Premium</span>
          <h2>I'm a car dealer</h2>
          <ul>
            <li>Check many ads at once</li>
            <li>Margin per car in kr</li>
            <li>Compact tables, details on demand</li>
            <li>Export to Excel</li>
            <li>Sourcing tips: where each model is cheapest</li>
          </ul>
          <Link to="/dealer/check" className="btn btn-block">
            Start as car dealer
          </Link>
        </section>
      </div>

      <p className="footnote">
        You can switch mode at any time. Estimates are a guide{transparent && ' based on asking prices in ads'}.{' '}
        {transparent && (
          <Link to="/how-it-works" style={{ fontWeight: 600 }}>
            How is the price estimated?
          </Link>
        )}
      </p>
    </div>
  )
}
