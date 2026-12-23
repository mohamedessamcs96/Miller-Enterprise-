// The Arabic reels (1080x1920, 30 fps, no sound). The voice-over goes on top: the timings
// match the scripts next to each video.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-reel.mjs main|milson [/tmp/frames-dir]
//   main:   brand/social/reel/miller-reel-ar.mp4 (script.md), about 28 s
//   milson: brand/social/reel/milson/milson-reel-ar.mp4 (milson/script.md), about 30 s
// Needs ffmpeg. Each frame is drawn by pausing the CSS animations at that moment.
// STILLS=1 renders only a still of every scene.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { HERE, O, INK, CREAM, MUTED, SITE, lockup, mark, scene, browser, load } from './kit.mjs'

const W = 1080, H = 1920, FPS = 30
const WHICH = process.argv[2] || 'main'
const FRAMES = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), 'miller-reel-'))

// Scenes with start and end in seconds. Text appears `t` seconds into its scene.
function timeline(S) {
  const sceneBox = (i, bg, color, inner) => `<section style="position:absolute;inset:0;background:${bg};color:${color};animation:show ${S[i][1] - S[i][0]}s linear ${S[i][0]}s both">${inner}</section>`
  const at = (i, t, html, anim = 'rise', wrap = '') => `<div style="animation:${anim} .7s cubic-bezier(.25,.8,.25,1) ${S[i][0] + t}s both;${wrap}">${html}</div>`
  return { sceneBox, at }
}
// The text sits between y=250 and y=1500: Instagram covers the top bar and the caption area below.
const body = (inner) => `<div class="ar" style="position:absolute;left:84px;right:84px;top:250px;bottom:420px;display:flex;flex-direction:column;justify-content:center">${inner}</div>`
const top = (c = CREAM, m = O) => `<div style="position:absolute;top:110px;right:84px">${lockup(1.15, c, m)}</div>`
const glow = `<div style="position:absolute;inset:0;background:radial-gradient(circle at 85% 20%, rgba(232,96,44,.30), transparent 50%)"></div>`
const planet = (id) => `<div style="position:absolute;left:0;right:0;top:0;height:820px">${scene('380 40 640 486', 700, id)}<div style="position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,${INK})"></div></div>`

const css = `
@keyframes show{0%{opacity:0;transform:scale(1.015)}8%{opacity:1;transform:none}100%{opacity:1;transform:none}}
@keyframes rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes gone{0%,99%{opacity:1}100%{opacity:0}}
@keyframes dot{0%,100%{opacity:.3}50%{opacity:1}}
section{overflow:hidden}`

const step = (n, t, sub, hot, size = 50) => `<div style="display:flex;align-items:center;gap:30px;position:relative">
  <span style="width:78px;height:78px;flex:none;border-radius:50%;display:grid;place-items:center;background:${hot ? O : INK};border:3px solid ${O};font:700 32px Inter;color:${hot ? '#fff' : O}">${n}</span>
  <span style="font:800 ${size}px/1.3 Alexandria">${t}${sub ? `<span class="en" style="display:block;font:600 28px Inter;color:#b9b3a8;margin-top:2px">${sub}</span>` : ''}</span></div>`
// Chat bubbles, as on the Milson page: the user on the right (RTL start), Milson on the left with the mark.
const userSays = (t, bg = '#fff', color = INK) => `<div style="display:flex;justify-content:flex-start"><div style="max-width:760px;background:${bg};color:${color};font:700 42px/1.5 Cairo;padding:24px 34px;border-radius:40px 40px 40px 10px">${t}</div></div>`
const milsonSays = (t, bg = O, color = '#fff') => `<div style="display:flex;justify-content:flex-end;align-items:flex-end;gap:18px"><div style="max-width:720px;background:${bg};color:${color};font:700 40px/1.55 Cairo;padding:24px 34px;border-radius:40px 40px 10px 40px">${t}</div>${mark(84)}</div>`
const milsonName = (size, color = CREAM) => `<div dir="ltr" style="display:flex;align-items:center;gap:${size * .22}px">${mark(size * 1.05)}<span style="font:800 ${size}px 'Inter Tight';letter-spacing:-.04em;color:${color}">Milson</span></div>`

const MILSON_STEPS = ['المتطلبات', 'تصميم الشاشات', 'الخطة', 'المعمارية', 'البناء بالـ AI agents', 'الاختبار والمراجعة', 'النشر أونلاين']

const REELS = {
  main() {
    const S = [[0, 4], [4, 10], [10, 16.5], [16.5, 22.5], [22.5, 27.5]]
    const { sceneBox, at } = timeline(S)
    const STEPS = [['الفكرة', 'مشكلة حقيقية من شغلكم'], ['المتطلبات', 'User stories with Claude'], ['تصميم الشاشات', 'Figma'], ['البناء', 'AI agents: Claude, Copilot'], ['الاختبار', 'Review & test'], ['أونلاين وشغال', 'GitHub · Vercel']]
    const html = [
      // 1. Hook.
      sceneBox(0, INK, CREAM, `${glow}${top()}${body(`
        ${at(0, .15, `<div style="font:700 40px Cairo;color:${O}">سؤال لكل صاحب شركة</div>`)}
        ${at(0, .35, `<div class="h" style="font-size:118px;line-height:1.25;margin-top:30px">شركتك<br>عايزة AI..</div>`)}
        ${at(0, 1.9, `<div class="h o" style="font-size:92px;line-height:1.35;margin-top:30px">بس مفيش مهندسين<br>فاضيين؟</div>`)}`)}`),
      // 2. What Miller does.
      sceneBox(1, CREAM, INK, `${body(`
        ${at(1, .1, `<div>${lockup(2.6)}</div>`, 'pop', 'align-self:center')}
        ${at(1, .8, `<div style="margin-top:110px"><div class="h" style="font-size:70px;line-height:1.4;color:${MUTED}">إحنا مش بنبني<br>السوفتوير بدالك.</div></div>`)}
        ${at(1, 2.2, `<div class="h" style="font-size:104px;line-height:1.3;margin-top:46px">إحنا بنعلّم<br><span class="o">فريقك يبنيه<br>بنفسه.</span></div>`)}
        ${at(1, 3.8, `<div style="margin-top:40px;background:${INK};color:${CREAM};border-radius:999px;padding:18px 40px;font:700 42px Cairo">حتى لو محدش فيهم بيكتب كود</div>`, 'rise', 'align-self:flex-start')}`)}`),
      // 3. The journey.
      sceneBox(2, INK, CREAM, `${glow}${top()}${body(`
        ${at(2, .1, `<div class="h" style="font-size:84px;line-height:1.3">من الفكرة..<span class="o"> لحد<br>ما يبقى أونلاين</span></div>`)}
        <div style="position:relative;margin-top:64px;display:grid;gap:34px">
          <div style="position:absolute;right:37px;top:40px;bottom:40px;width:4px;background:rgba(232,96,44,.5);transform-origin:top;animation:grow 4.2s linear ${S[2][0] + .9}s both"></div>
          ${STEPS.map(([t, tool], j) => at(2, .9 + j * .75, step(j + 1, t, tool, j === STEPS.length - 1))).join('')}
        </div>`)}`),
      // 4. Milson.
      sceneBox(3, CREAM, INK, `${top(INK)}${body(`
        ${at(3, .1, `<div style="font:700 40px Cairo;color:${O}">وعندنا كمان</div>`)}
        ${at(3, .4, milsonName(150, INK), 'pop', 'margin-top:20px;align-self:flex-start')}
        ${at(3, 1.2, `<div class="h" style="font-size:62px;line-height:1.4;margin-top:24px">الـ AI بتاعنا اللي بيمشّي<br>فريقك <span class="o">خطوة بخطوة.</span></div>`)}
        <div style="margin-top:56px;display:grid;gap:22px">
          ${at(3, 2.3, userSays('عايز سيستم للطلبات بتاعة فروعنا', INK, CREAM))}
          ${at(3, 3.3, milsonSays('تمام. دي خطتك في ٧ خطوات، نبدأ بالمتطلبات.'))}
        </div>
        ${at(3, 4.2, `<div style="margin-top:44px;display:flex;gap:12px">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<span style="width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:700 26px Inter;${n === 1 ? `background:${O};color:#fff` : `border:2.5px solid ${O};color:${O}`}">${n}</span>`).join('')}</div>`)}`)}`),
      // 5. Call to action, under Miller's planet.
      sceneBox(4, INK, CREAM, `${planet('r')}
        <div class="ar" style="position:absolute;left:84px;right:84px;top:700px;bottom:420px;display:flex;flex-direction:column">
          ${at(4, .3, `<div class="h" style="font-size:100px;line-height:1.3">احجز مكالمة<br><span class="o">مجانية.</span></div>`)}
          ${at(4, 1.2, `<div style="font:700 46px/1.55 Cairo;color:#E9E3D7;margin-top:24px">نص ساعة.. ونشوف فريقك<br>هيبني إيه الأول.</div>`)}
          ${at(4, 2.2, `<div dir="ltr" class="mono" style="text-align:center;background:${O};color:#fff;border-radius:999px;padding:24px 20px;font-size:44px;font-weight:600">${SITE}</div>`, 'pop', 'margin-top:auto')}
          ${at(4, 3, `<div style="margin-top:40px">${lockup(1.6, CREAM)}</div>`, 'rise', 'align-self:center')}
        </div>`),
    ].join('')
    return { S, html, dir: path.join(HERE, 'social/reel'), file: 'miller-reel-ar.mp4', still: 'scene' }
  },

  milson() {
    const S = [[0, 4], [4, 9.5], [9.5, 15], [15, 21.5], [21.5, 26], [26, 30.5]]
    const { sceneBox, at } = timeline(S)
    const OUTPUTS = [['User stories', 'المتطلبات مكتوبة بوضوح'], ['Tickets', 'الشغل متقسم على الفريق'], ['Prompts', 'رسايل جاهزة للـ AI agent'], ['MILSON.md', 'ملف الخطة لمشروعك']]
    const html = [
      // 1. Hook.
      sceneBox(0, INK, CREAM, `${glow}${top()}${body(`
        ${at(0, .15, `<div style="font:700 40px Cairo;color:${O}">لو عندك فكرة لسيستم أو تطبيق</div>`)}
        ${at(0, .35, `<div class="h" style="font-size:112px;line-height:1.25;margin-top:30px">عندك فكرة..</div>`)}
        ${at(0, 1.7, `<div class="h o" style="font-size:96px;line-height:1.35;margin-top:20px">ومش عارف<br>تبدأ منين؟</div>`)}`)}`),
      // 2. Meet Milson.
      sceneBox(1, CREAM, INK, `${body(`
        ${at(1, .1, `<div style="font:700 44px Cairo;color:${O};text-align:center">قابل</div>`)}
        ${at(1, .3, milsonName(190, INK), 'pop', 'align-self:center;margin-top:10px')}
        ${at(1, 1.3, `<div class="h" style="font-size:64px;line-height:1.45;margin-top:80px;color:${MUTED}">مش AI بيقفز على<br>الكود على طول.</div>`)}
        ${at(1, 2.8, `<div class="h" style="font-size:80px;line-height:1.35;margin-top:30px">بيشتغل زي <span class="o">فريق<br>سوفتوير حقيقي.</span></div>`)}`)}`),
      // 3. The chat.
      sceneBox(2, INK, CREAM, `${top()}${body(`
        ${at(2, .1, `<div class="h" style="font-size:76px;line-height:1.35">قوله فكرتك<br><span class="o">في جملة واحدة.</span></div>`)}
        <div style="margin-top:70px;display:grid;gap:30px">
          ${at(2, 1, userSays('سيستم للمخازن والطلبات بتاعة فروعنا التلاتة'))}
          <div style="position:relative;min-height:150px">
            <div style="position:absolute;inset:0;animation:fade .3s ${S[2][0] + 2}s both"><div style="animation:gone 1.4s linear ${S[2][0] + 2}s both">${milsonSays(`<span style="letter-spacing:.3em">${[0, 1, 2].map((d) => `<span style="animation:dot .8s ${S[2][0] + 2 + d * .2}s infinite">●</span>`).join('')}</span>`, '#2C2B26', CREAM)}</div></div>
            ${at(2, 3.4, milsonSays('تمام! خلينا نمشي فيها ٧ خطوات، بالترتيب.<br>أول خطوة: المتطلبات.'))}
          </div>
        </div>`)}`),
      // 4. The 7 steps.
      sceneBox(3, INK, CREAM, `${glow}${top()}${body(`
        ${at(3, .1, `<div class="h" style="font-size:82px;line-height:1.3">٧ خطوات<span class="o">.. بالترتيب</span></div>`)}
        <div style="position:relative;margin-top:50px;display:grid;gap:22px">
          <div style="position:absolute;right:37px;top:40px;bottom:40px;width:4px;background:rgba(232,96,44,.5);transform-origin:top;animation:grow 4s linear ${S[3][0] + .8}s both"></div>
          ${MILSON_STEPS.map((t, j) => at(3, .8 + j * .6, step(j + 1, t, '', j === 0, 46))).join('')}
        </div>`)}`),
      // 5. What every step gives you.
      sceneBox(4, O, '#fff', `${top(INK, '#fff')}${body(`
        ${at(4, .1, `<div class="h" style="font-size:76px;line-height:1.35">كل خطوة بتخلص<br><span style="color:${INK}">بحاجة تقدر تراجعها</span></div>`)}
        <div style="margin-top:60px;display:grid;grid-template-columns:1fr 1fr;gap:22px">
          ${OUTPUTS.map(([a, b], j) => at(4, .8 + j * .45, `<div style="background:${j === 3 ? INK : '#fff'};color:${j === 3 ? CREAM : INK};border-radius:32px;padding:34px 32px;min-height:220px">
            <div class="en" dir="ltr" style="font:800 44px 'Inter Tight';letter-spacing:-.02em;color:${O};text-align:right">${a}</div>
            <div style="font:700 36px/1.45 Cairo;margin-top:14px">${b}</div></div>`)).join('')}
        </div>`)}`),
      // 6. Call to action.
      sceneBox(5, INK, CREAM, `${planet('m')}
        <div class="ar" style="position:absolute;left:84px;right:84px;top:700px;bottom:420px;display:flex;flex-direction:column">
          ${at(5, .3, `<div class="h" style="font-size:100px;line-height:1.3">جرّب <span class="en" style="font:800 104px 'Inter Tight';letter-spacing:-.04em;color:${O}">Milson</span></div>`)}
          ${at(5, 1.2, `<div style="font:700 46px/1.55 Cairo;color:#E9E3D7;margin-top:24px">اكتب فكرتك في جملة..<br>وشوف أول خطة لمشروعك.</div>`)}
          ${at(5, 2.2, `<div dir="ltr" class="mono" style="text-align:center;background:${O};color:#fff;border-radius:999px;padding:24px 20px;font-size:38px;font-weight:600">${SITE}/milson</div>`, 'pop', 'margin-top:auto')}
          ${at(5, 3, `<div style="margin-top:40px">${lockup(1.6, CREAM)}</div>`, 'rise', 'align-self:center')}
        </div>`),
    ].join('')
    return { S, html, dir: path.join(HERE, 'social/reel/milson'), file: 'milson-reel-ar.mp4', still: 'scene' }
  },
}

const { S, html, dir, file, still } = REELS[WHICH]()
const END = S.at(-1)[1]
fs.mkdirSync(dir, { recursive: true })
const b = await browser()
const p = await b.newPage()
await load(p, W, H, `<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${INK}">${html}</div>`, { css })
await p.evaluate(() => document.getAnimations().forEach((a) => a.pause()))
const seek = (ms) => p.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t }), ms)
const total = process.env.STILLS ? 0 : Math.round(END * FPS)
for (let f = 0; f < total; f++) {
  await seek((f / FPS) * 1000)
  await p.screenshot({ path: path.join(FRAMES, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 })
  if (f % 150 === 0) console.log(`frame ${f}/${total}`)
}
// A still of every scene, for checking and for a cover image.
for (const [i, [, z]] of S.entries()) {
  await seek((z - 0.05) * 1000)
  await p.screenshot({ path: path.join(dir, `${still}-${i + 1}.png`) })
}
await b.close()
if (!total) process.exit(0)

const mp4 = path.join(dir, file)
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES, 'f%05d.jpg'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', mp4])
console.log('wrote', path.relative(HERE, mp4))
