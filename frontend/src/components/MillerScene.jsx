import { motion } from 'framer-motion'

const FILM_URL = 'https://en.wikipedia.org/wiki/Interstellar_(film)'

/**
 * Our own drawing of an ocean planet with a giant wave, in the site's colours.
 * Not a film still: studio images need a licence to use on a company site.
 */
export default function MillerScene() {
  return (
    <figure className="scene">
      <svg viewBox="0 0 1200 420" role="img" aria-label="Drawing of an ocean planet: a tiny astronaut stands in shallow water as a giant wave rises on the horizon">
        <defs>
          <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141412" />
            <stop offset="0.75" stopColor="#3a2a20" />
            <stop offset="1" stopColor="#e8602c" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="scene-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a4a40" />
            <stop offset="1" stopColor="#1a1a18" />
          </linearGradient>
          <linearGradient id="scene-wave" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a7a6c" />
            <stop offset="1" stopColor="#3a302a" />
          </linearGradient>
        </defs>
        <rect width="1200" height="420" fill="url(#scene-sky)" />
        {/* A huge body far away, lighting the sky */}
        <circle cx="960" cy="90" r="150" fill="none" stroke="#f5f1e8" strokeOpacity="0.12" strokeWidth="2" />
        <circle cx="960" cy="90" r="118" fill="#f5f1e8" fillOpacity="0.05" />
        <ellipse cx="960" cy="90" rx="230" ry="26" fill="none" stroke="#e8602c" strokeOpacity="0.5" strokeWidth="3" />
        {/* The wave, slowly rising */}
        <motion.g initial={{ y: 60 }} animate={{ y: [60, 0, 8, 0] }} transition={{ duration: 9, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}>
          <path d="M-20 300 C 160 298 280 230 390 150 C 450 104 540 82 610 104 C 668 122 676 168 636 178 C 606 186 590 160 606 148 C 660 170 700 240 760 272 C 820 296 900 300 980 300 Z" fill="url(#scene-wave)" />
          <path d="M300 214 C 360 168 420 116 500 96 C 570 82 640 100 652 138 C 658 162 630 180 610 166" fill="none" stroke="#f5f1e8" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
        </motion.g>
        <rect y="298" width="1200" height="122" fill="url(#scene-sea)" />
        {[318, 340, 366, 394].map((y, i) => (
          <motion.line key={y} x1="0" x2="1200" y1={y} y2={y} stroke="#f5f1e8" strokeOpacity={0.08 + i * 0.03} strokeDasharray="40 60"
            animate={{ strokeDashoffset: [0, -100] }} transition={{ duration: 6 - i, repeat: Infinity, ease: 'linear' }} />
        ))}
        {/* A tiny astronaut, knee-deep in water */}
        <g transform="translate(860 300)" fill="#f5f1e8">
          <circle cx="0" cy="0" r="9" />
          <rect x="-9" y="9" width="18" height="24" rx="5" />
          <rect x="-14" y="12" width="5" height="18" rx="2.5" />
          <rect x="9" y="12" width="5" height="18" rx="2.5" />
          <rect x="-8" y="32" width="6" height="10" rx="2" />
          <rect x="2" y="32" width="6" height="10" rx="2" />
          <circle cx="2" cy="-1" r="4" fill="#e8602c" />
        </g>
        <ellipse cx="860" cy="342" rx="24" ry="4" fill="#f5f1e8" fillOpacity="0.25" />
      </svg>
      <figcaption>
        <strong>An imaginary planet.</strong> Miller is the ocean planet from the film <em>Interstellar</em> (2014), where
        one hour on the planet is seven years on Earth. We borrowed the idea, not the planet.{' '}
        <a href={FILM_URL} target="_blank" rel="noreferrer" className="link-arrow">About the film →</a>
      </figcaption>
    </figure>
  )
}
