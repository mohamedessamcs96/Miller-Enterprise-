import { useEffect, useRef, useState } from 'react'

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Types its text out letter by letter, then calls onDone. Remount (key) to type new text. */
export default function Typed({ text, onDone }) {
  const [n, setN] = useState(reduced ? text.length : 0)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })
  useEffect(() => {
    if (n >= text.length) {
      const t = setTimeout(() => done.current?.(), 250)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setN((x) => Math.min(text.length, x + 2)), 18)
    return () => clearTimeout(t)
  }, [n, text])
  return <>{text.slice(0, n)}{n < text.length && <span className="caret" aria-hidden="true" />}</>
}
