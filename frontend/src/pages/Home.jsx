import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useInView } from 'framer-motion'
import MillerScene from '../components/MillerScene.jsx'
import MillerSince from '../components/MillerSince.jsx'
import MillerAvatar from '../components/MillerAvatar.jsx'
import ToolStrip from '../components/ToolLogos.jsx'
import { MillerMark } from '../components/Logo.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import BookCTA from '../components/BookCTA.jsx'
import ClientStories from '../components/ClientStory.jsx'
import MillerBuilds from '../components/MillerBuilds.jsx'
import { Reveal, Stagger, WordsIn } from '../components/Reveal.jsx'
import { item } from '../motion.js'
import { ApiError, Skeleton } from '../components/Status.jsx'
import { useApi } from '../api.js'

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
        <motion.p className="eyebrow" initial={{ opacity: 0, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, letterSpacing: '0.22em' }} transition={{ duration: 1.2 }}>
          Workshops · Training · Consulting
        </motion.p>
        <h1 className="hero-title">
          <WordsIn text="Non-technical teams" delay={0.2} />
          <br />
          <WordsIn text="building their own solutions." delay={0.45} className="accent-text" />
        </h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}>
          We don't build it for you. Miller teaches your team to build its own software and AI solutions, through
          hands-on workshops, training and consulting. In weeks, not months.
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.7 }}>
          <Link to="/book" className="btn btn-orange">Book a free call <Icon name="arrow" size={18} /></Link>
          <Link to="/milson" className="btn btn-ghost">Build with Milson</Link>
        </motion.div>
        </div>
        <motion.div className="hero-avatar" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <MillerAvatar size={320} showStatus={false} />
          <Link to="/milson" className="hero-bubble">
            You're on Miller now. I'm Milson. Let's build it <Icon name="arrow" size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}


/** One hour on planet Miller = seven years on Earth, shown as a clock and a counter. */
function MillerIdea() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-120px' })
  const [minutes, setMinutes] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, 60, { duration: 3.2, ease: 'easeInOut', onUpdate: (v) => setMinutes(v) })
    return () => controls.stop()
  }, [inView])

  const years = (minutes / 60) * 7
  return (
    <section className="container section" ref={ref}>
      <div className="idea-panel">
        <div className="idea-copy">
          <p className="eyebrow">What is Miller?</p>
          <h2>Miller is an imaginary planet where one hour is seven years on Earth.</h2>
          <p className="muted">
            That's the idea behind everything we do. On Miller, time moves differently: with the right training and AI,
            your team covers in weeks what used to take years. We work inside your team, teach your people as they
            build, and leave them able to run, test and grow what they built. Welcome to Miller.
          </p>
        </div>
        <div className="idea-clocks">
          <div className="clock">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" className="clock-face" />
              <circle cx="60" cy="60" r="54" className="clock-progress"
                style={{ strokeDashoffset: 339.3 * (1 - minutes / 60) }} />
              <line x1="60" y1="60" x2="60" y2="18" className="clock-hand"
                style={{ transform: `rotate(${minutes * 6}deg)`, transformOrigin: '60px 60px' }} />
              <circle cx="60" cy="60" r="4" fill="#E8602C" />
            </svg>
            <p className="clock-value">{Math.round(minutes)}<small> min</small></p>
            <p className="muted small">on Miller</p>
          </div>
          <span className="equals">=</span>
          <div className="clock">
            <div className="years">{years.toFixed(1)}</div>
            <p className="clock-value">years</p>
            <p className="muted small">on Earth</p>
          </div>
        </div>
        <MillerScene />
        <MillerSince />
      </div>
    </section>
  )
}

const TEACH = [
  ['We teach', 'Workshops and training on your real problems, in Egyptian Arabic or English.'],
  ['Your team builds', 'Your people write the stories, design the screens and build with AI agents themselves.'],
  ['We review and guide', 'Consulting, code reviews and help whenever the team gets stuck.'],
  ['You own it all', 'The app, the code and, most of all, the skills stay with your team.'],
]

/** The core idea: Miller enables teams, it does not build for them. */
const EARTH_VS_MILLER = [
  ['Who builds your software', 'An outside agency or freelancers', 'Your own team'],
  ['Coding background', 'Engineers only', 'Not needed'],
  ['How long it takes', 'Months', 'Weeks'],
  ['When something needs to change', 'You call the agency and wait', 'Your team changes it itself'],
  ['AI', 'Something to fear, or to ignore', "Your team's everyday tool"],
  ['What you keep', 'An app you depend on others for', 'The app, the code and the skills'],
]

/** Why Miller is different from anyone on Earth. */
function EarthVsMiller() {
  return (
    <section className="container section">
      <Reveal className="section-head">
        <p className="eyebrow">Why Miller is different</p>
        <h2>Different from anyone on Earth</h2>
        <p className="muted">On Earth, companies pay someone else to build their software. On Miller, your own team builds it.</p>
      </Reveal>
      <div className="versus">
        <div className="versus-head" aria-hidden="true">
          <span />
          <span className="versus-earth-label">On Earth</span>
          <span className="versus-miller-label"><MillerMark size={22} /> On Miller</span>
        </div>
        <Stagger className="versus-rows">
          {EARTH_VS_MILLER.map(([topic, earth, miller]) => (
            <motion.div key={topic} variants={item} className="versus-row">
              <span className="versus-topic">{topic}</span>
              <span className="versus-earth"><em>On Earth:</em> {earth}</span>
              <span className="versus-miller"><em>On Miller:</em> {miller}</span>
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

const MEET = [
  ['Milson, your build guide', 'Milson walks your team through 7 steps: requirements, UI design in Figma, plan, architecture, building with Claude, Codex or Copilot, testing with CodeRabbit, and deploying. Free and paid tools at every step.', '/milson', 'Start with Milson'],
  ['The trip to Miller', "Follow Miller's ship from Earth, past every training module, to Miller's planet.", '/workshops', 'Take the trip'],
  ['Our logo', 'Milson is also the Miller Enterprise logo, at the top of every page.', '/', null],
]

/** The character: who Miller is, where it lives and where you meet it. */
function MeetMiller() {
  return (
    <section className="container section meet">
      <Reveal className="meet-avatar">
        <MillerAvatar size={260} showStatus={false} />
      </Reveal>
      <div>
        <Reveal className="section-head">
          <p className="eyebrow">Meet Milson</p>
          <h2>Your guide on planet Miller</h2>
          <p className="muted">
            Milson lives on planet Miller and guides every team that lands there, from the first idea to software that's online. The ball is the planet, the flame is
            the spark of your team's idea, and the <code>&lt; &gt;</code> is the code your team will write.
          </p>
        </Reveal>
        <Stagger className="meet-list">
          {MEET.map(([title, text, to, cta]) => (
            <motion.div key={title} variants={item} className="meet-item">
              <h3>{title}</h3>
              <p className="muted">{text}</p>
              {cta && <Link to={to} className="link-arrow">{cta} <Icon name="arrow" size={16} /></Link>}
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

function WeTeach() {
  return (
    <section className="container section">
      <div className="teach">
        <Reveal className="teach-copy">
          <p className="eyebrow">How Miller works</p>
          <h2>Not a software agency. <span className="accent-text">A teacher for your team.</span></h2>
          <p className="muted">
            Agencies build an app and leave. When something breaks or needs to change, you call them again. Miller works
            the other way round: we train your people, with no coding background needed, until they can build, test, launch
            and improve their own solutions. Then we step back.
          </p>
        </Reveal>
        <Stagger className="teach-steps">
          {TEACH.map(([t, d], i) => (
            <motion.div key={t} variants={item} className="teach-step">
              <span className="teach-num">0{i + 1}</span>
              <div><h3>{t}</h3><p className="muted">{d}</p></div>
            </motion.div>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

function ServicesPreview() {
  const { data, loading, error } = useApi('/services/')
  return (
    <section className="container section">
      <Reveal className="section-head">
        <p className="eyebrow">What we do</p>
        <h2>Your team learns the whole journey</h2>
        <p className="muted">From idea to a tested, live product. At every step, your people do the work and learn to do it on their own.</p>
      </Reveal>
      {loading ? <Skeleton count={4} /> : error ? <ApiError /> : (
        <Stagger className="grid grid-4">
          {data.slice(0, 4).map((s, i) => (
            <Card key={s.slug}>
              <div className="card-icon"><Icon name={s.icon} /></div>
              <span className="card-num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p className="muted">{s.summary}</p>
            </Card>
          ))}
        </Stagger>
      )}
      <Reveal className="center" delay={0.2}>
        <Link to="/services" className="link-arrow">All services and examples <Icon name="arrow" size={16} /></Link>
      </Reveal>
    </section>
  )
}


function Ladder() {
  const { data, loading, error } = useApi('/offers/')
  return (
    <section className="container section">
      <Reveal className="section-head">
        <p className="eyebrow">Working together</p>
        <h2>Start free, then grow together</h2>
        <p className="muted">Each step builds trust and leads to the next. You only pay when you've seen the value.</p>
      </Reveal>
      {loading ? <Skeleton count={5} height={70} /> : error ? <ApiError /> : (
        <Stagger className="ladder">
          {data.map((o, i) => (
            <motion.div key={o.id} variants={item} className="ladder-row" whileHover={{ x: 8 }}>
              <span className="ladder-step">{i + 1}</span>
              <div>
                <h3>{o.name}</h3>
                <p className="muted">{o.description}</p>
              </div>
              <span className={`price ${o.price === 'Free' ? 'price-free' : ''}`}>
                {o.price}{o.unit && o.price !== 'Free' ? <small> / {o.unit}</small> : null}
              </span>
            </motion.div>
          ))}
        </Stagger>
      )}
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <ToolStrip />
      <MillerIdea />
      <EarthVsMiller />
      <WeTeach />
      <MeetMiller />
      <ClientStories eyebrow="Our work" />
      <MillerBuilds />
      <ServicesPreview />
      <Ladder />
      <BookCTA />
    </>
  )
}
