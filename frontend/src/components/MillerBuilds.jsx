import { Reveal } from './Reveal.jsx'
import { BUILDS } from '../data/projects.js'

/** Miller's own prototypes, shown after the client story. No links: none has a live .com site. */
export default function MillerBuilds() {
  return (
    <section className="container section-tight">
      <Reveal className="section-head">
        <p className="eyebrow">Also from Miller</p>
        <h2>Products we prototyped</h2>
      </Reveal>
      <div className="grid grid-2">
        {BUILDS.map((b) => (
          <Reveal key={b.name} className="build">
            <img src={b.image} alt={`${b.name}: illustration with sample data`} loading="lazy" />
            <div className="build-body">
              <p className="eyebrow">{b.tag}</p>
              <h3>{b.name}</h3>
              <p className="build-headline">{b.headline}</p>
              <p className="muted">{b.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
