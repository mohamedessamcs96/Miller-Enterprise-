import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView } from 'framer-motion'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import BookCTA from '../components/BookCTA.jsx'
import Icon from '../components/Icon.jsx'
import { Reveal, Stagger } from '../components/Reveal.jsx'
import { item } from '../motion.js'
import { PROJECTS } from '../data/projects.js'
import { MillerMark } from '../components/Logo.jsx'

function CountUp({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to])
  return <span ref={ref}>{v}{suffix}</span>
}

// Beyond Miller: research, Berlin, talks and teaching. Photos live in public/about/.
const MOMENTS = [
  { tag: 'Research', title: 'Autonomous vehicles', img: '/about/autonomous-lab.jpg',
    alt: 'Mohamed explaining an autonomous vehicle to a group of students in a lab',
    text: 'Research on autonomous vehicles at the German International University, and showing students how a self-driving car works, up close in the lab. I also research LLM fine-tuning.' },
  { tag: 'Semester abroad', title: 'Berlin, 2026', img: '/about/berlin.jpg', pos: 'center 27%',
    alt: 'Mohamed in front of the German International University building in Berlin',
    text: 'Selected to represent GIU Cairo for a semester at GIU Berlin, supporting courses in software engineering, web development and computer vision.' },
  { tag: 'Talks', title: 'On stage at AUC', img: '/about/talk-auc.jpg', pos: 'center 30%',
    alt: 'Mohamed giving a talk at the American University in Cairo',
    text: 'Talking to students about building software and AI, at the American University in Cairo.' },
  { tag: 'CS50', title: 'Harvard CS50x educator', img: '/about/cs50.jpg', pos: 'center 40%',
    alt: 'Mohamed holding up a CS50 t-shirt',
    text: "Taught and managed CS50x in Harvard's Arabic program with Egyptian universities, 2015–2021." },
]

const TEACHING = ['GIU Cairo · 2022 – now', 'GIU Berlin · 2026', 'Udacity session lead · 2022 – 2024', 'CS50x, HarvardX · 2015 – 2021']

function Moments() {
  return (
    <Stagger className="moments">
      {MOMENTS.map((m) => (
        <motion.article key={m.title} variants={item} className={`moment ${m.dark ? 'moment-dark' : ''}`}>
          {m.img
            ? <div className="moment-img"><img src={m.img} alt={m.alt} loading="lazy" style={{ objectPosition: m.pos }} /></div>
            : <div className="moment-mark" aria-hidden="true"><MillerMark size={96} color="#E8602C" /><span>Berlin</span></div>}
          <div className="moment-body">
            <p className="eyebrow">{m.tag}</p>
            <h3>{m.title}</h3>
            <p className="muted">{m.text}</p>
          </div>
        </motion.article>
      ))}
    </Stagger>
  )
}

const PAST = [
  'First Day as a Software Engineer',
  'Web scraping for machine learning datasets',
  'Image generation with Stable Diffusion',
  'A language detection model with NLP',
]

const AUDIENCE = [
  ['Non-technical teams', 'Operations, sales, HR and admin teams in companies of 20–300 people.'],
  ['Teams with unused AI tools', 'Companies that bought AI tools but whose people don\'t use them yet.'],
  ['Programs for members', 'Incubators, universities and associations that want their members to build.'],
]

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About Miller" title="Built for teams who don't write code (yet)"
        lead="Most companies want AI but don't have engineers to spare. We don't build it for them: we give their people the skills and tools to build what they need themselves." />

      <section className="container section-tight">
        <Stagger className="grid grid-2">
          <Card className="card-dark"><p className="eyebrow">Vision</p>
            <p className="big-text">Every team in Egypt and the Arab world can build its own software and AI tools, with or without a coding background.</p></Card>
          <Card className="card-dark"><p className="eyebrow">Mission</p>
            <p className="big-text">We work inside client teams, teach them as they build, and leave them able to run, test and grow what they built. From simple to real.</p></Card>
        </Stagger>
      </section>

      {/* About me */}
      <section className="container section founder" id="about-me">
        <Reveal className="founder-photo">
          <img src="/about/mohamed.jpg" alt="Mohamed Essam" className="founder-img" />
        </Reveal>
        <Reveal delay={0.15}>
          <p className="eyebrow">About me</p>
          <h2>Hi, I'm Mohamed Essam.</h2>
          <p className="lead-sm">
            I'm a software engineer and researcher. I build real products, research autonomous vehicles and AI at the
            German International University, and spent a semester in Berlin. Along the way, I've taught people to
            build software for more than ten years.
          </p>
          <p className="lead-sm">
            I started Miller because I kept seeing the same thing: companies want AI, but they don't have engineers to
            spare. I've learned that the people who do the work every day are the best ones to build the tools for it.
            They just need someone to teach them how. That's what Miller does.
          </p>
          <div className="stats">
            <div><strong><CountUp to={5} suffix="+" /></strong><span>Years building software</span></div>
            <div><strong>AV</strong><span>Research in autonomous vehicles</span></div>
            <div><strong>Berlin</strong><span>Semester abroad, 2026</span></div>
          </div>
          <div className="founder-links">
            <a className="link-arrow" href="https://github.com/mohamedessamcs96" target="_blank" rel="noreferrer">GitHub <Icon name="arrow" size={16} /></a>
            <a className="link-arrow" href="https://www.linkedin.com/in/mhmdessam96/" target="_blank" rel="noreferrer">LinkedIn <Icon name="arrow" size={16} /></a>
          </div>
        </Reveal>
      </section>

      <section className="container section-tight" id="projects">
        <Reveal className="section-head">
          <p className="eyebrow">My work</p>
          <h2>Projects I've built</h2>
        </Reveal>
        <div className="grid grid-3">
          {PROJECTS.map((p) => (
            <article key={p.name} className="project">
              <p className="small muted">{p.year} · {p.at}</p>
              <h3>{p.name}</h3>
              <p className="muted">{p.text}</p>
              {p.url && <a className="link-arrow" href={p.url} target="_blank" rel="noreferrer">{new URL(p.url).hostname.replace('www.', '')} <Icon name="arrow" size={16} /></a>}
            </article>
          ))}
        </div>
      </section>

      <section className="container section-tight">
        <Reveal className="section-head">
          <p className="eyebrow">Research, travel and talks</p>
          <h2>Beyond Miller</h2>
        </Reveal>
        <Moments />
        <Reveal className="teaching-line">
          <img src="/about/cs50-staff.jpg" alt="Mohamed in a CS50 staff t-shirt" loading="lazy" />
          <div>
            <p className="eyebrow">Teaching, in short</p>
            <div className="past-list">{TEACHING.map((t) => <span key={t} className="chip">{t}</span>)}</div>
          </div>
        </Reveal>
      </section>

      <section className="container section-tight">
        <Reveal className="section-head"><p className="eyebrow">Past workshops</p></Reveal>
        <Stagger className="past-list">
          {PAST.map((p) => <motion.span key={p} variants={item} className="chip chip-lg">{p}</motion.span>)}
        </Stagger>
      </section>

      <section className="container section">
        <Reveal className="section-head"><p className="eyebrow">Who we work with</p><h2>Teams ready to build</h2></Reveal>
        <Stagger className="grid grid-3">
          {AUDIENCE.map(([t, d]) => <Card key={t}><h3>{t}</h3><p className="muted">{d}</p></Card>)}
        </Stagger>
      </section>
      <BookCTA />
    </>
  )
}
