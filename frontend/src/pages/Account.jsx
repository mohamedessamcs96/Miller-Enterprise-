import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import MillerAvatar from '../components/MillerAvatar.jsx'
import Icon from '../components/Icon.jsx'
import { api } from '../api.js'
import { setAuth, useAuth } from '../auth.js'

const STEP_NAMES = ['Requirements', 'UI design', 'Plan', 'Architecture', 'Build with AI', 'Test & review', 'Deploy']

/** Only allow paths on this site after signing in (no open redirects). */
const safeNext = (v) => (v && v.startsWith('/') && !v.startsWith('//') ? v : '/account')

/* ---------- Sign in (accounts are made by Miller in the admin) ---------- */

export function SignIn() {
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const claim = params.get('claim')
  const navigate = useNavigate()
  const auth = useAuth()
  const [form, setForm] = useState({ login: '', password: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.login.trim() || !form.password) {
      setError('Enter your email or username, and your password.')
      return
    }
    setSending(true)
    setError('')
    try {
      const data = await api('/auth/login/', { method: 'POST', body: form })
      setAuth(data)
      // A plan made before signing in: save it to this account.
      if (claim) await api(`/milson/projects/${claim}/claim/`, { method: 'POST' }).catch(() => {})
      navigate(params.get('next') || !data.user.staff ? next : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.fields?.detail || err.message)
    } finally {
      setSending(false)
    }
  }

  if (auth && !sending) return <Navigate to={params.get('next') || !auth.user.staff ? next : '/dashboard'} replace />

  return (
    <section className="container auth-page">
      <aside className="auth-side">
        <MillerAvatar mood="idle" size={200} />
        <h2>Talk with Milson, save your plans and track every step.</h2>
        <ul className="auth-perks">
          <li><Icon name="check" size={16} /> Your 7-step plans, saved to your account</li>
          <li><Icon name="check" size={16} /> See where every project is, step by step</li>
          <li><Icon name="check" size={16} /> Pick up on any device, right where you stopped</li>
        </ul>
      </aside>
      <motion.form className="panel auth-form" onSubmit={submit} noValidate
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="eyebrow">Miller account</p>
        <h1 className="auth-title">Sign in</h1>
        {claim && <p className="muted small">Your plan from Milson will be saved to this account.</p>}
        <div className="field">
          <label htmlFor="login">Email or username</label>
          <input id="login" value={form.login} onChange={set('login')} autoComplete="username" maxLength={150} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={form.password} onChange={set('password')} autoComplete="current-password" maxLength={128} required />
        </div>
        {error && <p className="api-error">{error}</p>}
        <button className="btn btn-orange auth-submit" disabled={sending}>
          {sending ? 'One moment…' : 'Sign in'} <Icon name="arrow" size={18} />
        </button>
        <p className="small muted auth-switch">
          No account yet? Accounts are set up by Miller for each team.{' '}
          <Link to="/book">Book a free call</Link> and we'll create yours.
        </p>
      </motion.form>
    </section>
  )
}

/* ---------- My projects: where every plan is ---------- */

export function MyProjects() {
  const auth = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!auth) return
    let live = true
    api('/auth/me/')
      .then((d) => live && setData(d))
      .catch((err) => {
        if (!live) return
        if (err.status === 401) setAuth(null)
        else setError(err)
      })
    return () => { live = false }
  }, [auth])

  if (!auth) return <Navigate to="/signin?next=/account" replace />

  const signOut = async () => {
    await api('/auth/logout/', { method: 'POST' }).catch(() => {})
    setAuth(null)
  }

  return (
    <section className="container account-page">
      <div className="account-head">
        <div>
          <p className="eyebrow">My projects</p>
          <h1 className="auth-title">Hi {auth.user.name}, here's where you are.</h1>
        </div>
        <div className="hero-actions">
          <Link className="btn btn-orange btn-sm" to="/milson">New plan with Milson</Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
        </div>
      </div>

      {error && <p className="api-error">We couldn't load your projects. Please refresh in a moment.</p>}
      {!data && !error && <div className="skeleton" style={{ height: 220 }} />}
      {data && !data.projects.length && (
        <div className="panel account-empty">
          <MillerAvatar mood="idle" size={140} />
          <p>No projects yet. Tell Milson your idea in one sentence and you'll get a full plan.</p>
          <Link className="btn btn-orange" to="/milson">Start with Milson <Icon name="arrow" size={18} /></Link>
        </div>
      )}
      {data && data.projects.length > 0 && (
        <div className="track-list">
          {data.projects.map((p, i) => (
            <motion.div key={p.id} className="panel track" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <div className="track-top">
                <div>
                  <h3>{p.name}</h3>
                  <p className="small muted">
                    Step {p.step} of 7 · {p.step_title}
                    {p.checked > 0 && ` · ${p.checked} item${p.checked === 1 ? '' : 's'} ticked`}
                    {' · updated '}{new Date(p.updated_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <Link className="btn btn-orange btn-sm" to={`/milson/${p.id}`}>Continue <Icon name="arrow" size={16} /></Link>
              </div>
              <ol className="track-steps" aria-label={`Progress: step ${p.step} of 7`}>
                {STEP_NAMES.map((n, k) => (
                  <li key={n} className={k + 1 < p.step ? 'done' : k + 1 === p.step ? 'now' : ''}>
                    <span />
                    <em>{n}</em>
                  </li>
                ))}
              </ol>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}
