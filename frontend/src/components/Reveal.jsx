import { motion } from 'framer-motion'

/** Fades and lifts its children into place when scrolled into view. */
export function Reveal({ children, delay = 0, y = 28, as = 'div', className, ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } }

/** A grid whose children (motion elements using `item`) appear one by one. */
export function Stagger({ children, className }) {
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="show"
      viewport={{ once: true, margin: '-60px' }}>
      {children}
    </motion.div>
  )
}

/** Splits a headline into words that rise in one after another. */
export function WordsIn({ text, className, delay = 0 }) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="word-mask" aria-hidden="true">
          <motion.span
            className="word"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.8, delay: delay + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  )
}
