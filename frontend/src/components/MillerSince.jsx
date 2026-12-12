import { useEffect, useState } from 'react'

// The day in the post: "since 6 December 2014, only N minutes have passed on Miller".
const START = new Date(2014, 11, 6)
// One hour on Miller = 7 years on Earth, so one Miller second ≈ 17 Earth hours.
const EARTH_MS_PER_MILLER_SECOND = (7 * 365.25 * 24 * 3600 * 1000) / 3600

const pad = (n) => String(n).padStart(2, '0')

/** Whole years and days since START, by the calendar. */
function earthSince(now) {
  let years = now.getFullYear() - START.getFullYear()
  const anniversary = new Date(START)
  anniversary.setFullYear(START.getFullYear() + years)
  if (anniversary > now) {
    years -= 1
    anniversary.setFullYear(START.getFullYear() + years)
  }
  const days = Math.floor((now - anniversary) / 86400000)
  return { years, days }
}

/** Live counter: Earth time since 6 Dec 2014, and how little of it passed on Miller. */
export default function MillerSince() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const elapsed = now - START
  const millerSeconds = elapsed / EARTH_MS_PER_MILLER_SECOND
  const whole = Math.floor(millerSeconds)
  const h = Math.floor(whole / 3600)
  const m = Math.floor((whole % 3600) / 60)
  const s = whole % 60
  const nextMs = (1 - (millerSeconds - whole)) * EARTH_MS_PER_MILLER_SECOND
  const { years, days } = earthSince(now)

  return (
    <div className="since" aria-live="off">
      <p className="eyebrow">Since 6 December 2014</p>
      <div className="since-row">
        <div>
          <span className="since-label">On Earth</span>
          <strong className="since-earth">
            {years} years, {days} days <small>{pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}</small>
          </strong>
        </div>
        <div>
          <span className="since-label">On Miller, only</span>
          <strong className="since-miller">
            {h > 0 && <>{h}<small> h </small></>}{m}<small> min </small>{pad(s)}<small> s</small>
          </strong>
        </div>
      </div>
      <p className="muted small since-note">
        Calculated live from today's date. The next second on Miller ticks in{' '}
        {Math.floor(nextMs / 3600000)} h {Math.floor((nextMs % 3600000) / 60000)} min, so the number above grows every day.
      </p>
    </div>
  )
}
