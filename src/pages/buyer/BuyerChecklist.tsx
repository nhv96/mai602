import { checklist } from '../../data'
import { BackLink, Tag } from '../../ui/parts'
import { Link } from 'react-router'

export function BuyerChecklist() {
  return (
    <div className="page container container-narrow">
      <h1>Import checklist: from the seller to Swedish plates</h1>
      <p className="lead-left">A simplified overview for a used car bought in another EU country. Rules change – check each step with the authority named.</p>
      <section className="card">
        <ol className="check-list">
          {checklist.map((c, i) => (
            <li key={c.title}>
              <span className="check-n">{i + 1}</span>
              <div>
                <strong>{c.title}</strong>
                <p>{c.text}</p>
              </div>
              <Tag kind="grey">{c.who}</Tag>
            </li>
          ))}
        </ol>
      </section>
      <section className="notice notice-info" style={{ marginTop: '1.1rem' }}>
        <strong>Outside the EU (e.g. Switzerland)</strong>
        <p>You also declare the car to Tullverket and pay Swedish VAT and, usually, customs duty. Ask Tullverket for the full rules.</p>
      </section>
      <div className="footer-bar">
        <BackLink to="/buyer/cost" />
        <Link to="/buyer/cost" className="btn btn-primary">Back to the total cost</Link>
      </div>
    </div>
  )
}
