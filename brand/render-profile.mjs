// The company profile PDF (A4, English) to send to companies, e.g. on LinkedIn.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-profile.mjs
// Writes brand/profile/miller-company-profile.pdf and a PNG of every page for checking.
import fs from 'node:fs'
import path from 'node:path'
import { HERE, O, OD, INK, CREAM, PAPER, MUTED, SOFT, LINE, SITE, lockup, mark, scene, shade, photo, browser, load } from './kit.mjs'

const { PROJECTS, BUILDS } = await import('../frontend/src/data/projects.js')
const OUT = path.join(HERE, 'profile')
const W = 794, H = 1123 // A4 at 96 dpi
const BOOK = `https://${SITE}/book`
const LINKEDIN = 'https://www.linkedin.com/in/mhmdessam96/'

const page = (n, bg, inner, color = INK) => `<section class="pg" style="background:${bg};color:${color}">${inner}
  ${n ? `<div class="foot" style="color:${color === INK ? MUTED : '#9d978c'}"><span>Miller Enterprise · Company profile 2026</span><span>${n}</span></div>` : ''}</section>`
const eyebrow = (t, c = O) => `<p class="eb" style="color:${c}">${t}</p>`
const h2 = (t) => `<h2>${t}</h2>`

const css = `
@page{size:A4;margin:0}
body{font-family:Inter,sans-serif;color:${INK}}
.pg{position:relative;width:${W}px;height:${H}px;overflow:hidden;padding:56px 60px 70px;page-break-after:always;display:flex;flex-direction:column}
.foot{position:absolute;left:60px;right:60px;bottom:28px;display:flex;justify-content:space-between;font:500 10px 'IBM Plex Mono';letter-spacing:.06em;text-transform:uppercase}
.eb{font:600 11px 'IBM Plex Mono';letter-spacing:.14em;text-transform:uppercase}
h2{font:800 32px/1.1 'Inter Tight';letter-spacing:-.018em;margin-top:10px}
h3{font:700 16px/1.25 'Inter Tight';letter-spacing:-.01em}
p,li{font-size:12.5px;line-height:1.55}
.muted{color:${MUTED}}
.card{background:#fff;border:1px solid ${LINE};border-radius:14px;padding:18px 18px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
.chip{display:inline-block;font:600 10.5px Inter;padding:4px 10px;border-radius:999px;background:${SOFT};color:${OD};margin:0 4px 4px 0}
a{color:inherit;text-decoration:none}
table{width:100%;border-collapse:collapse}
td,th{text-align:left;vertical-align:top;padding:10px 10px;border-bottom:1px solid ${LINE};font-size:11.5px;line-height:1.45}
th{font:600 10px 'IBM Plex Mono';letter-spacing:.1em;text-transform:uppercase;color:${MUTED};padding-top:0}
.num{width:26px;height:26px;border-radius:50%;background:${O};color:#fff;display:grid;place-items:center;font:700 12px Inter;flex:none}`

// Page 1: cover.
const cover = page(0, INK, `
  <div style="position:absolute;left:0;right:0;top:0;height:640px">${scene('300 40 640 520', 700, 'cv')}${shade}
    <div style="position:absolute;top:44px;left:56px">${lockup(1.35, '#fff', O)}</div>
    <div style="position:absolute;top:52px;right:56px;font:600 11px 'IBM Plex Mono';letter-spacing:.14em;color:#fff;text-transform:uppercase">Company profile · 2026</div></div>
  <div style="position:absolute;left:60px;right:60px;top:672px;bottom:56px;display:flex;flex-direction:column;color:${CREAM}">
    ${eyebrow('Workshops · Training · Consulting')}
    <div style="font:800 48px/1.06 'Inter Tight';letter-spacing:-.022em;margin-top:16px">Your team builds its own<br>software and AI agents.<br><span style="color:${O}">We teach them how.</span></div>
    <p style="font-size:15px;line-height:1.55;color:#cfc8bb;margin-top:20px;max-width:560px">Miller trains non-technical teams, in operations, sales, HR and admin, to turn their own problems into live, tested software, with AI agents doing the heavy lifting.</p>
    <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:end;border-top:1px solid rgba(245,241,232,.16);padding-top:18px">
      <div style="font:500 12px/1.6 Inter;color:#cfc8bb">Egypt and the Arab world · Arabic or English<br>On-site and live online</div>
      <a href="https://${SITE}" style="font:600 14px 'IBM Plex Mono';color:${O}">${SITE}</a></div>
  </div>`, CREAM)

// Page 2: the problem, our answer, what teams learn, who it's for.
const LEARN = [
  ['Build software & AI agents', 'Your people build the internal apps, dashboards and AI agents they need. We teach, guide and review.', 'A sales team builds an agent that logs WhatsApp orders and sends the manager a daily summary.'],
  ['Deploy', 'Put it online safely: hosting, domains, sign-in and automatic updates, on free tiers where possible.', 'An HR team puts its own request app live on the company subdomain in an afternoon.'],
  ['Test', 'AI writes code fast, but it needs checking. Your team learns to test apps and agents and review AI-written code.', 'Before launch, a team tests its booking agent on 200 real customer questions.'],
  ['Consulting', 'Choose what to build first, which AI tools are safe for your data, and how to grow skills inside the team.', 'A one-page plan: the first three tools your team should build, in order.'],
]
const why = page(2, PAPER, `
  ${eyebrow('Why Miller')}
  ${h2('Companies want AI. Few have engineers to spare.')}
  <div class="grid3" style="margin-top:18px">
    ${[['No engineers free', 'Every small internal tool waits in the IT queue, or never gets built.'], ['AI tools go unused', 'Subscriptions are paid for, but people don\'t know what to build with them.'], ['Outsourcing doesn\'t stick', 'An agency builds it, leaves, and nobody inside can change it.']].map(([t, d]) => `
      <div class="card"><h3>${t}</h3><p class="muted" style="margin-top:6px">${d}</p></div>`).join('')}
  </div>
  <div style="margin-top:18px;background:${INK};color:${CREAM};border-radius:16px;padding:24px 26px;display:flex;gap:20px;align-items:center">
    ${mark(54)}
    <div><div style="font:800 22px/1.2 'Inter Tight';letter-spacing:-.015em">We don't build it for you. <span style="color:${O}">We teach your team to build it.</span></div>
    <p style="color:#cfc8bb;margin-top:6px">We work inside your team, on your real problems, tools and data. Your people do the building; we teach, coach and review. When we leave, the product and the skills stay with you.</p></div>
  </div>
  <div style="margin-top:22px">${eyebrow('What your team learns')}</div>
  <div class="grid2" style="margin-top:12px">
    ${LEARN.map(([t, d, e], i) => `<div class="card"><div style="display:flex;gap:10px;align-items:center"><span class="num">${i + 1}</span><h3>${t}</h3></div>
      <p style="margin-top:6px;font-size:12px">${d}</p><p class="muted" style="margin-top:6px;font-size:11px;border-left:2px solid ${O};padding-left:10px"><b style="color:${INK}">Example:</b> ${e}</p></div>`).join('')}
  </div>
  <div style="margin-top:20px">${eyebrow('Who we work with')}</div>
  <div class="grid3" style="margin-top:12px">
    ${[['Non-technical teams', 'Operations, sales, HR and admin teams in companies of 20–300 people.'], ['Teams with unused AI tools', 'Companies that bought AI tools but whose people don\'t use them yet.'], ['Programs for members', 'Incubators, universities and associations that want their members to build.']].map(([t, d]) => `
      <div style="border-top:3px solid ${O};padding-top:10px"><h3>${t}</h3><p class="muted" style="margin-top:4px">${d}</p></div>`).join('')}
  </div>`)

// Page 3: programmes.
const OFFERS = [
  ['Free sample', 'A free online workshop sample and a 30-minute intro call.', 'Online', 'Free'],
  ['Miller Build Day', 'A one-day hackathon on your own problems.', 'One day on-site · teams of 3–4', 'Every team leaves with a working prototype'],
  ['Miller Build Sprint', 'From idea to a live product in two days.', 'Two days on-site · 8–20 people', 'Every team demos a live, tested solution it built'],
  ['Miller Team Training', 'The full journey, from first idea to a live, tested app.', '9 modules, 46 lessons · live + recordings', 'Your team can plan, design, build, test and launch on its own'],
  ['Miller Studio', 'A Miller coach works alongside your team while it builds its own product.', '4–8 weeks', 'Your product, live, built by your people'],
  ['Miller Care', 'Office hours, code reviews and help when your team gets stuck.', 'Monthly', 'Your team keeps moving after the training'],
]
const MODULES = ['The reality of building software', 'From your problem to requirements', 'Design', 'Working as a build team', 'Quality with AI', 'Planning the architecture', 'Diagrams and data', 'Building with AI agents', 'Testing and going live']
const programs = page(3, PAPER, `
  ${eyebrow('Programmes')}
  ${h2('Start small. Go as deep as your team needs.')}
  <p class="muted" style="margin-top:8px;max-width:600px">Every engagement is customised: we start from your team's real problems, tools and data. Sessions run in Egyptian Arabic or English.</p>
  <table style="margin-top:20px"><tr><th style="width:150px">Programme</th><th>What it is</th><th style="width:150px">Format</th><th style="width:170px">Outcome</th></tr>
    ${OFFERS.map(([n, d, f, o]) => `<tr><td><b style="font:700 13px 'Inter Tight'">${n}</b></td><td>${d}</td><td class="muted">${f}</td><td>${o}</td></tr>`).join('')}
  </table>
  <div class="grid2" style="margin-top:24px;align-items:start">
    <div class="card" style="background:${INK};color:${CREAM};border:0">
      ${eyebrow('Build Sprint · two days')}
      ${[['Day 1', ['Find the real problem', 'Interview a colleague, write user stories with AI'], ['Design it', 'Sketch the screens, refine them in Figma'], ['Plan as a team', 'Tickets and a mini sprint in ClickUp']], ['Day 2', ['Build with AI agents', 'Plan first, then let the agent write the code'], ['Test and make it safe', 'Review AI code, protect data and secrets'], ['Deploy and demo', 'Put it online, present it to managers']]].map(([d, ...steps]) => `
        <div style="margin-top:14px"><div style="font:700 12px Inter;color:${O}">${d}</div>
        ${steps.map(([t, s]) => `<div style="margin-top:8px"><div style="font:600 12.5px Inter">${t}</div><div style="font-size:11px;color:#b9b3a8">${s}</div></div>`).join('')}</div>`).join('')}
    </div>
    <div class="card">
      ${eyebrow('Team Training · 9 modules')}
      <ol style="list-style:none;margin-top:10px;display:grid;gap:7px">
        ${MODULES.map((m, i) => `<li style="display:flex;gap:10px;align-items:center;font-size:12px"><span style="font:600 10.5px 'IBM Plex Mono';color:${O};width:18px">${String(i + 1).padStart(2, '0')}</span>${m}</li>`).join('')}
      </ol>
      <div style="margin-top:12px">${['Claude', 'Gemini', 'Figma', 'ClickUp', 'GitHub', 'VS Code', 'Copilot', 'Postman', 'Vercel'].map((t) => `<span class="chip">${t}</span>`).join('')}</div>
    </div>
  </div>
  <p class="muted" style="margin-top:14px;font-size:11px">Prices depend on team size and format; we send a quote after the free call.</p>`)

// Page 4: proof, method and how an engagement works.
const proof = page(4, PAPER, `
  ${eyebrow('Client story · Falcon Shipping')}
  ${h2('A shipping company\'s own team built its fleet management system.')}
  <div style="display:grid;grid-template-columns:260px 1fr;gap:22px;margin-top:20px;align-items:start">
    <img src="${photo('frontend/public/work/falcon-shipping.jpg')}" style="width:100%;border-radius:14px;display:block">
    <div>
      <p>Falcon Shipping's team, not a software company, built one system for every ship in the fleet: <b>reports, certificates, crew, stores, accounts and engineering plans</b>, all in one place.</p>
      <div class="grid2" style="margin-top:14px">
        <div class="card" style="padding:14px"><div class="eb">Miller did</div><p style="margin-top:6px">Training sessions<br>Consulting on what to build first<br>Reviews while they built and launched</p></div>
        <div class="card" style="padding:14px;background:${INK};color:${CREAM};border:0"><div class="eb">Their team did</div><p style="margin-top:6px">The building<br>The launch<br>Running it day to day</p></div>
      </div>
    </div>
  </div>
  <div style="margin-top:30px">${eyebrow('How we teach')}</div>
  <h3 style="font-size:20px;margin-top:6px">Software engineering, plus habits that make it stick</h3>
  <p class="muted" style="margin-top:6px">We borrow from books on focus, habits and product building, so the skills last after the workshop ends.</p>
  <div class="grid3" style="margin-top:12px">
    ${[['Deep Work', 'Cal Newport', 'Build sessions are protected focus blocks, no meetings and no phones.'], ['Atomic Habits', 'James Clear', 'One small, visible step every day instead of a big bang.'], ['Sprint', 'Jake Knapp', 'The shape of our Build Day and Build Sprint: decide, design, build, test.'], ['The Lean Startup', 'Eric Ries', 'Ship a small version first, then improve it from real use.'], ['Make It Stick', 'Brown, Roediger & McDaniel', 'Short quizzes and spaced practice so the team remembers.'], ['The Miracle Morning', 'Hal Elrod', 'Start each session with a clear goal for the day.']].map(([t, a, d]) => `
      <div class="card" style="padding:14px"><h3 style="font-size:14px">${t}</h3><div style="font-size:10.5px;color:${MUTED}">${a}</div><p style="margin-top:6px;font-size:11.5px">${d}</p></div>`).join('')}
  </div>
  <div style="margin-top:28px">${eyebrow('How an engagement works')}</div>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px">
    ${[['Free call', '30 minutes: your team, your problems, what to build first.'], ['Free sample', 'Your team tries a short workshop before you book.'], ['Programme', 'Build Day, Build Sprint or Team Training, on your real problems.'], ['Support', 'Studio or Care, so the team keeps building after we leave.']].map(([t, d], i) => `
      <div style="border-top:3px solid ${i === 0 ? O : LINE};padding-top:10px"><div style="font:600 10.5px 'IBM Plex Mono';color:${O}">STEP ${i + 1}</div><h3 style="margin-top:4px">${t}</h3><p class="muted" style="margin-top:4px;font-size:11.5px">${d}</p></div>`).join('')}
  </div>`)

// Page 5: projects.
const work = page(5, PAPER, `
  ${eyebrow('Selected work')}
  ${h2('Products we prototyped, and projects our founder has built.')}
  <div class="grid2" style="margin-top:18px">
    ${BUILDS.map((x) => `<div class="card" style="padding:0;overflow:hidden"><img src="${photo('frontend/public' + x.image).replace('image/jpeg', 'image/png')}" style="width:100%;height:196px;object-fit:cover;object-position:top;display:block"><div style="padding:10px 14px"><div class="eb">${x.tag}</div><h3 style="margin-top:4px">${x.name}</h3><p class="muted" style="font-size:11px;margin-top:4px">${x.text}</p></div></div>`).join('')}
  </div>
  <p class="muted" style="font-size:9.5px;margin-top:5px">Pictures are illustrations with sample data.</p>
  <div style="margin-top:20px">${eyebrow('Founder\'s projects')}</div>
  <table style="margin-top:8px">
    ${PROJECTS.filter((x) => !BUILDS.some((b) => b.name === x.name)).map((x) => `<tr><td style="width:185px;padding:3px 8px"><b>${x.url ? `<a href="${x.url}" style="color:${OD}">${x.name} ↗</a>` : x.name}</b><div class="muted" style="font-size:9.5px">${x.year} · ${x.at}</div></td><td style="padding:3px 8px;font-size:10.5px">${x.text}</td></tr>`).join('')}
  </table>`)

// Page 6: the founder and the next step.
const founder = page(6, PAPER, `
  ${eyebrow('The founder')}
  <div style="display:grid;grid-template-columns:230px 1fr;gap:26px;margin-top:12px">
    <img src="${photo('frontend/public/about/mohamed.jpg')}" style="width:100%;height:300px;object-fit:cover;object-position:50% 18%;border-radius:16px;display:block">
    <div>
      ${h2('Mohamed Essam')}
      <p style="font:600 13px Inter;color:${O};margin-top:4px">Founder, Miller Enterprise · Software engineer and researcher</p>
      <p style="margin-top:12px">I've taught people to build software for more than ten years. I build real products, research autonomous vehicles and AI at the German International University, and spent a semester at GIU Berlin.</p>
      <p style="margin-top:10px">I started Miller because I kept hearing the same thing: companies want AI, but they don't have engineers to spare. The people who do the work every day are the best ones to build the tools for it. They just need someone to teach them how.</p>
      <div style="margin-top:12px"><a href="${LINKEDIN}" style="font:600 12px 'IBM Plex Mono';color:${O}">linkedin.com/in/mhmdessam96 ↗</a></div>
    </div>
  </div>
  <div class="grid2" style="margin-top:20px">
    ${[['Harvard CS50x educator', 'Taught and managed CS50x in Harvard\'s Arabic program with Egyptian universities, 2015–2021.'], ['German International University', 'Researcher and teaching staff since 2022: autonomous vehicles, LLM fine-tuning.'], ['GIU Berlin, 2026', 'Selected to represent GIU Cairo for a semester, supporting software engineering, web and computer vision courses.'], ['Udacity session lead', 'Led learning sessions, 2022–2024.']].map(([t, d]) => `
      <div style="border-left:3px solid ${O};padding-left:12px"><h3 style="font-size:14px">${t}</h3><p class="muted" style="font-size:11.5px;margin-top:2px">${d}</p></div>`).join('')}
  </div>
  <div class="grid3" style="margin-top:18px">
    ${[['frontend/public/about/cs50.jpg', 'CS50x, HarvardX'], ['frontend/public/about/talk-auc.jpg', 'Talk at the American University in Cairo'], ['frontend/public/about/autonomous-lab.jpg', 'Autonomous vehicles lab, GIU']].map(([src, c]) => `
      <figure><img src="${photo(src)}" style="width:100%;height:150px;object-fit:cover;object-position:center 30%;border-radius:10px;display:block"><figcaption class="muted" style="font-size:10px;margin-top:4px">${c}</figcaption></figure>`).join('')}
  </div>
  <div style="margin-top:auto;background:${O};color:#fff;border-radius:18px;padding:26px 28px;display:flex;justify-content:space-between;align-items:center;gap:20px">
    <div><div style="font:800 26px/1.15 'Inter Tight';letter-spacing:-.015em">Let's find what your team<br>should build first.</div>
      <p style="margin-top:8px;color:#FFE6DA">Book a free 30-minute call. No commitment.</p></div>
    <a href="${BOOK}" style="flex:none;background:#fff;color:${INK};border-radius:999px;padding:12px 20px;font:700 13px Inter">${SITE}/book →</a>
  </div>`)

fs.mkdirSync(OUT, { recursive: true })
const pages = [cover, why, programs, proof, work, founder]
const b = await browser()
const p = await b.newPage()
await load(p, W, H, pages.join(''), { dir: 'ltr', lang: 'en', css })
await p.pdf({ path: path.join(OUT, 'miller-company-profile.pdf'), width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true })
console.log('wrote profile/miller-company-profile.pdf')
if (process.env.PREVIEW) {
  for (let i = 0; i < pages.length; i++) {
    await load(p, W, H, pages[i], { dir: 'ltr', lang: 'en', css })
    await p.screenshot({ path: path.join(process.env.PREVIEW, `page-${i + 1}.png`) })
  }
}
await b.close()
