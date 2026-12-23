import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { NAV } from '../nav.js'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Logo />
          <p className="muted footer-tag">Non-technical teams, building their own solutions.</p>
          <p className="muted small">Cairo · Berlin · Workshops in Egyptian Arabic or English</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {NAV.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          <Link to="/method">How we teach</Link>
          <Link to="/book">Book a call</Link>
        </nav>
        <div className="footer-contact">
          <p className="eyebrow">Try it free</p>
          <p className="muted">Start with a free workshop sample and a 30-minute call about your team.</p>
        </div>
      </div>
      <div className="container footer-bottom muted small">
        © {YEAR} Miller Enterprise · themillerenterprise.com
      </div>
    </footer>
  )
}
