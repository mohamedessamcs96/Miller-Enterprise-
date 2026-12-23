import { motion } from 'framer-motion'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import BookCTA from '../components/BookCTA.jsx'
import Icon from '../components/Icon.jsx'
import { ToolLogo } from '../components/ToolLogos.jsx'
import { Reveal, Stagger } from '../components/Reveal.jsx'
import { item } from '../motion.js'

// Ideas we borrow, in our own words. We are not affiliated with the authors.
// The covers are drawn by us (title and author only), not the publishers' artwork.
const FEATURED = [
  {
    title: 'Deep Work', author: 'Cal Newport', tone: 'ink',
    idea: 'Real progress comes from long, focused blocks, not from a day of switching between chats and tabs.',
    how: [
      'Every workshop day is built from protected focus blocks with one clear goal each.',
      'Phones away and notifications off while the team builds.',
      'Each session ends by writing down the very next step, so the next block starts fast.',
    ],
  },
  {
    title: 'Atomic Habits', author: 'James Clear', tone: 'orange',
    idea: 'Small things done every day beat big plans that never start. Make the good step easy and make progress visible.',
    how: [
      'We break a product into steps small enough to finish in one sitting.',
      "Milson's checklists let your team tick items and see progress at a glance.",
      'We tie the habit to something that already happens, like 20 minutes right after the daily stand-up.',
    ],
  },
  {
    title: 'The Miracle Morning', author: 'Hal Elrod', tone: 'cream',
    idea: 'How you start the day shapes the rest of it. A short, intentional start beats rushing into the inbox.',
    how: [
      'Teams begin each day with a 10-minute plan: what will we build or learn today?',
      'We take the idea of starting on purpose, not the whole routine. Your team keeps what suits them.',
      'The same note feeds the end-of-day review, so nothing gets lost between days.',
    ],
  },
]

const SHELF = [
  { group: 'Focus and planning', books: [
    { title: 'Make Time', author: 'Jake Knapp & John Zeratsky', tone: 'sand',
      idea: 'Pick one highlight a day and protect it.', use: 'Each team member names one thing they will finish today.' },
    { title: 'Getting Things Done', author: 'David Allen', tone: 'ink',
      idea: 'Get every task out of your head and decide the next action.', use: 'Ideas go straight onto the team board, each with a next step.' },
  ] },
  { group: 'Building products', books: [
    { title: 'Sprint', author: 'Jake Knapp, with John Zeratsky & Braden Kowitz', tone: 'orange',
      idea: 'Go from a problem to a tested prototype in days, not months.', use: 'The shape of our Build Day and Build Sprint.' },
    { title: 'The Lean Startup', author: 'Eric Ries', tone: 'cream',
      idea: 'Build the smallest version, put it in front of people, learn, repeat.', use: 'Teams ship a small first version and improve it from real use.' },
    { title: "Don't Make Me Think", author: 'Steve Krug', tone: 'sand',
      idea: 'A screen should be obvious. Watch a few people use it and fix what trips them.', use: 'How we review the screens teams design in Figma.' },
  ] },
  { group: 'Learning that lasts', books: [
    { title: 'Make It Stick', author: 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel', tone: 'ink',
      idea: 'We remember what we pull back from memory and practise over time, not what we reread.', use: 'Short recall quizzes and spaced practice between sessions.' },
  ] },
]

const TOOLS = [
  { habit: 'Protect focus', from: 'Deep Work · Make Time', tools: ['Google Calendar', 'Fathom'],
    text: 'Focus blocks live in the calendar like meetings. Fathom takes the meeting notes, so nobody types while they listen. Phones go on Do Not Disturb.' },
  { habit: 'Small steps you can see', from: 'Atomic Habits · Getting Things Done', tools: ['Milson', 'ClickUp', 'Notion'],
    text: 'Milson breaks a product into ticked checklists. ClickUp or Notion holds the team board, so every idea has a next action.' },
  { habit: 'Start the day on purpose', from: 'The Miracle Morning', tools: ['Claude', 'Notion'],
    text: "A 10-minute plan in a shared note. Claude turns yesterday's notes into today's short list." },
  { habit: 'Build and test fast', from: 'Sprint · The Lean Startup · Don\'t Make Me Think', tools: ['Figma', 'Excalidraw', 'Claude', 'Copilot', 'Vercel'],
    text: 'Sketch in Excalidraw, design in Figma, build with AI agents, and put a first version online the same week.' },
  { habit: 'Remember what you learned', from: 'Make It Stick', tools: ['Claude', 'Milson'],
    text: 'Claude quizzes the team on what they built last session. Milson keeps every step and checklist to come back to.' },
]

function Cover({ title, author, tone, size = 'md' }) {
  return (
    <div className={`book book-${tone} book-${size}`} role="img" aria-label={`${title} by ${author}`}>
      <span className="book-spine" aria-hidden="true" />
      <strong>{title}</strong>
      <em>{author}</em>
    </div>
  )
}

export default function Method() {
  return (
    <>
      <PageHeader eyebrow="How we teach" title="Skills and habits, not just tools"
        lead="Tools change every few months. The way a team works stays. So next to Figma and AI agents, we teach working habits from books we trust, and the simple tools that make those habits easy." />

      <section className="container section-tight">
        <Stagger className="grid grid-3">
          {FEATURED.map((b) => (
            <Card key={b.title} className="method-card">
              <Cover title={b.title} author={b.author} tone={b.tone} size="lg" />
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
          <p className="eyebrow">The shelf</p>
          <h2>More books we draw from</h2>
          <p className="muted">Not only habits. How we plan, build and learn comes from a small shelf of books. Each one gave us one idea we use with every team.</p>
        </Reveal>
        {SHELF.map((g) => (
          <div key={g.group} className="shelf-group">
            <h3 className="shelf-title">{g.group}</h3>
            <Stagger className="shelf">
              {g.books.map((b) => (
                <motion.article key={b.title} variants={item} className="shelf-book">
                  <Cover title={b.title} author={b.author} tone={b.tone} />
                  <div>
                    <h4>{b.title}</h4>
                    <p className="small muted">{b.author}</p>
                    <p>{b.idea}</p>
                    <p className="shelf-use"><Icon name="arrow" size={16} /> {b.use}</p>
                  </div>
                </motion.article>
              ))}
            </Stagger>
          </div>
        ))}
      </section>

      <section className="container section-tight">
        <Reveal className="section-head">
          <p className="eyebrow">Tools that make it easy</p>
          <h2>A habit sticks when a tool does the remembering</h2>
          <p className="muted">We keep the list short and mostly free, so a team can start on Monday.</p>
        </Reveal>
        <Stagger className="habit-tools">
          {TOOLS.map((t) => (
            <motion.div key={t.habit} variants={item} className="panel habit-tool">
              <div>
                <h3>{t.habit}</h3>
                <p className="small muted">From {t.from}</p>
              </div>
              <p className="muted">{t.text}</p>
              <div className="habit-logos">
                {t.tools.map((n) => n === 'Milson'
                  ? <span key={n} className="tool"><span className="tool-text">M</span><span className="tool-name">Milson</span></span>
                  : <ToolLogo key={n} name={n} />)}
              </div>
            </motion.div>
          ))}
        </Stagger>
      </section>

      <section className="container section-tight">
        <Reveal className="panel method-read">
          <div>
            <p className="eyebrow">Worth reading</p>
            <h3>Read the books yourself</h3>
            <p className="muted">We explain these ideas in our own words and we are not connected to the authors or publishers. The covers here are our own simple drawings. Their books go much deeper than we can here.</p>
          </div>
          <ul>
            {[...FEATURED, ...SHELF.flatMap((g) => g.books)].map((b) => (
              <li key={b.title}><Icon name="book" size={18} /> {b.title}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <BookCTA title="Build the habit of building." />
    </>
  )
}
