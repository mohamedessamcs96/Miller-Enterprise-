import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { MillerMark } from '../components/Logo.jsx'
import { api } from '../api.js'

const INTERESTS = [
  ['workshop', 'Workshop'], ['build', 'Build software & agents'], ['deploy', 'Deploy'],
  ['test', 'Test'], ['local-ai', 'Private local AI'], ['other', 'Not sure yet'],
]
const SIZES = ['1-19', '20-50', '51-150', '151-300', '300+']
const TZ = 'Africa/Cairo'
const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone
const fmt = (iso, opts, timeZone = TZ) => new Intl.DateTimeFormat('en-GB', { timeZone, ...opts }).format(new Date(iso))
const timeOf = (iso, timeZone) => fmt(iso, { hour: '2-digit', minute: '2-digit' }, timeZone)
const dayLabel = (date) => fmt(`${date}T12:00:00Z`, { weekday: 'short', day: 'numeric', month: 'short' })
// Show the visitor's own time too when they are not on Cairo time.
const otherTz = (iso) => timeOf(iso, localTz) !== timeOf(iso, TZ)

/** A Google Calendar "add event" link: saves the call with its Meet link in the visitor's calendar. No API needed. */
const calendarLink = (b) => {
  const utc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Free call with Miller Enterprise',
    dates: `${utc(b.slot_start)}/${utc(b.slot_end)}`,
    details: `Join on Google Meet: ${b.meet_link || 'link coming by email'}`,
    location: b.meet_link || 'Google Meet',
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

/** Step 1: pick a day, then a time. */
function TimePicker({ value, onPick }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [day, setDay] = useState(null)

  useEffect(() => {
    api('/slots/').then((d) => {
      setData(d)
      setDay(d.days[0]?.date ?? null)
    }).catch(setError)
  }, [])

  if (error) return <p className="api-error">We couldn't load the free times. Please refresh, or try again in a minute.</p>
  if (!data) return <div className="skeleton" style={{ height: 240 }} />
  if (!data.days.length) return <p className="muted">No free times in the next two weeks. Please check back soon.</p>
  const slots = data.days.find((d) => d.date === day)?.slots ?? []

  return (
    <div className="picker">
      <div className="picker-days" role="tablist" aria-label="Day">
        {data.days.map((d) => (
          <button key={d.date} type="button" role="tab" aria-selected={d.date === day}
            className={`picker-day ${d.date === day ? 'on' : ''}`} onClick={() => setDay(d.date)}>
            {d.date === day && <motion.span layoutId="picker-day" className="picker-day-bg" />}
            <span className="picker-dow">{dayLabel(d.date).split(' ')[0]}</span>
            <strong>{dayLabel(d.date).split(' ')[1]}</strong>
            <span className="picker-mon">{dayLabel(d.date).split(' ')[2]}</span>
            <em>{d.slots.length} free</em>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={day} className="picker-times" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {slots.map((iso, i) => (
            <motion.button key={iso} type="button" className={`picker-time ${value === iso ? 'on' : ''}`} onClick={() => onPick(iso)}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}>
              {timeOf(iso, TZ)}
              {otherTz(iso) && <small>{timeOf(iso, localTz)} your time</small>}
            </motion.button>
          ))}
        </motion.div>
      </AnimatePresence>
      <p className="muted small">Times are Cairo time. Each call is {data.call_minutes} minutes on Google Meet.</p>
    </div>
  )
}

const EMPTY = { name: '', email: '', phone: '', company: '', team_size: '', interest: 'workshop', message: '', preferred_language: 'en' }

export default function Book() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [slot, setSlot] = useState(null)
  const [booking, setBooking] = useState(null)
  const [pickerKey, setPickerKey] = useState(0)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setErrors({})
    try {
      setBooking(await api('/bookings/', { method: 'POST', body: { ...form, slot_start: slot } }))
      setStatus('done')
    } catch (err) {
      setErrors(err.fields && !err.fields.detail ? err.fields : { form: [err.message] })
      if (err.fields?.slot_start) {
        // Taken a moment ago: reload the free times and pick again.
        setSlot(null)
        setPickerKey((k) => k + 1)
      }
      setStatus('idle')
    }
  }

  const field = (k, label, props = {}) => (
    <div className={`field ${errors[k] ? 'field-error' : ''}`}>
      <label htmlFor={k}>{label}</label>
      <input id={k} value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <small>{errors[k][0]}</small>}
    </div>
  )

  return (
    <>
      <PageHeader eyebrow="Book a call" title="Let's build your team's first product."
        lead="Pick a time for a free 30-minute Google Meet call. We'll look at your team's work and suggest the first thing worth building." />
      <section className="container section-tight book-layout">
        <AnimatePresence mode="wait">
          {status === 'done' ? (
            <motion.div key="done" className="panel book-done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <motion.div initial={{ y: 60, rotate: -20 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 120 }}>
                <MillerMark size={110} />
              </motion.div>
              <h2>You're booked, {form.name.split(' ')[0]}!</h2>
              <p className="book-when">
                {fmt(booking.slot_start, { weekday: 'long', day: 'numeric', month: 'long' })} · {timeOf(booking.slot_start, TZ)} Cairo time
                {otherTz(booking.slot_start) && <> ({timeOf(booking.slot_start, localTz)} your time)</>}
              </p>
              {booking.meet_link
                ? (
                  <div className="hero-actions book-done-actions">
                    <a className="btn btn-orange" href={booking.meet_link} target="_blank" rel="noreferrer">Google Meet link</a>
                    <a className="btn btn-ghost" href={calendarLink(booking)} target="_blank" rel="noreferrer">Add to Google Calendar</a>
                  </div>
                )
                : <p className="muted">We'll email you the Google Meet link within one working day.</p>}
              <p className="muted small">
                {booking.invite_sent
                  ? `A calendar invite with the link is on its way to ${booking.email}.`
                  : 'Add it to your calendar so you have the link at call time.'}
              </p>
              <Link to="/work" className="btn btn-ghost">Meanwhile, see our work</Link>
            </motion.div>
          ) : (
            <motion.form key="form" className="panel book-form" onSubmit={submit} exit={{ opacity: 0, y: -20 }}>
              <fieldset>
                <legend><span className="step-num">1</span> Pick a time</legend>
                <TimePicker key={pickerKey} value={slot} onPick={setSlot} />
                {errors.slot_start && <p className="api-error small">{errors.slot_start[0]}</p>}
              </fieldset>

              <AnimatePresence>
              {slot && (
              <motion.div key="details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
              <p className="picked">
                <span className="step-num">2</span> Your details for <strong>{fmt(slot, { weekday: 'long', day: 'numeric', month: 'long' })}, {timeOf(slot, TZ)}</strong>
              </p>
              <div className="form-grid">
                {field('name', 'Your name', { required: true, autoComplete: 'name' })}
                {field('company', 'Company', { required: true, autoComplete: 'organization' })}
                {field('email', 'Work email', { type: 'email', required: true, autoComplete: 'email' })}
                {field('phone', 'Phone / WhatsApp (optional)', { type: 'tel', autoComplete: 'tel' })}
              </div>

              <fieldset>
                <legend>What are you interested in?</legend>
                <div className="pill-group">
                  {INTERESTS.map(([v, l]) => (
                    <label key={v} className={`pill ${form.interest === v ? 'pill-on' : ''}`}>
                      <input type="radio" name="interest" value={v} checked={form.interest === v} onChange={set('interest')} />
                      {form.interest === v && <motion.span layoutId="interest-pill" className="pill-bg" />}
                      <span>{l}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="team_size">Team size</label>
                  <select id="team_size" value={form.team_size} onChange={set('team_size')}>
                    <option value="">Choose…</option>
                    {SIZES.map((s) => <option key={s} value={s}>{s.replace('-', '–')} people</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="lang">Call language</label>
                  <select id="lang" value={form.preferred_language} onChange={set('preferred_language')}>
                    <option value="en">English</option>
                    <option value="ar">Egyptian Arabic</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="message">What does your team spend too much time on? (optional)</label>
                <textarea id="message" rows={4} value={form.message} onChange={set('message')} />
              </div>

              {errors.form && <p className="api-error">{errors.form[0]}</p>}
              <button className="btn btn-orange" disabled={status === 'sending'}>
                {status === 'sending' ? 'Booking…' : 'Book my free call'}
              </button>
              </motion.div>
              )}
              </AnimatePresence>
            </motion.form>
          )}
        </AnimatePresence>
        <aside className="book-aside">
          {[['Free', '30 minutes, no commitment'], ['Google Meet', 'You get the link as soon as you book'], ['Arabic or English', 'Whichever your team prefers']].map(([t, d], i) => (
            <motion.div key={t} className="aside-item" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.12 }}>
              <strong>{t}</strong><span className="muted">{d}</span>
            </motion.div>
          ))}
        </aside>
      </section>
    </>
  )
}
