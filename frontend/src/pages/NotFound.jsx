import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MillerMark } from '../components/Logo.jsx'

export default function NotFound() {
  return (
    <section className="container notfound">
      <motion.div animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <MillerMark size={120} />
      </motion.div>
      <h1>Lost in space</h1>
      <p className="muted">This page drifted out of orbit.</p>
      <Link to="/" className="btn btn-orange">Back to Earth</Link>
    </section>
  )
}
