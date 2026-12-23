import { motion } from 'framer-motion'
import {
  siClaude, siClickup, siCoderabbit, siDjango, siExcalidraw, siFathom, siFigma, siGit, siGithub, siGithubcopilot,
  siGooglecalendar, siGooglegemini, siNextdotjs, siNotion, siPostman, siPythonanywhere, siRailway, siVercel,
} from 'simple-icons'

// Brand logos from Simple Icons, drawn in one colour to stay in the Miller palette.
// Tools without a Simple Icons logo (VS Code, AWS, Slack, Codex) show as text.
const ICONS = {
  Claude: siClaude, Gemini: siGooglegemini, Figma: siFigma, ClickUp: siClickup, GitHub: siGithub, Git: siGit,
  Postman: siPostman, Vercel: siVercel, Fathom: siFathom, Copilot: siGithubcopilot, CodeRabbit: siCoderabbit,
  Railway: siRailway, PythonAnywhere: siPythonanywhere, Excalidraw: siExcalidraw, Django: siDjango, 'Next.js': siNextdotjs,
  'Google Calendar': siGooglecalendar, Notion: siNotion,
}

const ALL_TOOLS = ['Claude', 'Gemini', 'Figma', 'ClickUp', 'GitHub', 'VS Code', 'Copilot', 'Slack', 'Fathom', 'Postman', 'Vercel', 'AWS']

export function ToolLogo({ name, size = 22, showName = true }) {
  const icon = ICONS[name]
  return (
    <span className="tool" title={name}>
      {icon ? (
        <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={name}>
          <path d={icon.path} fill="currentColor" />
        </svg>
      ) : (
        <span className="tool-text" aria-hidden={showName}>{name.split(' ').map((w) => w[0]).join('')}</span>
      )}
      {showName && <span className="tool-name">{name}</span>}
    </span>
  )
}

/** A gently scrolling strip of every tool the training uses. */
export default function ToolStrip() {
  const row = [...ALL_TOOLS, ...ALL_TOOLS]
  return (
    <div className="tool-strip" aria-label="Tools your team learns">
      <motion.div className="tool-track" animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 30, ease: 'linear', repeat: Infinity }}>
        {row.map((t, i) => <ToolLogo key={i} name={t} size={26} />)}
      </motion.div>
    </div>
  )
}
