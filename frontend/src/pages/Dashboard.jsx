import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api.js'
import { setAuth, useAuth } from '../auth.js'

const TABS = [['overview', 'Overview'], ['calls', 'Calls'], ['accounts', 'Accounts'], ['projects', 'Projects'], ['ideas', 'Ideas']]
const STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['booked', 'Call booked'], ['won', 'Became a client'], ['closed', 'Closed / cancelled']]

const when = (v, time) => (v ? new Date(v).toLocaleString(undefined, time
  ? { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
  : { day: 'numeric', month: 'short', year: 'numeric' }) : '—')

/** A readable random password, made in the browser and never sent anywhere but the create/reset call. */
function makePassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint32Array(14))
  return Array.from(bytes, (b) => letters[b % letters.length]).join('')
}

/** Load one list from the dashboard API; a 401/403 means the session is not an admin's. */
function useList(path) {
  const [state, setState] = useState({ data: null, error: null })
  const load = useCallback(() => {
    api(path).then((data) => setState({ data, error: null }))
      .catch((error) => {
        if (error.status === 401) setAuth(null)
        setState({ data: null, error })
      })
  }, [path])
  useEffect(() => { load() }, [load])
  return [state, load, (fn) => setState((s) => ({ ...s, data: fn(s.data) }))]
}

function Box({ state, children }) {
  if (state.error) return <p className="api-error">We couldn't load this. Please refresh in a moment.</p>
  if (!state.data) return <div className="skeleton" style={{ height: 180 }} />
  return children(state.data)
}

function Overview() {
  const [state] = useList('/manage/overview/')
  return (
    <Box state={state}>
      {(d) => (
        <>
          <div className="dash-stats">
            {[['New calls', d.new_calls], ['All calls', d.calls], ['Accounts', d.accounts], ['Milson plans', d.projects], ['Ideas asked', d.ideas]].map(([k, v]) => (
              <div className="panel dash-stat" key={k}><strong>{v}</strong><span>{k}</span></div>
            ))}
          </div>
          <h3 className="dash-sub">Next calls</h3>
          {d.upcoming.length === 0 && <p className="muted">No upcoming calls.</p>}
          <div className="dash-rows">
            {d.upcoming.map((b) => (
              <div className="panel dash-row" key={b.id}>
                <div><strong>{when(b.slot_start, true)}</strong><span className="muted small"> · {b.name}, {b.company}</span></div>
                {b.meet_link && <a className="btn btn-orange btn-sm" href={b.meet_link} target="_blank" rel="noreferrer">Open Meet</a>}
              </div>
            ))}
          </div>
        </>
      )}
    </Box>
  )
}

function Calls() {
  const [state, , patch] = useList('/manage/bookings/')
  const [open, setOpen] = useState(null)
  const [error, setError] = useState('')

  const save = async (b, change) => {
    setError('')
    try {
      const row = await api(`/manage/bookings/${b.id}/`, { method: 'PATCH', body: change })
      patch((rows) => rows.map((r) => (r.id === b.id ? row : r)))
    } catch (e) { setError(e.message) }
  }

  return (
    <Box state={state}>
      {(rows) => (
        <div className="dash-rows">
          {error && <p className="api-error">{error}</p>}
          {rows.length === 0 && <p className="muted">No booked calls yet.</p>}
          {rows.map((b) => (
            <div className="panel dash-card" key={b.id}>
              <div className="dash-row">
                <div>
                  <strong>{b.company}</strong> <span className="muted small">· {b.name} · {b.team_size || 'team size ?'} · {b.interest_label}</span>
                  <div className="small muted">Call: {when(b.slot_start, true)} · sent {when(b.created_at)}</div>
                </div>
                <select value={b.status} onChange={(e) => save(b, { status: e.target.value })} aria-label="Status">
                  {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <button type="button" className="dash-more" onClick={() => setOpen(open === b.id ? null : b.id)}>
                {open === b.id ? 'Hide details' : 'Details and notes'}
              </button>
              {open === b.id && (
                <div className="dash-detail">
                  <p className="small"><a href={`mailto:${b.email}`}>{b.email}</a>{b.phone && ` · ${b.phone}`} · {b.preferred_language === 'ar' ? 'Arabic' : 'English'}
                    {b.meet_link && <> · <a href={b.meet_link} target="_blank" rel="noreferrer">Meet link</a></>}</p>
                  {b.message && <p>{b.message}</p>}
                  <Notes b={b} onSave={(notes) => save(b, { notes })} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Box>
  )
}

function Notes({ b, onSave }) {
  const [text, setText] = useState(b.notes)
  return (
    <div className="field">
      <label htmlFor={`n${b.id}`}>Private notes</label>
      <textarea id={`n${b.id}`} rows={3} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="button" className="btn btn-ghost btn-sm" disabled={text === b.notes} onClick={() => onSave(text)}>Save notes</button>
    </div>
  )
}

function Accounts() {
  const [state, , patch] = useList('/manage/accounts/')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [made, setMade] = useState(null)
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const create = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const row = await api('/manage/accounts/', { method: 'POST', body: form })
      patch((rows) => [row, ...rows])
      setMade({ email: row.email, password: form.password })
      setForm({ name: '', email: '', password: '' })
    } catch (err) {
      const f = err.fields || {}
      setError([].concat(f.email || f.password || f.name || err.message).join(' '))
    } finally { setBusy(false) }
  }

  const change = async (u, body) => {
    setError('')
    try {
      const row = await api(`/manage/accounts/${u.id}/`, { method: 'PATCH', body })
      patch((rows) => rows.map((r) => (r.id === u.id ? row : r)))
      return row
    } catch (err) { setError([].concat(err.fields?.password || err.message).join(' ')) }
  }

  const reset = async (u) => {
    const password = makePassword()
    if (await change(u, { password })) setMade({ email: u.email, password })
  }

  return (
    <>
      <form className="panel dash-form" onSubmit={create} noValidate>
        <h3 className="dash-sub">New account</h3>
        <div className="dash-grid">
          <div className="field"><label htmlFor="an">Name</label><input id="an" value={form.name} onChange={set('name')} maxLength={150} required /></div>
          <div className="field"><label htmlFor="ae">Email</label><input id="ae" type="email" value={form.email} onChange={set('email')} autoComplete="off" required /></div>
          <div className="field">
            <label htmlFor="ap">Password</label>
            <div className="dash-pass">
              <input id="ap" value={form.password} onChange={set('password')} autoComplete="new-password" maxLength={128} required />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((f) => ({ ...f, password: makePassword() }))}>Generate</button>
            </div>
          </div>
        </div>
        {error && <p className="api-error">{error}</p>}
        <button className="btn btn-orange btn-sm" disabled={busy || !form.name.trim() || !form.email || !form.password}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>

      {made && (
        <div className="panel dash-made">
          <p><strong>Send this to the team now. The password is not shown again.</strong></p>
          <p>Email: <code>{made.email}</code><br />Password: <code>{made.password}</code></p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMade(null)}>Done</button>
        </div>
      )}

      <Box state={state}>
        {(rows) => (
          <div className="dash-rows">
            {rows.map((u) => (
              <div className="panel dash-row" key={u.id}>
                <div>
                  <strong>{u.name || u.username}</strong> <span className="muted small">· {u.email}</span>
                  {u.is_staff && <span className="dash-tag">Admin</span>}
                  {!u.is_active && <span className="dash-tag dash-tag-off">Blocked</span>}
                  <div className="small muted">{u.projects} plan{u.projects === 1 ? '' : 's'} · last sign in {when(u.last_login)}</div>
                </div>
                {!u.is_staff && (
                  <div className="hero-actions">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => reset(u)}>Reset password</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => change(u, { is_active: !u.is_active })}>
                      {u.is_active ? 'Block' : 'Unblock'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Box>
    </>
  )
}

function Projects() {
  const [state] = useList('/manage/projects/')
  return (
    <Box state={state}>
      {(rows) => (
        <div className="dash-rows">
          {rows.length === 0 && <p className="muted">No Milson plans yet.</p>}
          {rows.map((p) => (
            <div className="panel dash-row" key={p.id}>
              <div>
                <strong>{p.name}</strong> <span className="muted small">· {p.owner || p.email || 'visitor'}</span>
                <div className="small muted">Step {p.step} of 7{p.checked > 0 && ` · ${p.checked} ticked`} · updated {when(p.updated_at)}</div>
              </div>
              <a className="btn btn-ghost btn-sm" href={`/milson/${p.id}`}>Open</a>
            </div>
          ))}
        </div>
      )}
    </Box>
  )
}

function Ideas() {
  const [state] = useList('/manage/ideas/')
  return (
    <Box state={state}>
      {(rows) => (
        <div className="dash-rows">
          {rows.length === 0 && <p className="muted">Nothing here yet.</p>}
          {rows.map((q) => (
            <div className="panel dash-card" key={q.id}>
              <p>{q.description}</p>
              <div className="small muted">{when(q.created_at)} · {q.source}{q.email && ` · ${q.email}`}</div>
            </div>
          ))}
        </div>
      )}
    </Box>
  )
}

const VIEWS = { overview: Overview, calls: Calls, accounts: Accounts, projects: Projects, ideas: Ideas }

export default function Dashboard() {
  const auth = useAuth()
  const [tab, setTab] = useState('overview')
  if (!auth) return <Navigate to="/signin?next=/dashboard" replace />
  if (!auth.user.staff) return <Navigate to="/account" replace />
  const View = VIEWS[tab]
  return (
    <section className="container account-page">
      <p className="eyebrow">Admin</p>
      <h1 className="auth-title">Everything in one place</h1>
      <div className="dash-tabs" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <View />
    </section>
  )
}
