// The Arabic reel (1080x1920, 30 fps, about 40 s, no sound). The voice-over goes on top:
// the timings match brand/social/reel/script.md.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-reel.mjs [/tmp/frames-dir]
// Needs ffmpeg. Each frame is drawn by pausing the CSS animations at that moment.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { HERE, O, INK, CREAM, MUTED, SITE, lockup, mark, scene, photo, browser, load } from './kit.mjs'

const W = 1080, H = 1920, FPS = 30
const OUT = path.join(HERE, 'social/reel')
const FRAMES = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'miller-reel-'))

// Scenes with start and end in seconds. Text appears at `at` seconds into its scene.
const S = [[0, 4.5], [4.5, 9.5], [9.5, 16], [16, 24], [24, 30], [30, 35], [35, 41]]
const END = S.at(-1)[1]
const sceneBox = (i, bg, color, inner) => `<section style="position:absolute;inset:0;background:${bg};color:${color};animation:show ${S[i][1] - S[i][0]}s linear ${S[i][0]}s both">${inner}</section>`
const at = (i, t, html, anim = 'rise', wrap = '') => `<div style="animation:${anim} .7s cubic-bezier(.2,.8,.2,1) ${S[i][0] + t}s both;${wrap}">${html}</div>`
// The text sits between y=260 and y=1480: Instagram covers the top bar and the caption area below.
const body = (inner) => `<div class="ar" style="position:absolute;left:84px;right:84px;top:250px;bottom:420px;display:flex;flex-direction:column;justify-content:center">${inner}</div>`
const top = (c = CREAM, m = O) => `<div style="position:absolute;top:110px;right:84px">${lockup(1.15, c, m)}</div>`
const glow = `<div style="position:absolute;inset:0;background:radial-gradient(circle at 85% 20%, rgba(232,96,44,.30), transparent 50%)"></div>`

const css = `
@keyframes show{0%{opacity:0;transform:scale(1.035)}7%{opacity:1;transform:none}100%{opacity:1;transform:none}}
@keyframes rise{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.6)}70%{transform:scale(1.06)}100%{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes strike{from{width:0}to{width:100%}}
section{overflow:hidden}`

const step = (n, t, tool, hot) => `<div style="display:flex;align-items:center;gap:30px;position:relative">
  <span style="width:78px;height:78px;flex:none;border-radius:50%;display:grid;place-items:center;background:${hot ? O : INK};border:3px solid ${O};font:700 32px Inter;color:${hot ? '#fff' : O}">${n}</span>
  <span style="font:800 50px/1.3 Alexandria">${t}${tool ? `<span class="en" style="display:block;font:600 28px Inter;color:#b9b3a8;margin-top:2px">${tool}</span>` : ''}</span></div>`
const STEPS = [['الفكرة', 'مشكلة حقيقية من شغلكم'], ['المتطلبات', 'User stories with Claude'], ['تصميم الشاشات', 'Figma'], ['البناء', 'AI agents: Claude, Copilot'], ['الاختبار', 'Review & test'], ['أونلاين وشغال', 'GitHub · Vercel']]

const html = [
  // 1. Hook.
  sceneBox(0, INK, CREAM, `${glow}${top()}${body(`
    ${at(0, .15, `<div style="font:700 40px Cairo;color:${O}">سؤال لكل صاحب شركة</div>`)}
    ${at(0, .35, `<div class="h" style="font-size:118px;line-height:1.25;margin-top:30px">شركتك<br>عايزة AI..</div>`)}
    ${at(0, 1.9, `<div class="h o" style="font-size:92px;line-height:1.35;margin-top:30px">بس مفيش مهندسين<br>فاضيين؟</div>`)}`)}`),

  // 2. Tools nobody uses.
  sceneBox(1, INK, CREAM, `${top()}${body(`
    ${at(1, .1, `<div class="h" style="font-size:96px;line-height:1.3">ولا اشتريتوا<br>أدوات AI..</div>`)}
    ${at(1, .9, `<div class="h o" style="font-size:80px;line-height:1.35;margin-top:14px">ومحدش بيستخدمها؟</div>`)}
    <div style="margin-top:70px;display:grid;gap:24px">
      ${['الاشتراكات شغالة.. ومحدش بيفتحها', 'كل طلب صغير مستني مبرمج', 'الفريق مش عارف يبدأ منين'].map((t, j) => at(1, 1.7 + j * .7, `<div style="display:flex;align-items:center;gap:26px;background:#26251F;border-radius:30px;padding:30px 34px;font:700 44px Cairo">
        <span style="width:66px;height:66px;flex:none;border-radius:50%;background:rgba(232,96,44,.16);color:${O};display:grid;place-items:center;font:700 34px Inter">✕</span>${t}</div>`)).join('')}
    </div>`)}`),

  // 3. What Miller does.
  sceneBox(2, CREAM, INK, `${body(`
    ${at(2, .1, `<div>${lockup(2.6)}</div>`, 'pop', 'align-self:center')}
    ${at(2, .8, `<div style="margin-top:110px"><div class="h" style="font-size:70px;line-height:1.4;color:${MUTED}">إحنا مش بنبني<br>السوفتوير بدالك.</div></div>`)}
    ${at(2, 2.6, `<div class="h" style="font-size:104px;line-height:1.3;margin-top:46px">إحنا بنعلّم<br><span class="o">فريقك يبنيه<br>بنفسه.</span></div>`)}
    ${at(2, 4.4, `<div style="margin-top:40px;background:${INK};color:${CREAM};border-radius:999px;padding:18px 40px;font:700 42px Cairo">حتى لو محدش فيهم بيكتب كود</div>`, 'rise', 'align-self:flex-start')}`)}`),

  // 4. The journey.
  sceneBox(3, INK, CREAM, `${glow}${top()}${body(`
    ${at(3, .1, `<div class="h" style="font-size:84px;line-height:1.3">من الفكرة..<span class="o"> لحد<br>ما يبقى أونلاين</span></div>`)}
    <div style="position:relative;margin-top:64px;display:grid;gap:34px">
      <div style="position:absolute;right:37px;top:40px;bottom:40px;width:4px;background:rgba(232,96,44,.5);transform-origin:top;animation:grow 6s linear ${S[3][0] + 1}s both"></div>
      ${STEPS.map(([t, tool], j) => at(3, 1 + j * 1.05, step(j + 1, t, tool, j === STEPS.length - 1))).join('')}
    </div>`)}`),

  // 5. Proof.
  sceneBox(4, CREAM, INK, `${top(INK)}${body(`
    ${at(4, .1, `<div style="font:700 40px Cairo;color:${O}">قصة حقيقية · Falcon Shipping</div>`)}
    ${at(4, .4, `<div class="h" style="font-size:70px;line-height:1.35;margin-top:24px">فريق شركة شحن بنى<br>نظام إدارة الأسطول كله..</div>`)}
    ${at(4, 1.8, `<div class="h o" style="font-size:110px;line-height:1.2;margin-top:6px">بنفسه.</div>`)}
    ${at(4, 2.4, `<div style="margin-top:48px;height:520px;border-radius:36px;overflow:hidden;box-shadow:0 24px 60px rgba(26,26,24,.22)"><img src="${photo('frontend/public/work/falcon-shipping.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:center top"></div>`)}
    ${at(4, 3.6, `<div style="margin-top:36px;font:700 44px/1.5 Cairo">وإحنا كنا معاهم <span class="o">بالتدريب والاستشارات.</span></div>`)}`)}`),

  // 6. Formats.
  sceneBox(5, O, '#fff', `${top(INK, '#fff')}${body(`
    ${at(5, .1, `<div class="h" style="font-size:88px;line-height:1.3">على حسب<br><span style="color:${INK}">احتياج فريقك</span></div>`)}
    <div style="margin-top:60px;display:grid;gap:24px">
      ${[['يوم واحد', 'Miller Build Day', 'نموذج شغال آخر اليوم'], ['يومين', 'Miller Build Sprint', 'منتج أونلاين ومتجرّب'], ['تدريب كامل', 'Miller Team Training', '٩ موديولات لفريقك']].map(([a, b, c], j) => at(5, .9 + j * .8, `<div style="background:${j === 1 ? INK : '#fff'};color:${j === 1 ? CREAM : INK};border-radius:32px;padding:34px 40px;display:flex;justify-content:space-between;align-items:center;gap:20px">
        <div><div class="h" style="font-size:58px">${a}</div><div style="font:700 36px Cairo;color:${j === 1 ? '#b9b3a8' : MUTED};margin-top:6px">${c}</div></div>
        <div class="en" style="font:700 30px Inter;color:${O};text-align:left;direction:ltr">${b.replace('Miller ', 'Miller<br>')}</div></div>`)).join('')}
    </div>`)}`),

  // 7. Call to action, under Miller's planet.
  sceneBox(6, INK, CREAM, `<div style="position:absolute;left:0;right:0;top:0;height:820px">${scene('380 40 640 486', 700, 'r')}<div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,${INK})"></div></div>
    <div class="ar" style="position:absolute;left:84px;right:84px;top:700px;bottom:420px;display:flex;flex-direction:column">
      ${at(6, .3, `<div class="h" style="font-size:100px;line-height:1.3">احجز مكالمة<br><span class="o">مجانية.</span></div>`)}
      ${at(6, 1.2, `<div style="font:700 46px/1.55 Cairo;color:#E9E3D7;margin-top:24px">نص ساعة.. ونشوف فريقك<br>هيبني إيه الأول.</div>`)}
      ${at(6, 2.2, `<div dir="ltr" class="mono" style="text-align:center;background:${O};color:#fff;border-radius:999px;padding:24px 20px;font-size:44px;font-weight:600">${SITE}</div>`, 'pop', 'margin-top:auto')}
      ${at(6, 3, `<div style="margin-top:40px">${lockup(1.6, CREAM)}</div>`, 'rise', 'align-self:center')}
    </div>`),
].join('')

fs.mkdirSync(OUT, { recursive: true })
const b = await browser()
const p = await b.newPage()
await load(p, W, H, `<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${INK}">${html}</div>`, { css })
await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()))
const total = process.env.STILLS ? 0 : Math.round(END * FPS)
for (let f = 0; f < total; f++) {
  await p.evaluate((ms) => document.getAnimations().forEach((a) => { a.currentTime = ms }), (f / FPS) * 1000)
  await p.screenshot({ path: path.join(FRAMES, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 })
  if (f % 150 === 0) console.log(`frame ${f}/${total}`)
}
// A still of every scene, for checking and for a cover image.
for (const [i, [a, z]] of S.entries()) {
  await p.evaluate((ms) => document.getAnimations().forEach((x) => { x.currentTime = ms }), (z - 0.05) * 1000)
  await p.screenshot({ path: path.join(OUT, `scene-${i + 1}.png`) })
}
await b.close()
if (!total) process.exit(0)

const mp4 = path.join(OUT, 'miller-reel-ar.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES, 'f%05d.jpg'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', mp4])
console.log('wrote', path.relative(HERE, mp4))
