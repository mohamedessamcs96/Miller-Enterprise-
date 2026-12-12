import { Link } from 'react-router-dom'
import { Reveal } from './Reveal.jsx'
import Icon from './Icon.jsx'

export default function BookCTA({ title = "Let's build your team's first product.", text }) {
  return (
    <section className="container section">
      <Reveal className="cta-panel">
        <div className="cta-glow" aria-hidden="true" />
        <p className="eyebrow">Next step</p>
        <h2>{title}</h2>
        <p className="muted">
          {text || "Book a free 30-minute call. We'll look at your team's work and suggest the first thing worth building."}
        </p>
        <Link to="/book" className="btn btn-orange">
          Book a free call <Icon name="arrow" size={18} />
        </Link>
      </Reveal>
    </section>
  )
}
