import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import MillerAvatar from '../components/MillerAvatar.jsx'
import Typed from '../components/Typed.jsx'
import Icon from '../components/Icon.jsx'
import { ToolLogo } from '../components/ToolLogos.jsx'
import { API_BASE, api } from '../api.js'
import { useAuth } from '../auth.js'

const STEP_NAMES = ['Requirements', 'UI design', 'Plan', 'Architecture', 'Build with AI', 'Test & review', 'Deploy']

/** Milson on the left: the character, and what it is saying right now. */
function MilsonSide({ say }) {
  const [typing, setTyping] = useState(true)
  const [shown, setShown] = useState(say)
  // A new line to say: start typing again (state compare, no effect needed).
  if (shown !== say) {
    setShown(say)
    setTyping(true)
  }
  return (
    <aside className="chat-side milson-side">
      <p className="eyebrow">Milson · your build guide</p>
      <MillerAvatar mood={typing ? 'speaking' : 'idle'} size={220} />
      <motion.div key={say} className="milson-say" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Typed key={say} text={say} onDone={() => setTyping(false)} />
      </motion.div>
      <p className="muted small chat-note">Please don't paste private data such as customer names, phone numbers or passwords.</p>
    </aside>
  )
}

const CHOICES = {
  stack: [['django', 'Django', 'Best for internal tools'], ['nextjs', 'Next.js', 'If your team knows JavaScript']],
  host: [['pythonanywhere', 'PythonAnywhere', 'Free for Django'], ['vercel', 'Vercel', 'Free for non-commercial'], ['railway', 'Railway', 'Pay as you go']],
  budget: [['free', 'Free tools only', ''], ['paid', 'Paid is fine', '']],
}

function Pills({ name, value, onChange }) {
  return (
    <div className="pill-group">
      {CHOICES[name].map(([v, label, hint]) => (
        <label key={v} className={`pill ${value === v ? 'pill-on' : ''}`} title={hint}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
          {value === v && <motion.span layoutId={`milson-${name}`} className="pill-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span>{label}</span>
        </label>
      ))}
    </div>
  )
}

/* ---------- Chat: Milson asks, the team answers ---------- */

const SESSION_KEY = 'milson-session'
const loadSession = () => {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || {} } catch { return {} }
}
const saveSession = (s) => localStorage.setItem(SESSION_KEY, JSON.stringify(s))

const WHERE = [
  { label: 'Just an idea', value: 'idea' },
  { label: 'Already started', value: 'started' },
  { label: "I'm stuck", value: 'stuck' },
]
const STEP_CHIPS = STEP_NAMES.map((name, i) => ({ label: `${i + 1}. ${name}`, value: i + 1 }))

const EXAMPLES = [
  'A food delivery app like Talabat',
  'Live ship tracking for our shipping company',
  'Stock and orders for our 3 shops',
  'Homework and grades for our school',
].map((x) => ({ label: x, value: 'example', idea: x }))

/** Always the same first words: why Milson is not just another AI agent. */
const WHY = "Hi, I'm Milson. I'm not like other AI agents. Most agents jump straight into writing code, and you end up with an app nobody planned, tested or can fix. I work the way real software teams work: first I find out where you are today, then I walk your team through the 7 engineering steps in order: requirements, UI design, plan, architecture, build with AI agents, test and review, and deploy. Every step ends with something you can check, so nothing gets skipped and you always know what's next."

const ASK_IDEA = "So, what's your idea? One sentence is enough, in English or Arabic. For example: a food delivery app like Talabat."

const manifestUrl = (id) => `${API_BASE}/milson/projects/${id}/manifest/`

/** A small picture of the full plan window: what the team opens next. */
function PlanPreview({ project, locked }) {
  const [one, two, three] = project.guide.steps
  return (
    <div className="window" aria-label={`Preview of the plan for ${project.name}`}>
      <div className="window-bar"><i /><i /><i /><span>Milson · {project.name}</span></div>
      <div className="window-body">
        <ol className="window-steps">
          {STEP_NAMES.map((n, i) => <li key={n} className={i === 0 ? 'now' : ''}><span>{i + 1}</span><em>{n}</em></li>)}
        </ol>
        <p className="window-title">1. Requirements</p>
        {one.output.stories.slice(0, 2).map((st) => (
          <div key={st.id} className="window-card"><b>{st.id}</b> {st.story}</div>
        ))}
        <div className={locked ? 'window-locked' : ''}>
          <p className="window-title">2. Screens to draw</p>
          <div className="window-screens">
            {two.output.screens.slice(0, 4).map((sc) => <span key={sc.name}><i />{sc.name}</span>)}
          </div>
          <p className="window-title">3. First sprint</p>
          {three.output.tickets.filter((t) => t.sprint === 1).slice(0, 3).map((t) => (
            <div key={t.id} className="window-card window-ticket"><b>{t.id}</b> {t.title}</div>
          ))}
        </div>
        {locked && (
          <div className="window-lock">
            <Icon name="lock" size={22} />
            <strong>Steps 2 to 7 are ready</strong>
            <span>Sign in to open them and track your progress.</span>
          </div>
        )}
      </div>
    </div>
  )
}

/** The 3 most useful lines of a step, for the chat. */
function stepLines(step) {
  const o = step.output
  switch (step.key) {
    case 'requirements': return [...o.stories.slice(0, 2).map((s) => s.story), "Check each story with your team: is anything missing?"]
    case 'design': return o.figma_steps.slice(0, 3)
    case 'plan': return o.tickets.slice(0, 3).map((t) => `${t.id}: ${t.title}`)
    case 'architecture': return o.parts.map((p) => `${p.name}: ${p.does}`)
    case 'build': return [o.rules[1], `Paste this first: "${o.prompts[0].text}"`]
    default: return o.steps.slice(0, 3)
  }
}

let nextId = 1

/** First words: a new visitor, or a team coming back. */
function firstMessages(s, signedIn) {
  const m = { id: nextId++, from: 'milson', done: false }
  if (!s.step) {
    const ask = signedIn
      ? { text: 'Quick question first: where are you now?', chips: WHERE }
      : { text: ASK_IDEA, chips: EXAMPLES }
    return [{ ...m, text: WHY }, { id: nextId++, from: 'milson', done: false, ...ask }]
  }
  const where = `step ${s.step}, ${STEP_NAMES[s.step - 1]}${s.name ? `, for "${s.name}"` : ''}`
  return [{
    ...m,
    text: `Welcome back! Last time you were on ${where}. How is it going?`,
    chips: [
      ...(s.step < 7 ? [{ label: `Done, next: ${STEP_NAMES[s.step]}`, value: 'next' }] : []),
      { label: "I'm stuck", value: 'stuck-here' },
      { label: 'Start something new', value: 'new' },
    ],
  }]
}

function Chat() {
  const auth = useAuth()
  // Visitors always start fresh: the intro and one idea. The chat itself needs an account.
  const [session, setSession] = useState(() => (auth ? loadSession() : {}))
  const [project, setProject] = useState(null)
  const [messages, setMessages] = useState(() => firstMessages(auth ? loadSession() : {}, !!auth))
  const [mode, setMode] = useState(() => (auth ? { name: 'start' } : { name: 'idea' }))
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const log = useRef(null)

  const typingIndex = messages.findIndex((m) => m.from === 'milson' && !m.done)
  const visible = typingIndex === -1 ? messages : messages.slice(0, typingIndex + 1)
  const locked = !auth && mode.name === 'locked'
  const busy = thinking || typingIndex !== -1 || locked
  const mood = thinking ? 'thinking' : typingIndex !== -1 ? 'speaking' : 'idle'
  const last = messages[messages.length - 1]

  const say = (text, extra = {}) => setMessages((ms) => [...ms, { id: nextId++, from: 'milson', text, done: false, ...extra }])
  const you = (text) => setMessages((ms) => [...ms, { id: nextId++, from: 'you', text, done: true }])
  const markDone = (id) => setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, done: true } : m)))
  const remember = (patch) => setSession((s) => {
    const next = { ...s, ...patch }
    saveSession(next)
    return next
  })

  // A team coming back: load its plan so the steps can be shown again,
  // and save it to the account if they signed up since.
  useEffect(() => {
    const id = auth && loadSession().projectId
    if (!id) return
    api(`/milson/projects/${id}/`)
      .then((p) => (auth && !p.owned ? api(`/milson/projects/${id}/claim/`, { method: 'POST' }) : p))
      .then(setProject)
      .catch(() => {})
  }, [auth])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  })

  const presentStep = (p, n) => {
    const step = p.guide.steps[n - 1]
    const lines = stepLines(step).map((x) => `• ${x}`).join('\n')
    const free = step.free.map((t) => t.tool).join(', ')
    say(`Step ${n} of 7: ${step.title}. ${step.say}\n\n${lines}\n\nFree tools: ${free}.`, {
      chips: [
        ...(n < 7 ? [{ label: 'Done, next step', value: 'next' }] : []),
        { label: 'I have a question', value: 'question' },
        { label: "I'm stuck here", value: 'stuck-here' },
      ],
      links: [{ label: 'See this step in the full plan', to: `/milson/${p.id}` }],
    })
  }

  const askChat = async (text, step) => {
    setThinking(true)
    try {
      const history = [...messages, { from: 'you', text }]
        .filter((m) => m.text)
        .slice(-12)
        .map((m) => ({ role: m.from === 'you' ? 'user' : 'milson', text: m.text }))
      const [data] = await Promise.all([
        api('/milson/chat/', { method: 'POST', body: { messages: history, step: step || session.step || null, project: session.projectId || null } }),
        new Promise((r) => setTimeout(r, 900)),
      ])
      remember({ step: data.step })
      say(data.reply, {
        chips: [
          ...(data.step < 7 ? [{ label: `Done, next: ${STEP_NAMES[data.step]}`, value: 'next' }] : []),
          { label: 'Still stuck', value: 'stuck-here' },
        ],
      })
    } catch (err) {
      say(err.message, { links: [{ label: 'Book a free call', to: '/book' }] })
    } finally {
      setThinking(false)
    }
  }

  const quickPlan = async (idea) => {
    setThinking(true)
    try {
      const [p] = await Promise.all([
        api('/milson/quick/', { method: 'POST', body: { idea } }),
        new Promise((r) => setTimeout(r, 900)),
      ])
      setProject(p)
      remember({ projectId: p.id, name: p.name, step: 1 })
      setMode({ name: 'chat' })
      const [one, two, three] = p.guide.steps
      const sprint = three.output.sprints[0]
      const summary = [
        `Here's a first look at "${p.name}".`,
        `Who uses it: ${p.users}.`,
        `What version 1 does:\n${p.features.slice(0, 4).map((f) => `• ${f}`).join('\n')}`,
        `First user story: ${one.output.stories[0].story}`,
        `Screens to draw: ${two.output.screens.slice(0, 4).map((x) => x.name).join(', ')}.`,
        `Sprint 1 goal: ${sprint.goal}`,
      ].join('\n\n')
      if (!auth) {
        const back = encodeURIComponent(`/milson/${p.id}`)
        setMode({ name: 'locked' })
        say(`${summary}\n\nThat's only the start. Your full 7-step plan is ready in the next window. Sign in to open it, track every step and keep talking with me. No account yet? Book a free call and Miller will set one up for your team.`, {
          preview: p,
          links: [
            { label: 'Sign in to open your plan', to: `/signin?claim=${p.id}&next=${back}`, primary: true },
            { label: 'Book a free call to get an account', to: '/book' },
          ],
        })
        return
      }
      say(`${summary}\n\nYour full plan is saved to your account. Let's go one step at a time.`, {
        links: [
          { label: 'Open your full plan', to: `/milson/${p.id}` },
          { label: 'Download MILSON.md', href: manifestUrl(p.id) },
        ],
      })
      presentStep(p, 1)
    } catch (err) {
      say(err.fields?.idea ? `${[].concat(err.fields.idea)[0]} Tell me a bit more about your idea.` : err.message,
        err.status === 429 ? { links: [{ label: 'Book a free call', to: '/book' }] } : {})
      setMode({ name: 'idea' })
    } finally {
      setThinking(false)
    }
  }

  const goNext = () => {
    const n = Math.min(7, (session.step || 0) + 1)
    remember({ step: n })
    if (project) presentStep(project, n)
    else askChat(`I finished step ${n - 1}. What do I do in step ${n}, ${STEP_NAMES[n - 1]}?`, n)
    setMode({ name: 'chat' })
  }

  const choose = (chip) => {
    you(chip.label)
    const v = chip.value
    if (mode.name === 'pick-step') {
      remember({ step: v })
      if (mode.purpose === 'stuck') say("Tell me what happened. If there's an error message, paste it here. Never paste passwords or keys.")
      else say('Nice. What have you finished so far, and what are you trying to do next?')
      setMode({ name: 'describe' })
      return
    }
    if (v === 'idea') {
      setMode({ name: 'idea' })
      say(ASK_IDEA, { chips: EXAMPLES })
    } else if (v === 'example') {
      quickPlan(chip.idea)
    } else if (v === 'started') {
      setMode({ name: 'pick-step', purpose: 'started' })
      say('Great, you already started. Which step are you on?', { chips: STEP_CHIPS })
    } else if (v === 'stuck') {
      setMode({ name: 'pick-step', purpose: 'stuck' })
      say("No problem, that's what I'm here for. Which step are you stuck on?", { chips: STEP_CHIPS })
    } else if (v === 'stuck-here') {
      setMode({ name: 'describe' })
      say("Tell me what happened. If there's an error message, paste it here. Never paste passwords or keys.")
    } else if (v === 'question') {
      setMode({ name: 'chat' })
      say('Sure. Ask me anything about this step, or about building your app.')
    } else if (v === 'next') {
      goNext()
    } else if (v === 'new') {
      saveSession({})
      setSession({})
      setProject(null)
      if (auth) {
        setMode({ name: 'start' })
        say('Fresh start. Where are you now?', { chips: WHERE })
      } else {
        setMode({ name: 'idea' })
        say(ASK_IDEA, { chips: EXAMPLES })
      }
    }
  }

  const send = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    you(text)
    if (mode.name === 'idea') {
      if (text.length < 8) {
        say('A little more, please. What should it do, and for whom? For example: a food delivery app like Talabat.')
        return
      }
      quickPlan(text)
      return
    }
    if (mode.name === 'start' || mode.name === 'pick-step') {
      // They typed instead of tapping: just answer.
      setMode({ name: 'chat' })
    }
    askChat(text)
  }

  const placeholder = locked ? 'Sign in to keep talking with Milson' : mode.name === 'idea' ? 'Your idea in one sentence…' : 'Ask Milson anything, or answer here…'

  return (
    <section className="container chat-page">
      <aside className="chat-side">
        <p className="eyebrow">Milson · your build guide</p>
        <MillerAvatar mood={mood} size={240} />
        <p className="chat-intro">
          {session.step ? `${session.name || 'Your project'} · step ${session.step} of 7` : 'From idea to app, in 7 steps.'}
        </p>
        {session.step && (
          <ol className="mini-steps" aria-label="Your progress">
            {STEP_NAMES.map((n, i) => <li key={n} className={i + 1 < session.step ? 'done' : i + 1 === session.step ? 'now' : ''} title={n} />)}
          </ol>
        )}
        {auth
          ? <Link className="link-arrow small" to="/account">My projects <Icon name="arrow" size={14} /></Link>
          : <p className="small chat-note"><Link to="/signin?next=/milson">Sign in</Link> to talk with Milson, save your plans and track them.</p>}
        <p className="muted small chat-note">Please don't paste private data such as customer names, phone numbers, passwords or keys.</p>
      </aside>

      <div className="chat">
        <div className="chat-log" ref={log} aria-live="polite">
          <AnimatePresence initial={false}>
            {visible.map((m, i) => (
              <motion.div key={m.id} className={`bubble bubble-${m.from}${m.preview ? ' bubble-wide' : ''}`}
                initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
                <p>{m.from === 'milson' && i === typingIndex ? <Typed text={m.text} onDone={() => markDone(m.id)} /> : m.text}</p>
                {m.done && m.preview && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <p className="small muted window-caption">The next window: your full plan</p>
                    <PlanPreview project={m.preview} locked />
                  </motion.div>
                )}
                {m.done && m.links && (
                  <div className="bubble-links">
                    {m.links.map((l) => l.primary
                      ? <Link key={l.label} to={l.to} className="btn btn-orange btn-sm">{l.label} <Icon name="arrow" size={16} /></Link>
                      : l.to
                      ? <Link key={l.label} to={l.to} className="link-arrow small">{l.label} <Icon name="arrow" size={14} /></Link>
                        : <a key={l.label} href={l.href} download className="link-arrow small">{l.label} <Icon name="arrow" size={14} /></a>)}
                  </div>
                )}
              </motion.div>
            ))}
            {thinking && (
              <motion.div key="thinking" className="bubble bubble-milson bubble-dots" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span /><span /><span />
              </motion.div>
            )}
          </AnimatePresence>
          {!busy && last?.from === 'milson' && last.chips && (
            <motion.div className="quick-replies" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {last.chips.map((c) => (
                <button key={c.label} type="button" className="quick" onClick={() => choose(c)}>{c.label}</button>
              ))}
            </motion.div>
          )}
        </div>
        <form className="chat-input" onSubmit={send}>
          <textarea rows={2} value={draft} maxLength={2000} placeholder={placeholder} aria-label="Your message" disabled={locked}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                e.currentTarget.form.requestSubmit()
              }
            }} />
          <button className="btn btn-orange btn-send" disabled={busy || !draft.trim()} aria-label="Send">
            <Icon name="arrow" size={20} />
          </button>
        </form>
      </div>
    </section>
  )
}

/* ---------- Guide: one step at a time ---------- */

/** Ticked items: kept in the browser, and on the account when the plan is yours. */
function useChecks(id, project, onSave) {
  const key = `milson-checks-${id}`
  const [local, setLocal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || {} } catch { return {} }
  })
  const checks = { ...(project?.checks || {}), ...local }
  const toggle = (k) => {
    const next = { ...checks, [k]: !checks[k] }
    setLocal(next)
    localStorage.setItem(key, JSON.stringify(next))
    if (project?.mine) onSave({ checks: next })
  }
  return [checks, toggle]
}

function CheckList({ items, prefix, checks, toggle, ordered }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag className="milson-checks">
      {items.map((text, i) => {
        const k = `${prefix}-${i}`
        return (
          <li key={k} className={checks[k] ? 'is-done' : ''}>
            <label>
              <input type="checkbox" checked={!!checks[k]} onChange={() => toggle(k)} />
              <span className="tick" aria-hidden="true"><Icon name="check" size={14} /></span>
              <span>{text}</span>
            </label>
          </li>
        )
      })}
    </Tag>
  )
}

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false)
  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={async () => {
      await navigator.clipboard?.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }}>{copied ? 'Copied' : label}</button>
  )
}

function Output({ step, c }) {
  const o = step.output
  switch (step.key) {
    case 'requirements':
      return (
        <>
          <h3>User stories</h3>
          <div className="milson-cards">
            {o.stories.map((s) => (
              <div key={s.id} className="milson-card">
                <span className="tag">{s.id}</span>
                <p className="story-text">{s.story}</p>
                <p className="small muted">Done when:</p>
                <CheckList items={s.done_when} prefix={s.id} {...c} />
              </div>
            ))}
          </div>
          <h3>Not in version 1</h3>
          <ul className="plain-list">{o.out_of_scope.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )
    case 'design':
      return (
        <>
          <h3>Screens to draw</h3>
          <div className="screen-grid">
            {o.screens.map((s, i) => (
              <motion.div key={s.name} className="screen" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <div className="screen-frame" aria-hidden="true"><i /><i /><i /></div>
                <strong>{s.name}</strong>
                <span className="small muted">{s.why}</span>
              </motion.div>
            ))}
          </div>
          <h3>In Figma</h3>
          <CheckList items={o.figma_steps} prefix="figma" ordered {...c} />
        </>
      )
    case 'plan':
      return (
        <div className="sprints">
          {o.sprints.map((sp) => (
            <div key={sp.n} className="sprint">
              <h3>Sprint {sp.n}</h3>
              <p className="small muted">{sp.goal}</p>
              <CheckList items={o.tickets.filter((t) => t.sprint === sp.n).map((t) => `${t.id} · ${t.title} (${t.size})`)} prefix={`sprint${sp.n}`} {...c} />
            </div>
          ))}
        </div>
      )
    case 'architecture':
      return (
        <>
          <p><strong>{o.stack}.</strong> {o.why}</p>
          <div className="arch">
            {o.parts.map((p, i) => (
              <motion.div key={p.name} className="arch-part" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}>
                <strong>{p.name}</strong><span className="small muted">{p.does}</span>
              </motion.div>
            ))}
          </div>
          <h3>Data</h3>
          <div className="chips-row">{o.entities.map((e) => <span key={e} className="chip">{e}</span>)}</div>
          <div className="code-head"><h3>Diagram (Mermaid)</h3><CopyButton text={o.mermaid} /></div>
          <pre className="code">{o.mermaid}</pre>
          <p className="small muted">Paste it into a GitHub file or mermaid.live to see the diagram. It's already in MILSON.md. {o.next}</p>
        </>
      )
    case 'build':
      return (
        <>
          <h3>Rules for working with an AI agent</h3>
          <CheckList items={o.rules} prefix="rules" {...c} />
          <h3>Does your app use AI? Get an API key</h3>
          <div className="key-cards">
            {[['free', 'Free'], ['paid', 'With cost']].map(([k, label]) => (
              <div key={k} className={`key-card key-${k}`}>
                <span className="tag">{label}</span>
                <strong>{o.api_keys[k].name}</strong>
                <CheckList items={o.api_keys[k].steps} prefix={`key-${k}`} ordered {...c} />
              </div>
            ))}
          </div>
          <ul className="plain-list key-rules">{o.api_keys.rules.map((x) => <li key={x}>{x}</li>)}</ul>
          <h3>Prompts to paste</h3>
          {o.prompts.map((p) => (
            <div key={p.title} className="prompt">
              <div className="code-head"><strong>{p.title}</strong><CopyButton text={p.text} /></div>
              <p>{p.text}</p>
            </div>
          ))}
        </>
      )
    case 'test':
      return (
        <>
          <h3>Review every change with CodeRabbit</h3>
          <CheckList items={o.steps} prefix="review" ordered {...c} />
          <h3>Test checklist</h3>
          <CheckList items={o.checklist} prefix="tests" {...c} />
        </>
      )
    case 'deploy':
      return (
        <>
          <h3>Put it online with {o.host}</h3>
          {o.warning && <p className="api-error small">{o.warning}</p>}
          <CheckList items={o.steps} prefix={`deploy-${o.host}`} ordered {...c} />
          <h3>Before going live</h3>
          <CheckList items={o.before} prefix="before" {...c} />
        </>
      )
    default:
      return null
  }
}

function Tools({ step, budget, note }) {
  const [tier, setTier] = useState(budget)
  return (
    <div className="milson-tools">
      <div className="code-head">
        <h3>Tools for this step</h3>
        <div className="tier" role="tablist">
          {['free', 'paid'].map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tier === t} className={tier === t ? 'on' : ''} onClick={() => setTier(t)}>
              {tier === t && <motion.span layoutId={`tier-${step.key}`} className="tier-bg" />}
              <span>{t === 'free' ? 'Free' : 'With cost'}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tier} className="tool-cards" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          {step[tier].map((t) => (
            <div key={t.tool + t.what} className="tool-card">
              <ToolLogo name={t.tool} size={24} />
              <p className="small">{t.what}</p>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
      <p className="small muted">{note}</p>
    </div>
  )
}

function Choice({ project, name, label, onSave }) {
  return (
    <fieldset className="milson-choice">
      <legend>{label}</legend>
      <Pills name={name} value={project[name]} onChange={(v) => onSave({ [name]: v })} />
    </fieldset>
  )
}

function Guide({ id }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [error, setError] = useState(null)
  const [view, setView] = useState(1)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    let live = true
    api(`/milson/projects/${id}/`)
      // Signed in and the plan is nobody's yet: save it to this account.
      .then((p) => (auth && !p.owned ? api(`/milson/projects/${id}/claim/`, { method: 'POST' }) : p))
      .then((p) => { if (live) { setProject(p); setView((v) => (v === 1 ? p.step : v)) } })
      .catch((err) => live && setError(err))
    return () => { live = false }
  }, [id, auth])

  const save = async (patch) => {
    // Someone else's shared plan: they can read it, but changes stay in this browser.
    if (!project?.mine) return
    try {
      setProject(await api(`/milson/projects/${id}/`, { method: 'PATCH', body: patch }))
    } catch {
      /* keep going: the step is still shown, only saving failed */
    }
  }
  const checks = useChecks(id, project, save)

  const go = (n) => {
    setDir(n > view ? 1 : -1)
    setView(n)
    if (n > project.step) save({ step: n })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (error) {
    return (
      <section className="container chat-page">
        <MilsonSide say={error.status === 404 ? "I can't find that project. Check the link, or start a new one." : 'Something went wrong on my side. Try again in a minute.'} />
        <div className="panel milson-main">
          <p className="api-error">{error.status === 404 ? 'Project not found.' : error.message}</p>
          <Link to="/milson" className="btn btn-orange">Start a new project</Link>
        </div>
      </section>
    )
  }
  if (!project) {
    return (
      <section className="container chat-page">
        <div className="skeleton" style={{ height: 420 }} />
        <div className="skeleton" style={{ height: 620 }} />
      </section>
    )
  }

  if (!auth) {
    const back = encodeURIComponent(`/milson/${id}`)
    const claim = project.owned ? '' : `claim=${id}&`
    return (
      <section className="container chat-page">
        <MilsonSide say={`Your plan for "${project.name}" is ready, all 7 steps. Sign in to open it and track your progress.`} />
        <div className="milson-main gate">
          <PlanPreview project={project} locked />
          <div className="hero-actions">
            <button type="button" className="btn btn-orange" onClick={() => navigate(`/signin?${claim}next=${back}`)}>
              Sign in to open it <Icon name="arrow" size={18} />
            </button>
            <Link className="btn btn-ghost" to="/book">Book a free call to get an account</Link>
          </div>
        </div>
      </section>
    )
  }

  const steps = project.guide.steps
  const step = steps[view - 1]
  const last = view === steps.length
  const manifest = manifestUrl(id)
  const [c, toggle] = checks

  return (
    <section className="container chat-page">
      <MilsonSide say={step.say} />
      <div className="milson-main">
        <div className="milson-head">
          <div>
            <p className="eyebrow">{project.name}</p>
            <p className="muted small">Step {view} of {steps.length}{!project.mine && ' · shared with you, read only'}</p>
          </div>
          <div className="milson-head-actions">
            <Link className="btn btn-orange btn-sm" to="/milson">Talk to Milson</Link>
            {project.mine && <Link className="btn btn-ghost btn-sm" to="/account">My projects</Link>}
            <CopyButton text={window.location.href} label="Copy link" />
            <a className="btn btn-ghost btn-sm" href={manifest} download>MILSON.md</a>
          </div>
        </div>

        <nav className="stepper" aria-label="Steps">
          <motion.span className="stepper-fill" animate={{ scaleX: (view - 1) / (steps.length - 1) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          {steps.map((s) => (
            <button key={s.key} type="button" onClick={() => go(s.n)} aria-current={s.n === view ? 'step' : undefined}
              className={`stepper-dot ${s.n < view ? 'is-past' : ''} ${s.n === view ? 'is-now' : ''}`}>
              <span>{s.n < view ? <Icon name="check" size={14} /> : s.n}</span>
              <em>{s.title}</em>
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.article key={view} className="panel milson-step" custom={dir}
            initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <h1 className="milson-title">{view}. {step.title}</h1>
            {step.key === 'architecture' && <Choice project={project} name="stack" label="Stack" onSave={save} />}
            {step.key === 'deploy' && <Choice project={project} name="host" label="Where it will live" onSave={save} />}
            <Output step={step} c={{ checks: c, toggle }} />
            <Tools step={step} budget={project.budget} note={project.guide.price_note} />

            {last && (
              <div className="milson-finish">
                <h3>Your project manifest</h3>
                <p>Download <code>MILSON.md</code> and put it in the root of your repo. Then open Claude, Codex or Copilot
                  and paste this:</p>
                <div className="prompt">
                  <div className="code-head"><strong>First message to your agent</strong><CopyButton text={steps[4].output.prompts[0].text} /></div>
                  <p>{steps[4].output.prompts[0].text}</p>
                </div>
                <div className="hero-actions">
                  <a className="btn btn-orange" href={manifest} download>Download MILSON.md <Icon name="arrow" size={18} /></a>
                  <Link className="btn btn-ghost" to="/book">Get a Miller coach for your team</Link>
                </div>
              </div>
            )}

            <div className="milson-nav">
              {view > 1 ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(view - 1)}>Back</button> : <span />}
              {!last && (
                <button type="button" className="btn btn-orange" onClick={() => go(view + 1)}>
                  Next: {steps[view].title} <Icon name="arrow" size={18} />
                </button>
              )}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}

export default function Milson() {
  const { id } = useParams()
  return id ? <Guide key={id} id={id} /> : <Chat />
}
