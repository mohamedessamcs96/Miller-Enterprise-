// Renders the social covers in brand/social/ with headless Chrome.
//   npm i puppeteer-core   (anywhere), then:
//   PUPPETEER=/path/to/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js node brand/render-covers.mjs
// The drawing comes from the website (frontend/src/components/millerPlanet.js).
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(HERE, 'social')
const { millerPlanetSVG } = await import(pathToFileURL(path.join(HERE, '../frontend/src/components/millerPlanet.js')))
const puppeteer = (await import(process.env.PUPPETEER || 'puppeteer-core')).default

const O = '#E8602C', INK = '#1A1A18'
const FLAME = 'M50 77C37 77 25 68 25 55C25 48 28 43 30.5 39C28.5 34 28.5 25 32 22.5C35.5 20.5 38 24 38.5 29.5C39.5 25 41 17 44 14.5C47 12.5 52 12.5 55 15C57.5 18 58 25 59.5 30C61 25 63.5 19.5 66.5 20C70 20.5 70 27 68.5 33C69 35 70.5 37 72 39C75 43 76 49 76 54C76 67 64 77 50 77Z'
let n = 0
const mark = (size, color = O) => { const id = 'k' + (n++); return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><path d="M42.5 37L34 45L42.5 53M57.5 37L66 45L57.5 53" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 62Q50 73 62 62" fill="none" stroke="#000" stroke-width="5.5" stroke-linecap="round"/></mask></defs><circle cx="50" cy="50" r="45" fill="none" stroke="${color}" stroke-width="5"/><g transform="translate(50 51) scale(0.92) translate(-50 -50)"><path d="${FLAME}" fill="${color}" mask="url(#${id})"/></g></svg>` }
const word = (s, nameColor) => `<div style="display:inline-flex;flex-direction:column;line-height:.95"><span style="font:800 ${1.85 * s}rem 'Inter Tight';letter-spacing:-.05em;color:${nameColor}">Miller</span><span style="display:block;font:600 ${0.6 * s}rem 'IBM Plex Mono';text-transform:uppercase;color:${O};margin-top:${2.2 * s}px;text-align:justify;text-align-last:justify;letter-spacing:.08em">Enterprise</span></div>`
// The logo sits on a soft cream badge so it reads on any part of the picture.
const badge = (s) => `<div style="display:inline-flex;align-items:center;gap:${10 * s}px;padding:${10 * s}px ${16 * s}px ${10 * s}px ${12 * s}px;border-radius:${16 * s}px;background:rgba(245,241,232,.9);box-shadow:0 ${8 * s}px ${24 * s}px rgba(26,26,24,.25)">${mark(44 * s)}${word(s, INK)}</div>`

const head = `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&family=IBM+Plex+Mono:wght@600&family=Cormorant+Garamond:wght@500;600&display=block" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}svg{display:block}</style>`
const title = (size) => `<div style="font:600 ${size}px 'Cormorant Garamond';letter-spacing:.32em;color:#fff;text-shadow:0 2px 18px rgba(30,30,26,.55);text-transform:uppercase;white-space:nowrap">Miller's Planet</div>`
const tagline = (size) => `<div style="font:500 ${size}px/1 'Cormorant Garamond';color:#fff;text-shadow:0 3px 22px rgba(30,30,26,.6);white-space:nowrap">1 Hour = 7 Years</div>`
const shade = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,38,32,.28),transparent 30%,transparent 62%,rgba(30,32,30,.45))"></div>`
const scene = (vb, astro) => `<div style="position:absolute;inset:0">${millerPlanetSVG({ viewBox: vb, astro, id: 'c', label: false }).replace('<svg ', '<svg style="width:100%;height:100%" ')}</div>`

const covers = [
  // Facebook 1640x624 (2x of 820x312). Phones cut the sides: everything stays in the middle ~70%.
  ['facebook-cover.png', 1640, 624, `${scene('-140 40 1540 586', 700)}${shade}
    <div style="position:absolute;top:44px;left:0;right:0;display:flex;justify-content:center">${title(50)}</div>
    <div style="position:absolute;bottom:52px;left:0;right:0;display:flex;justify-content:center">${tagline(92)}</div>
    <div style="position:absolute;right:290px;bottom:62px">${badge(1.05)}</div>`],
  // LinkedIn personal 1584x396. The profile photo covers the bottom-left: text and logo on the right.
  ['linkedin-cover.png', 1584, 396, `${scene('80 150 1440 360', 560)}${shade}
    <div style="position:absolute;right:70px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-end;gap:16px">
      ${title(30)}${tagline(68)}<div style="margin-top:8px">${badge(1.05)}</div></div>`],
  // LinkedIn company page 1128x191, rendered at 2x. The page logo covers the left: text and logo on the right.
  ['linkedin-company-cover.png', 2256, 382, `${scene('-60 170 2160 366', 640)}${shade}
    <div style="position:absolute;right:100px;top:0;bottom:0;display:flex;align-items:center;gap:56px">
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:14px">${title(34)}${tagline(78)}</div>${badge(1.4)}</div>`],
]

const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage()
for (const [file, w, h, inner] of covers) {
  await p.setViewport({ width: w, height: h })
  await p.setContent(`<!doctype html><html><head>${head}</head><body style="width:${w}px;height:${h}px;overflow:hidden"><div style="position:relative;width:100%;height:100%">${inner}</div></body></html>`, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 300))
  await p.screenshot({ path: path.join(OUT, file) })
  console.log('wrote', file)
}
await b.close()
