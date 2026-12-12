import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll } from 'framer-motion'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import BookCTA from '../components/BookCTA.jsx'
import { MillerMark } from '../components/Logo.jsx'
import { ToolLogo } from '../components/ToolLogos.jsx'
import { Reveal, Stagger } from '../components/Reveal.jsx'
import { ApiError, Skeleton } from '../components/Status.jsx'
import { useApi } from '../api.js'

/** Builds a smooth path that zig-zags through the centre of every row. */
function measure(container) {
  const rail = container.querySelector('.trip-rail')
  const w = rail.offsetWidth
  const rows = [...container.querySelectorAll('.trip-row')]
  const pts = rows.map((r, i) => ({
    x: i === 0 || i === rows.length - 1 ? w / 2 : i % 2 ? w * 0.3 : w * 0.7,
    y: r.offsetTop + r.offsetHeight / 2,
  }))
  const d = pts.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`
    const prev = pts[i - 1]
    const my = (prev.y + p.y) / 2
    return `${acc} C${prev.x} ${my} ${p.x} ${my} ${p.x} ${p.y}`
  }, '')
  return { w, h: container.offsetHeight, pts, d }
}

function ModuleCard({ m, reached }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`module ${reached ? 'module-reached' : ''}`}>
      <div className="module-head">
        <span className="module-num">{String(m.number).padStart(2, '0')}</span>
        <h3>{m.title}</h3>
      </div>
      <p className="muted">{m.summary}</p>
      {m.tools.length > 0 && (
        <div className="module-tools">{m.tools.map((t) => <ToolLogo key={t} name={t} size={18} />)}</div>
      )}
      <button className="module-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? 'Hide lessons' : `${m.lessons.length} lessons`}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="module-plus">+</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol className="lessons" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            {m.lessons.map((l) => <li key={l}>{l}</li>)}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * The trip to Miller: as you scroll, a ship travels from Earth (your team's
 * idea) past each module to Miller's planet (your team's live product).
 * One hour on Miller is seven years on Earth, and the clock runs as you go.
 */
function Trip({ modules }) {
  const ref = useRef(null)
  const pathRef = useRef(null)
  const [geo, setGeo] = useState(null)
  const [reached, setReached] = useState(0)
  const [minutes, setMinutes] = useState(0)
  const shipX = useMotionValue(0)
  const shipY = useMotionValue(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] })

  useEffect(() => {
    const el = ref.current
    const ro = new ResizeObserver(() => setGeo(measure(el)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [modules])

  const place = (p) => {
    const path = pathRef.current
    if (!path || !geo) return
    const pt = path.getPointAtLength(Math.min(1, Math.max(0, p)) * path.getTotalLength())
    shipX.set(pt.x)
    shipY.set(pt.y)
    setReached(geo.pts.filter((s) => s.y <= pt.y + 4).length)
    setMinutes(Math.round(Math.min(1, Math.max(0, p)) * 60))
  }
  useMotionValueEvent(scrollYProgress, 'change', place)
  useEffect(() => {
    if (!geo) return
    const path = pathRef.current
    const pt = path.getPointAtLength(Math.min(1, Math.max(0, scrollYProgress.get())) * path.getTotalLength())
    shipX.set(pt.x)
    shipY.set(pt.y)
  }, [geo, scrollYProgress, shipX, shipY])

  const rows = [
    { key: 'earth', label: 'Earth', title: "Your team's idea", text: 'A real problem from your own work. No coding background needed.' },
    ...modules.map((m) => ({ key: m.number, module: m })),
    { key: 'miller', label: "Miller's planet", title: "Your team's live product", text: 'Built, tested and launched by your own people. The skills stay with them.' },
  ]

  return (
    <div className="trip" ref={ref}>
      <div className="trip-rail" aria-hidden="true">
        {geo && (
          <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
            <path ref={pathRef} d={geo.d} className="trip-path" />
            <motion.path d={geo.d} className="trip-path-done" style={{ pathLength: scrollYProgress }} />
            {geo.pts.slice(1, -1).map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="9" className={`trip-stop ${reached > i + 1 ? 'trip-stop-on' : ''}`} />
            ))}
            <g transform={`translate(${geo.pts[0].x} ${geo.pts[0].y})`}>
              <circle r="16" className="trip-earth" />
              <path d="M-9 -4c4 1 6-3 10-1s3 6 7 5M-10 5c4-1 6 2 10 0" className="trip-earth-land" />
            </g>
            <motion.g style={{ x: shipX, y: shipY }}>
              <circle r="17" className="trip-ship" />
              <path d="M-7 2h14l-2.5 4h-9zM-3 2v-6h5l2 6" className="trip-ship-icon" />
            </motion.g>
          </svg>
        )}
        {geo && (
          <div className="trip-planet" style={{ left: geo.pts.at(-1).x, top: geo.pts.at(-1).y }}>
            <MillerMark size={64} />
          </div>
        )}
      </div>

      <div className="trip-clock" aria-hidden="true">
        <span><strong>{minutes}</strong> min on Miller</span>
        <span className="trip-eq">=</span>
        <span><strong>{((minutes / 60) * 7).toFixed(1)}</strong> years on Earth</span>
      </div>

      <div className="trip-rows">
        {rows.map((r, i) => (
          <div key={r.key} className={`trip-row ${r.module ? '' : 'trip-row-end'}`}>
            {r.module ? (
              <ModuleCard m={r.module} reached={reached > i} />
            ) : (
              <Reveal className={`trip-end ${r.key === 'miller' && reached >= rows.length ? 'trip-end-on' : ''}`}>
                <p className="eyebrow">{r.label}</p>
                <h3>{r.title}</h3>
                <p className="muted">{r.text}</p>
              </Reveal>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Workshops() {
  const { data, loading, error } = useApi('/workshops/')
  const training = data?.find((w) => w.is_featured)
  const others = data?.filter((w) => !w.is_featured) || []
  const lessons = training?.modules.reduce((n, m) => n + m.lessons.length, 0) || 0

  return (
    <>
      <PageHeader eyebrow="Miller Team Training" title="Train your team to build your company's software"
        lead="Not a course about software. A training where your own non-technical team builds a real solution for your company, step by step, with AI agents doing the heavy lifting." />
      {loading ? <div className="container"><Skeleton /></div> : error ? <div className="container"><ApiError /></div> : (
        <>
          {training && (
            <section className="container section-tight">
              <Stagger className="grid grid-3">
                {[["Who it's for", training.audience], ['Format', training.format], ['Outcome', training.outcome]].map(([k, v]) => (
                  <Card key={k}><p className="eyebrow">{k}</p><p>{v}</p></Card>
                ))}
              </Stagger>
              <Reveal className="section-head trip-head">
                <p className="eyebrow">The trip to Miller · {training.modules.length} stops · {lessons} lessons</p>
                <h2>From your team's first idea to a live product</h2>
                <p className="muted">Scroll to travel. One hour on Miller is seven years on Earth: in weeks, your team covers what used to take years.</p>
              </Reveal>
              <Trip modules={training.modules} />
            </section>
          )}
          <section className="container section">
            <Reveal className="section-head">
              <p className="eyebrow">Other formats</p>
              <h2>Pick the format that fits your team</h2>
            </Reveal>
            <Stagger className="grid grid-3">
              {others.map((w) => (
                <Card key={w.slug}>
                  <h3>{w.name}</h3>
                  <p className="muted">{w.tagline}</p>
                  {w.format && <p className="small"><strong>Format:</strong> {w.format}</p>}
                  {w.slug === 'free-sample' && (w.sample_url
                    ? <a className="link-arrow" href={w.sample_url} target="_blank" rel="noreferrer">Try the free sample</a>
                    : <span className="muted small">Coming soon</span>)}
                </Card>
              ))}
            </Stagger>
          </section>
        </>
      )}
      <BookCTA title="Bring Miller Team Training to your company" />
    </>
  )
}
