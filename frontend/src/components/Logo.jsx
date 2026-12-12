/**
 * The Miller mark, in one colour: the ball is Miller's planet, and the flame is
 * a face: the < > code brackets are its eyes and a smile is cut out below them.
 */
const MARK_COLOR = '#E8602C'

const FLAME =
  'M50 77C37 77 25 68 25 55C25 48 28 43 30.5 39C28.5 34 28.5 25 32 22.5C35.5 20.5 38 24 38.5 29.5' +
  'C39.5 25 41 17 44 14.5C47 12.5 52 12.5 55 15C57.5 18 58 25 59.5 30C61 25 63.5 19.5 66.5 20' +
  'C70 20.5 70 27 68.5 33C69 35 70.5 37 72 39C75 43 76 49 76 54C76 67 64 77 50 77Z'
const BRACKETS = 'M42.5 37L34 45L42.5 53M57.5 37L66 45L57.5 53'
const SMILE = 'M38 62Q50 73 62 62'

export function MillerMark({ size = 40, color = MARK_COLOR }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="miller-mark">
      <defs>
        <mask id="miller-brackets" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill="#fff" />
          <path d={BRACKETS} fill="none" stroke="#000" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <path d={SMILE} fill="none" stroke="#000" strokeWidth="5.5" strokeLinecap="round" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="5" />
      <g transform="translate(50 51) scale(0.92) translate(-50 -50)">
        <path d={FLAME} fill={color} mask="url(#miller-brackets)" />
      </g>
    </svg>
  )
}

export default function Logo({ compact = false }) {
  return (
    <span className="logo">
      <MillerMark size={compact ? 34 : 44} />
      <span className="logo-text">
        <span className="logo-name">Miller</span>
        {!compact && <span className="logo-sub">Enterprise</span>}
      </span>
    </span>
  )
}
