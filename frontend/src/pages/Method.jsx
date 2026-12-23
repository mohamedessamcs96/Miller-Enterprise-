import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import BookCTA from '../components/BookCTA.jsx'
import Icon from '../components/Icon.jsx'
import { Reveal, Stagger } from '../components/Reveal.jsx'

// Ideas we borrow, written in our own words. We are not affiliated with the authors.
const BOOKS = [
  {
    title: 'Deep Work', author: 'Cal Newport', icon: 'shield',
    idea: 'Real progress comes from long, focused blocks, not from a day of switching between chats and tabs.',
    how: [
      'Every workshop day is built from protected focus blocks with one clear goal each.',
      'Phones away and notifications off while the team builds.',
      'Each session ends by writing down the very next step, so the next block starts fast.',
    ],
  },
  {
    title: 'Atomic Habits', author: 'James Clear', icon: 'check',
    idea: 'Small things done every day beat big plans that never start. Make the good step easy and make progress visible.',
    how: [
      'We break a product into steps small enough to finish in one sitting.',
      "Milson's checklists let your team tick items and see progress at a glance.",
      'We tie the habit to something that already happens, like 20 minutes right after the daily stand-up.',
    ],
  },
  {
    title: 'The Miracle Morning', author: 'Hal Elrod', icon: 'spark',
    idea: 'How you start the day shapes the rest of it. A short, intentional start beats rushing into the inbox.',
    how: [
      'Teams begin each day with a 10-minute plan: what will we build or learn today?',
      'We take the idea of starting on purpose, not the whole routine. Your team keeps what suits them.',
      'The same note feeds the end-of-day review, so nothing gets lost between days.',
    ],
  },
]

const DAY = [
  ['Start on purpose', '10 min', 'Write today\'s one goal and the first step.'],
  ['Focus block', '60 to 90 min', 'Build with the AI agent. No chats, no tabs, one task.'],
  ['Tick it and note the next step', '5 min', 'Mark what is done and leave a note for tomorrow.'],
]

const READ = ['Deep Work, Cal Newport', 'Atomic Habits, James Clear', 'The Miracle Morning, Hal Elrod']

export default function Method() {
  return (
    <>
      <PageHeader eyebrow="How we teach" title="Skills and habits, not just tools"
        lead="Tools change every few months. The way a team works stays. So next to Figma and AI agents, we teach a few working habits from books we trust, so your people keep building after the workshop ends." />

      <section className="container section-tight">
        <Stagger className="grid grid-3">
          {BOOKS.map((b) => (
            <Card key={b.title} className="method-card">
              <span className="card-icon"><Icon name={b.icon} size={26} /></span>
              <p className="eyebrow">{b.author}</p>
              <h3>{b.title}</h3>
              <p className="muted">{b.idea}</p>
              <h4 className="method-sub">How it shows up with us</h4>
              <ul className="method-list">
                {b.how.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </Card>
          ))}
        </Stagger>
      </section>

      <section className="container section">
        <Reveal className="section-head">
          <p className="eyebrow">Together</p>
          <h2>One working day, three habits</h2>
          <p className="muted">This is the rhythm we practise with your team. It is simple on purpose, so it survives a busy week.</p>
        </Reveal>
        <Stagger className="grid grid-3">
          {DAY.map(([t, time, text], i) => (
            <Card key={t} className="method-step">
              <span className="method-num">{i + 1}</span>
              <h3>{t}</h3>
              <p className="small muted">{time}</p>
              <p className="muted">{text}</p>
            </Card>
          ))}
        </Stagger>
      </section>

      <section className="container section-tight">
        <Reveal className="panel method-read">
          <div>
            <p className="eyebrow">Worth reading</p>
            <h3>Read the books yourself</h3>
            <p className="muted">We explain these ideas in our own words and we are not connected to the authors. Their books go much deeper than we can here.</p>
          </div>
          <ul>
            {READ.map((r) => <li key={r}><Icon name="book" size={18} /> {r}</li>)}
          </ul>
        </Reveal>
      </section>

      <BookCTA title="Build the habit of building." />
    </>
  )
}
