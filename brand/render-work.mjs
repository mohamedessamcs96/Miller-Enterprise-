// Draws the pictures of Miller's prototypes (frontend/public/work/). All data in them is made up.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-work.mjs
import path from 'node:path'
import { ROOT, O, INK, browser, load } from './kit.mjs'

const W = 1200, H = 750
const chip = (t, bg = '#fff', c = INK) => `<span style="font:700 21px Cairo;background:${bg};color:${c};border-radius:999px;padding:6px 20px">${t}</span>`
const bar = (w, c = '#E7E0D2') => `<div style="height:14px;width:${w}%;background:${c};border-radius:7px"></div>`

const sanea = `<div class="ar" style="width:${W}px;height:${H}px;background:#F5F1E8;padding:48px 56px;display:flex;flex-direction:column;gap:28px">
  <div style="display:flex;justify-content:space-between;align-items:center"><div class="h" style="font-size:46px">صانع <span class="o">Sanea</span></div>${chip('مثال توضيحي')}</div>
  <div style="flex:1;display:grid;grid-template-columns:1fr 1.25fr;gap:28px">
    <div style="background:#fff;border-radius:28px;padding:22px 28px;display:flex;flex-direction:column;gap:10px">
      ${[['الموضوع', 'الأهرامات اتبنت إزاي؟'], ['الجمهور', 'محبي السفر'], ['الأسلوب', 'حكاية قصيرة'], ['النوع', 'سكريبت ريل']].map(([k, v]) => `<div><div style="font:700 19px Cairo;color:#8a847a">${k}</div><div style="font:700 25px Cairo;border:2px solid #E7E0D2;border-radius:16px;padding:8px 18px;margin-top:6px">${v}</div></div>`).join('')}
      <div style="margin-top:auto;background:${O};color:#fff;border-radius:16px;text-align:center;font:700 28px Cairo;padding:12px">اكتب السكريبت</div></div>
    <div style="background:${INK};color:#F5F1E8;border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:20px">
      <div style="height:220px;border-radius:20px;background:linear-gradient(#F6B98F,#F8DFD1);position:relative;overflow:hidden">
        <div style="position:absolute;right:70px;top:34px;width:70px;height:70px;border-radius:50%;background:#fff"></div>
        <svg viewBox="0 0 600 220" style="position:absolute;bottom:0;left:0;width:100%"><path d="M40 220L190 60L340 220Z" fill="#B4421A"/><path d="M230 220L350 100L470 220Z" fill="#E8602C"/><path d="M400 220L480 140L560 220Z" fill="#8F3414"/></svg></div>
      <div class="h o" style="font-size:30px">المشهد الأول</div>
      <div style="font:600 27px/1.7 Cairo">"تخيّل إنك واقف قدام جبل من الحجر.. وكل حجر فيه اتحط بإيد إنسان."</div>
      <div style="display:grid;gap:14px">${bar(96, '#3A3933')}${bar(82, '#3A3933')}${bar(64, '#3A3933')}</div></div>
  </div></div>`

const waqood = `<div class="ar" style="width:${W}px;height:${H}px;background:#0F1B33;color:#fff;padding:48px 56px;display:flex;flex-direction:column;gap:26px">
  <div style="display:flex;justify-content:space-between;align-items:center"><div class="h" style="font-size:46px">وقود آمن</div>${chip('بيانات تجريبية', '#1D2C4E', '#9FD8E8')}</div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">${[['سيارات النهارده', '128', '#fff'], ['مدفوعة', '125', '#6FD3A0'], ['غير مدفوعة', '3', '#FF8A7A']].map(([k, v, c]) => `<div style="background:#1D2C4E;border-radius:22px;padding:18px 28px"><div style="font:700 22px Cairo;color:#B7C3DA">${k}</div><div style="font:800 58px Inter;color:${c}">${v}</div></div>`).join('')}</div>
  <div style="flex:1;background:#fff;color:${INK};border-radius:24px;padding:14px 28px;display:flex;flex-direction:column;justify-content:space-around">
    ${[['ABC 0001', 'مضخة 1', 'غير مدفوع', '#FDE4E1', '#C0392B'], ['XYZ 0002', 'مضخة 3', 'مدفوع', '#E2F5EA', '#1E8450'], ['DEM 0003', 'مضخة 2', 'مدفوع', '#E2F5EA', '#1E8450'], ['TST 0004', 'مضخة 4', 'غير مدفوع', '#FDE4E1', '#C0392B']].map(([p, pump, s, bg, c]) => `<div style="display:grid;grid-template-columns:110px 1fr 1fr 180px;align-items:center;gap:20px;border-bottom:1px solid #EEE9DE;padding:10px 0">
      <svg width="96" height="54" viewBox="0 0 96 54"><path d="M10 40V28l12-14h42l14 14 10 4v8z" fill="#8FA3C4"/><circle cx="28" cy="42" r="8" fill="#0F1B33"/><circle cx="70" cy="42" r="8" fill="#0F1B33"/></svg>
      <div dir="ltr" class="mono" style="font-size:28px;font-weight:600;border:2.5px solid ${INK};border-radius:10px;padding:4px 16px;justify-self:start">${p}</div>
      <div style="font:700 25px Cairo">${pump}</div>
      <div style="font:700 24px Cairo;background:${bg};color:${c};border-radius:999px;text-align:center;padding:4px">${s}</div></div>`).join('')}
  </div></div>`

const b = await browser()
const p = await b.newPage()
for (const [file, html] of [['sanea.png', sanea], ['waqood-amin.png', waqood]]) {
  await load(p, W, H, html)
  await p.screenshot({ path: path.join(ROOT, 'frontend/public/work', file) })
}
await b.close()
