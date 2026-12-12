import { motion } from 'framer-motion'
import { item } from '../motion.js'

/** A card with a soft orange spotlight that follows the cursor. */
export default function Card({ children, className = '', ...rest }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <motion.div
      variants={item}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`card ${className}`}
      onPointerMove={onMove}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
