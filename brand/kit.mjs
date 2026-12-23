// Shared pieces for the brand renders: colours, the logo, fonts, photos and headless Chrome.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const HERE = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.join(HERE, '..')
export const { millerPlanetSVG } = await import(pathToFileURL(path.join(ROOT, 'frontend/src/components/millerPlanet.js')))
const puppeteer = (await import(process.env.PUPPETEER || 'puppeteer-core')).default

export const O = '#E8602C', OD = '#B4421A', INK = '#1A1A18', CREAM = '#F5F1E8', PAPER = '#FBF8F2', MUTED = '#6B655C', SOFT = '#F8DFD1', LINE = '#E4DCCB'
export const SITE = 'themillerenterprise.com'

const FLAME = 'M50 77C37 77 25 68 25 55C25 48 28 43 30.5 39C28.5 34 28.5 25 32 22.5C35.5 20.5 38 24 38.5 29.5C39.5 25 41 17 44 14.5C47 12.5 52 12.5 55 15C57.5 18 58 25 59.5 30C61 25 63.5 19.5 66.5 20C70 20.5 70 27 68.5 33C69 35 70.5 37 72 39C75 43 76 49 76 54C76 67 64 77 50 77Z'
let n = 0
export const mark = (size, color = O) => { const id = 'k' + (n++); return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="display:block;flex:none"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><path d="M42.5 37L34 45L42.5 53M57.5 37L66 45L57.5 53" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 62Q50 73 62 62" fill="none" stroke="#000" stroke-width="5.5" stroke-linecap="round"/></mask></defs><circle cx="50" cy="50" r="45" fill="none" stroke="${color}" stroke-width="5"/><g transform="translate(50 51) scale(0.92) translate(-50 -50)"><path d="${FLAME}" fill="${color}" mask="url(#${id})"/></g></svg>` }
const word = (s, nameColor, subColor = O) => `<div dir="ltr" style="display:inline-flex;flex-direction:column;line-height:.95"><span style="font:800 ${1.85 * s}rem 'Inter Tight';letter-spacing:-.05em;color:${nameColor}">Miller</span><span style="display:block;font:600 ${0.6 * s}rem 'IBM Plex Mono';text-transform:uppercase;color:${subColor};margin-top:${2.2 * s}px;text-align:justify;text-align-last:justify;letter-spacing:.08em">Enterprise</span></div>`
export const lockup = (s, nameColor = INK, markColor = O) => `<div dir="ltr" style="display:inline-flex;align-items:center;gap:${10 * s}px">${mark(44 * s, markColor)}${word(s, nameColor, markColor)}</div>`
export const scene = (vb, astro, id = 'c') => `<div style="position:absolute;inset:0">${millerPlanetSVG({ viewBox: vb, astro, id, label: false }).replace('<svg ', '<svg style="width:100%;height:100%;display:block" ')}</div>`
export const shade = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,38,32,.28),transparent 30%,transparent 62%,rgba(30,32,30,.45))"></div>`

// Photos go in as data URLs: a page made with setContent cannot read file:// paths.
export const photo = (rel) => `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, rel)).toString('base64')}`

export const head = `<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Cairo:wght@400;500;600;700&family=Inter+Tight:wght@700;800&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&family=Cormorant+Garamond:wght@500;600&display=block" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{-webkit-font-smoothing:antialiased}
.ar{font-family:Cairo,sans-serif}.h{font-family:Alexandria,sans-serif;font-weight:800;letter-spacing:-.01em}
.en{font-family:Inter,sans-serif}.eh{font-family:'Inter Tight',sans-serif;font-weight:800;letter-spacing:-.035em}
.mono{font-family:'IBM Plex Mono',monospace}.o{color:${O}}</style>`

export async function browser() {
  return puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
}

export async function load(page, w, h, body, { dir = 'rtl', lang = 'ar', css = '' } = {}) {
  await page.setViewport({ width: w, height: h })
  await page.setContent(`<!doctype html><html dir="${dir}" lang="${lang}"><head><meta charset="utf-8">${head}<style>${css}</style></head><body>${body}</body></html>`, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 300))
}
