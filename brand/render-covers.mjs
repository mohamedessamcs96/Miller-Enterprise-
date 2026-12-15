// Renders the social covers and posts in brand/social/ with headless Chrome.
//   npm i puppeteer-core   (anywhere), then:
//   PUPPETEER=/path/to/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js node brand/render-covers.mjs
// The drawing comes from the website (frontend/src/components/millerPlanet.js).
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(HERE, 'social')
const { millerPlanetSVG } = await import(pathToFileURL(path.join(HERE, '../frontend/src/components/millerPlanet.js')))
const puppeteer = (await import(process.env.PUPPETEER || 'puppeteer-core')).default

const O = '#E8602C', INK = '#1A1A18', CREAM = '#F5F1E8', MUTED = '#6B655C'
const SITE = 'themillerenterprise.com'
const FLAME = 'M50 77C37 77 25 68 25 55C25 48 28 43 30.5 39C28.5 34 28.5 25 32 22.5C35.5 20.5 38 24 38.5 29.5C39.5 25 41 17 44 14.5C47 12.5 52 12.5 55 15C57.5 18 58 25 59.5 30C61 25 63.5 19.5 66.5 20C70 20.5 70 27 68.5 33C69 35 70.5 37 72 39C75 43 76 49 76 54C76 67 64 77 50 77Z'
let n = 0
const mark = (size, color = O) => { const id = 'k' + (n++); return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><path d="M42.5 37L34 45L42.5 53M57.5 37L66 45L57.5 53" fill="none" stroke="#000" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 62Q50 73 62 62" fill="none" stroke="#000" stroke-width="5.5" stroke-linecap="round"/></mask></defs><circle cx="50" cy="50" r="45" fill="none" stroke="${color}" stroke-width="5"/><g transform="translate(50 51) scale(0.92) translate(-50 -50)"><path d="${FLAME}" fill="${color}" mask="url(#${id})"/></g></svg>` }
const word = (s, nameColor, subColor = O) => `<div style="display:inline-flex;flex-direction:column;line-height:.95"><span style="font:800 ${1.85 * s}rem 'Inter Tight';letter-spacing:-.05em;color:${nameColor}">Miller</span><span style="display:block;font:600 ${0.6 * s}rem 'IBM Plex Mono';text-transform:uppercase;color:${subColor};margin-top:${2.2 * s}px;text-align:justify;text-align-last:justify;letter-spacing:.08em">Enterprise</span></div>`
// The logo straight on the picture: white name, orange mark, soft shadow so it reads on sky or sea.
const badge = (s) => `<div style="display:inline-flex;align-items:center;gap:${10 * s}px;filter:drop-shadow(0 ${2 * s}px ${10 * s}px rgba(20,20,18,.55))">${mark(44 * s)}${word(s, '#fff', '#FFA27A')}</div>`

const head = `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&family=Cormorant+Garamond:wght@500;600&display=block" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}svg{display:block}</style>`
const title = (size) => `<div style="font:600 ${size}px 'Cormorant Garamond';letter-spacing:.32em;color:#fff;text-shadow:0 2px 18px rgba(30,30,26,.55);text-transform:uppercase;white-space:nowrap">Miller's Planet</div>`
const tagline = (size) => `<div style="font:500 ${size}px/1 'Cormorant Garamond';color:#fff;text-shadow:0 3px 22px rgba(30,30,26,.6);white-space:nowrap">1 Hour = 7 Years</div>`
const shade = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,38,32,.28),transparent 30%,transparent 62%,rgba(30,32,30,.45))"></div>`
const lockup = (s, nameColor = INK) => `<div style="display:inline-flex;align-items:center;gap:${10 * s}px">${mark(44 * s)}${word(s, nameColor)}</div>`
const STEPS = ['Requirements', 'UI design', 'Plan', 'Architecture', 'Build with AI agents', 'Test & review', 'Deploy']
const scene = (vb, astro) => `<div style="position:absolute;inset:0">${millerPlanetSVG({ viewBox: vb, astro, id: 'c', label: false }).replace('<svg ', '<svg style="width:100%;height:100%" ')}</div>`

const covers = [
  // Facebook 1640x624 (2x of 820x312). Phones cut the sides: everything stays in the middle ~70%.
  ['facebook-cover.png', 1640, 624, `${scene('-140 40 1540 586', 700)}${shade}
    <div style="position:absolute;top:44px;left:0;right:0;display:flex;justify-content:center">${title(50)}</div>
    <div style="position:absolute;bottom:52px;left:0;right:0;display:flex;justify-content:center">${tagline(92)}</div>
    <div style="position:absolute;right:290px;bottom:58px">${badge(1.35)}</div>`],
  // LinkedIn personal 1584x396. The profile photo covers the bottom-left: text and logo on the right.
  ['linkedin-cover.png', 1584, 396, `${scene('80 150 1440 360', 560)}${shade}
    <div style="position:absolute;right:70px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-end;gap:16px">
      ${title(30)}${tagline(68)}<div style="margin-top:8px">${badge(1.3)}</div></div>`],
  // LinkedIn company page 1128x191, rendered at 2x. The page logo covers the left: text and logo on the right.
  ['linkedin-company-cover.png', 2256, 382, `${scene('-60 170 2160 366', 640)}${shade}
    <div style="position:absolute;right:100px;top:0;bottom:0;display:flex;align-items:center;gap:56px">
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:14px">${title(34)}${tagline(78)}</div>${badge(1.8)}</div>`],

  // Post 1 (4:5, Instagram and Facebook): the planet, then what Miller does.
  ['posts/post-1-miller-planet.png', 1080, 1350, `
    <div style="position:absolute;left:0;right:0;top:0;height:800px;overflow:hidden">${scene('190 40 980 726', 700)}${shade}
      <div style="position:absolute;top:56px;left:0;right:0;display:flex;justify-content:center">${title(34)}</div>
      <div style="position:absolute;bottom:46px;left:0;right:0;display:flex;justify-content:center">${tagline(96)}</div></div>
    <div style="position:absolute;left:0;right:0;top:800px;bottom:0;background:${CREAM};padding:52px 72px 56px;display:flex;flex-direction:column">
      <div style="font:600 21px 'IBM Plex Mono';letter-spacing:.16em;text-transform:uppercase;color:${O}">Welcome to Miller</div>
      <div style="font:800 62px/1.02 'Inter Tight';letter-spacing:-.04em;color:${INK};margin-top:18px">Your team builds in weeks<br>what used to take <span style="color:${O}">years.</span></div>
      <div style="font:500 25px/1.45 Inter;color:${MUTED};margin-top:20px;max-width:880px">Hands-on workshops, training and consulting that teach non-technical teams to build their own software and AI agents.</div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">${lockup(1.5)}
        <div style="font:600 27px 'IBM Plex Mono';color:${O}">${SITE}</div></div>
    </div>`],
  // Post 2 (4:5): Milson, the build guide.
  ['posts/post-2-milson.png', 1080, 1350, `
    <div style="position:absolute;inset:0;background:${INK}"></div>
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 85% 12%, rgba(232,96,44,.30), transparent 42%)"></div>
    <div style="position:absolute;inset:0;padding:72px;display:flex;flex-direction:column;color:${CREAM}">
      <div style="display:flex;justify-content:space-between;align-items:center">${lockup(1.35, CREAM)}
        <div style="font:600 20px 'IBM Plex Mono';letter-spacing:.14em;text-transform:uppercase;color:${O}">Meet Milson</div></div>
      <div style="font:800 76px/1 'Inter Tight';letter-spacing:-.045em;margin-top:64px">Tell Milson your idea.<br><span style="color:${O}">Get a 7-step plan.</span></div>
      <div style="margin-top:46px;display:grid;gap:16px">
        <div style="justify-self:end;max-width:640px;background:${O};color:#fff;font:500 27px/1.35 Inter;padding:18px 26px;border-radius:26px 26px 6px 26px">A food delivery app like Talabat</div>
        <div style="display:flex;gap:16px;align-items:flex-end">${mark(64)}
          <div style="max-width:760px;background:${CREAM};color:${INK};font:500 25px/1.42 Inter;padding:20px 26px;border-radius:26px 26px 26px 6px">Here's your plan for <b>QuickBite</b>: user stories, screens to draw, tickets, prompts for your AI agent, tests and how to put it online.</div></div>
      </div>
      <div style="margin-top:52px;position:relative;display:grid;gap:18px">
        <div style="position:absolute;left:23px;top:24px;bottom:24px;width:2px;background:rgba(232,96,44,.45)"></div>
        ${STEPS.map((t, i) => `<div style="position:relative;display:flex;align-items:center;gap:22px;font:600 29px Inter"><span style="width:48px;height:48px;flex:none;border-radius:50%;display:grid;place-items:center;background:${i === 0 ? O : INK};border:2px solid ${O};font:700 21px 'Inter Tight';color:${i === 0 ? '#fff' : O}">${i + 1}</span>${t}</div>`).join('')}
      </div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:end;border-top:1px solid rgba(245,241,232,.18);padding-top:30px">
        <div style="font:500 24px/1.4 Inter;color:#b9b3a8">Not another AI that jumps into code.<br>Real software engineering, step by step.</div>
        <div style="font:600 25px 'IBM Plex Mono';color:${O};text-align:right">${SITE}<br><span style="color:${CREAM}">/milson</span></div></div>
    </div>`],
  // Post 3 (4:5): we teach, we don't build for you.
  ['posts/post-3-we-teach.png', 1080, 1350, `
    <div style="position:absolute;inset:0;background:${CREAM}"></div>
    <div style="position:absolute;inset:0;padding:72px;display:flex;flex-direction:column;color:${INK}">
      <div style="display:flex;justify-content:space-between;align-items:center">${lockup(1.35)}
        <div style="font:600 20px 'IBM Plex Mono';letter-spacing:.14em;text-transform:uppercase;color:${O}">How we work</div></div>
      <div style="font:800 92px/0.98 'Inter Tight';letter-spacing:-.045em;margin-top:80px">We don't build it<br>for you.</div>
      <div style="font:800 92px/0.98 'Inter Tight';letter-spacing:-.045em;color:${O};margin-top:12px">We teach your team<br>to build it.</div>
      <div style="font:500 28px/1.45 Inter;color:${MUTED};margin-top:36px;max-width:860px">Your own people learn the whole journey, from idea to a tested, live product. Then they keep running it without us.</div>
      <div style="margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:18px">
        ${[['01', 'Turn an idea into clear requirements'], ['02', 'Design the screens in Figma'], ['03', 'Build with AI agents: Claude, Codex, Copilot'], ['04', 'Test, review and put it online']].map(([n, t]) => `
          <div style="background:#fff;border:1px solid rgba(26,26,24,.1);border-radius:22px;padding:32px 30px;display:grid;gap:12px;min-height:170px;align-content:start">
            <span style="font:600 18px 'IBM Plex Mono';color:${O}">${n}</span><span style="font:600 29px/1.3 Inter">${t}</span></div>`).join('')}
      </div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:24px">
        <div style="display:flex;gap:10px">${['Workshops', 'Training', 'Consulting'].map((t) => `<span style="font:600 20px Inter;padding:10px 18px;border-radius:999px;border:1.5px solid rgba(26,26,24,.18)">${t}</span>`).join('')}</div>
        <div style="text-align:right;font:600 24px 'IBM Plex Mono';color:${O}">Book a free call<br><span style="color:${INK}">${SITE}</span></div></div>
    </div>`],
  // Post 4 (4:5): the live counter, since Interstellar came out. Miller minutes change every ~42 days.
  ['posts/post-4-since-2014.png', 1080, 1350, (() => {
    const start = new Date(2014, 11, 6), now = new Date()
    const ms = now - start
    const sec = ms / ((7 * 365.25 * 86400 * 1000) / 3600)
    let years = now.getFullYear() - 2014
    if (now < new Date(now.getFullYear(), 11, 6)) years -= 1
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60)
    const dial = (100 * m) / 60
    return `
    <div style="position:absolute;left:0;right:0;top:0;height:520px;overflow:hidden">${scene('260 40 980 472', 720)}${shade}
      <div style="position:absolute;top:56px;left:0;right:0;display:flex;justify-content:center">${title(32)}</div></div>
    <div style="position:absolute;left:0;right:0;top:520px;bottom:0;background:${INK};color:${CREAM};padding:56px 72px 64px;display:flex;flex-direction:column">
      <div style="font:600 21px 'IBM Plex Mono';letter-spacing:.16em;text-transform:uppercase;color:${O}">Since Interstellar came out · 6 Dec 2014</div>
      <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;margin-top:40px">
        <div><div style="font:800 96px/0.95 'Inter Tight';letter-spacing:-.05em">${years} years</div><div style="font:500 26px Inter;color:#b9b3a8;margin-top:12px">have passed on Earth</div></div>
        <div style="font:800 64px 'Inter Tight';color:${O}">≈</div>
        <div style="text-align:right"><div style="font:800 96px/0.95 'Inter Tight';letter-spacing:-.05em;color:${O}">${h}h ${m}m</div><div style="font:500 26px Inter;color:#b9b3a8;margin-top:12px">on Miller, only</div></div>
      </div>
      <div style="margin-top:36px;height:10px;border-radius:5px;background:rgba(245,241,232,.14);overflow:hidden"><div style="width:${dial}%;height:100%;background:${O}"></div></div>
      <div style="font:800 68px/1.02 'Inter Tight';letter-spacing:-.04em;margin-top:64px">What could your team build<br>in <span style="color:${O}">one hour on Miller?</span></div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">${lockup(1.35, CREAM)}
        <div style="font:600 26px 'IBM Plex Mono';color:${O}">${SITE}</div></div>
    </div>`
  })()],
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
