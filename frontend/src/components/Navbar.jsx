import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion'
import Logo from './Logo.jsx'
import Icon from './Icon.jsx'
import { NAV } from '../nav.js'
import { setAuth, useAuth } from '../auth.js'
import { api } from '../api.js'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const auth = useAuth()
  const account = !auth ? { to: '/signin', label: 'Sign in' }
    : auth.user.staff ? { to: '/dashboard', label: 'Dashboard' } : { to: '/account', label: 'My projects' }
  const signOut = async () => {
    await api('/auth/logout/', { method: 'POST' }).catch(() => {})
    setAuth(null)
    setOpen(false)
  }
  const [menuPath, setMenuPath] = useState(pathname)
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setOpen(false)
  }
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  return (
    <motion.nav className={`nav ${scrolled ? 'nav-scrolled' : ''}`}
      initial={{ y: -80 }} animate={{ y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
      <div className="container nav-inner">
        <Link to="/" aria-label="Miller home"><Logo /></Link>
        <ul className="nav-links">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.to === '/'}>
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span layoutId="nav-pill" className="nav-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                    )}
                    <span className="nav-label">{n.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <NavLink to={account.to} className="nav-account">
          <Icon name="user" size={16} /> {account.label}
        </NavLink>
        {auth && <button type="button" className="nav-signout" onClick={signOut}>Sign out</button>}
        <Link to="/book" className="btn btn-orange btn-sm nav-cta">Book a call</Link>
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            {[...NAV, account, { to: '/book', label: 'Book a call' }].map((n, i) => (
              <motion.div key={n.to} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.04 * i }}>
                <NavLink to={n.to} end={n.to === '/'}>{n.label}</NavLink>
              </motion.div>
            ))}
            {auth && <button type="button" className="nav-signout-mobile" onClick={signOut}>Sign out</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
