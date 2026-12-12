import { motion } from 'framer-motion'
import { MillerMark } from './Logo.jsx'

const MOODS = {
  idle: { body: { y: [0, -8, 0] }, time: { duration: 4, repeat: Infinity, ease: 'easeInOut' }, label: 'Listening' },
  thinking: { body: { scale: [1, 0.96, 1] }, time: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }, label: 'Thinking…' },
  speaking: { body: { scale: [1, 1.05, 0.99, 1.04, 1] }, time: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }, label: 'Speaking' },
}

/** Miller, the logo as a character you talk to: it floats, thinks and speaks. */
export default function MillerAvatar({ mood = 'idle', size = 220, showStatus = true }) {
  const m = MOODS[mood] || MOODS.idle
  return (
    <div className={`avatar avatar-${mood}`} style={{ width: size }}>
      <div className="avatar-stage" style={{ width: size, height: size }}>
        <motion.span className="avatar-orbit" animate={{ rotate: 360 }}
          transition={{ duration: mood === 'thinking' ? 2.2 : 18, repeat: Infinity, ease: 'linear' }}>
          <i />
        </motion.span>
        <motion.div key={mood} animate={m.body} transition={m.time}>
          <MillerMark size={size * 0.74} />
        </motion.div>
      </div>
      {showStatus && (
        <div className="avatar-status">
          <div className="voice" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <motion.span key={`${mood}-${i}`}
                animate={mood === 'speaking' ? { scaleY: [0.3, 1, 0.45, 0.85, 0.3] } : { scaleY: mood === 'thinking' ? [0.2, 0.5, 0.2] : 0.2 }}
                transition={{ duration: 0.6 + (i % 3) * 0.15, repeat: Infinity, delay: i * 0.06 }} />
            ))}
          </div>
          <span>{m.label}</span>
        </div>
      )}
    </div>
  )
}
