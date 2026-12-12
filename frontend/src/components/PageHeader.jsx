import { motion } from 'framer-motion'
import { WordsIn } from './Reveal.jsx'

export default function PageHeader({ eyebrow, title, lead }) {
  return (
    <header className="page-header container">
      <motion.p className="eyebrow" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}>
        {eyebrow}
      </motion.p>
      <h1><WordsIn text={title} delay={0.1} /></h1>
      {lead && (
        <motion.p className="lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}>
          {lead}
        </motion.p>
      )}
    </header>
  )
}
