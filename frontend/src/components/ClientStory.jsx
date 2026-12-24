import { motion } from 'framer-motion'
import { Reveal } from './Reveal.jsx'
import Icon from './Icon.jsx'
import { ApiError, Skeleton } from './Status.jsx'
import { useApi } from '../api.js'

// Only .com sites are clickable.
const dotCom = (url) => (/^https?:\/\/[^/]+\.com(\/|$)/.test(url || '') ? url : undefined)

/** Solutions that clients' non-technical teams built with Miller's training. */
export default function ClientStories({ eyebrow = 'Our work' }) {
  const { data, loading, error } = useApi('/stories/')
  return (
    <section className="container section">
      <Reveal className="section-head">
        <p className="eyebrow">{eyebrow}</p>
        <h2>Their team built it. <span className="accent-text">We taught them how.</span></h2>
      </Reveal>
      {loading ? <Skeleton count={1} height={320} /> : error ? <ApiError /> : data.map((s) => (
        <Reveal key={s.id} className="story">
          <div className="story-glow" aria-hidden="true" />
          <div className="story-main">
            <div className="story-badges">
              {s.badge && (
                <motion.span className="badge badge-orange" initial={{ scale: 0 }} whileInView={{ scale: 1 }}
                  viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 }}>
                  ★ {s.badge}
                </motion.span>
              )}
              {s.industry && <span className="badge">{s.industry}</span>}
            </div>
            <h3 className="story-client">{s.client}</h3>
            <p className="story-headline">{s.headline}</p>
            <p className="muted">{s.summary}</p>
            <ul className="story-steps">
              {s.how_we_helped.map((h, i) => (
                <motion.li key={h} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12 }}>
                  <span className="story-check"><Icon name="check" size={16} /></span>{h}
                </motion.li>
              ))}
            </ul>
            {dotCom(s.url) && (
              <a className="btn btn-orange btn-sm" href={dotCom(s.url)} target="_blank" rel="noreferrer">
                See what their team built <Icon name="arrow" size={16} />
              </a>
            )}
          </div>
          {s.image && (
            <motion.a className="story-shot" href={dotCom(s.url)} target="_blank" rel="noreferrer"
              initial={{ opacity: 0, y: 40, rotate: 2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, rotate: -1 }}>
              <img src={s.image} alt={`${s.client}: ${s.headline}`} loading="lazy" />
            </motion.a>
          )}
        </Reveal>
      ))}
    </section>
  )
}
