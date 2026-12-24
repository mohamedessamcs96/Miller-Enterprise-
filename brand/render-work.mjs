// Draws the app screens of Miller's prototypes (frontend/public/work/). All data in them is made up.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-work.mjs
import path from 'node:path'
import { ROOT, O, INK, browser, load } from './kit.mjs'

const W = 1440, H = 900
const icon = (d, c = 'currentColor', s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="${d}"/></svg>`
const I = {
  home: 'M3 11l9-7 9 7M5 10v10h14V10', pen: 'M4 20h4L19 9l-4-4L4 16v4M13 7l4 4', folder: 'M3 6h6l2 2h10v11H3z', image: 'M4 5h16v14H4zM8 10h.01M4 17l5-5 4 4 3-3 4 4',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-4 4-6 8-6s8 2 8 6', car: 'M5 17v-5l2-5h10l2 5v5M5 12h14M8 17h.01M16 17h.01', pay: 'M3 6h18v12H3zM3 10h18', pump: 'M5 20V5h9v15M5 10h9M14 8l4 3v7a2 2 0 004 0v-8l-3-3',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', copy: 'M8 8h11v12H8zM5 16V4h11', check: 'M5 12l5 5 9-11',
}
const side = (brand, items, bg, fg, on) => `<aside style="width:250px;flex:none;background:${bg};color:${fg};padding:28px 18px;display:flex;flex-direction:column;gap:6px">
  <div style="padding:0 12px 26px">${brand}</div>
  ${items.map(([i, t], n) => `<div style="display:flex;align-items:center;gap:14px;font:600 19px Cairo;padding:10px 14px;border-radius:12px;${n === 1 ? on : ''}">${icon(I[i])}${t}</div>`).join('')}
  <div style="margin-top:auto;display:flex;align-items:center;gap:12px;padding:10px 12px;font:600 17px Cairo"><span style="width:38px;height:38px;border-radius:50%;background:rgba(127,127,127,.25);display:grid;place-items:center">${icon(I.user)}</span>حساب تجريبي</div></aside>`
const app = (bg, sidebar, main) => `<div class="ar" style="width:${W}px;height:${H}px;display:flex;background:${bg};color:${INK};overflow:hidden">${sidebar}<main style="flex:1;min-width:0;display:flex;flex-direction:column">${main}</main></div>`
const topbar = (title, extra = '') => `<header style="height:84px;flex:none;background:#fff;border-bottom:1px solid #E8E6E1;display:flex;align-items:center;justify-content:space-between;padding:0 32px">
  <div class="h" style="font-size:25px">${title}</div>
  <div style="display:flex;align-items:center;gap:16px">${extra}<span style="display:flex;align-items:center;gap:10px;width:250px;background:#F4F3EF;border-radius:12px;padding:7px 14px;font:500 16px Cairo;color:#8a847a">${icon(I.search, '#8a847a', 19)}بحث</span>${icon(I.bell)}<span style="font:700 14px Inter;background:#F4F3EF;border-radius:8px;padding:6px 10px">DEMO</span></div></header>`
const card = (inner, style = '') => `<section style="background:#fff;border:1px solid #E8E6E1;border-radius:18px;${style}">${inner}</section>`

const logoS = `<div style="display:flex;align-items:center;gap:12px"><span style="width:44px;height:44px;border-radius:13px;background:${O};color:#fff;display:grid;place-items:center">${icon(I.pen, '#fff', 24)}</span><span class="h" style="font-size:28px">صانع</span></div>`
const field = (label, value) => `<div><div style="font:700 15px Cairo;color:#6B655C;margin-bottom:5px">${label}</div><div style="display:flex;justify-content:space-between;border:1.5px solid #E2DFD8;border-radius:11px;padding:7px 14px;font:600 18px Cairo">${value}<span style="color:#a39d92">⌄</span></div></div>`
const sanea = app('#F7F6F2',
  side(logoS, [['home', 'الرئيسية'], ['pen', 'سكريبت جديد'], ['folder', 'أعمالي'], ['image', 'الصور'], ['gear', 'الإعدادات']], '#fff', '#4F4A42', `background:#FDEBE2;color:${O}`),
  `${topbar('سكريبت جديد')}
  <div style="flex:1;display:grid;grid-template-columns:400px 1fr;gap:24px;padding:26px 32px;min-height:0">
    ${card(`${field('الموضوع', 'الأهرامات اتبنت إزاي؟')}${field('الجمهور', 'محبي السفر')}${field('الأسلوب', 'حكاية قصيرة')}${field('النوع', 'سكريبت ريل')}
      <div><div style="font:700 15px Cairo;color:#6B655C;margin-bottom:5px">رسالة المحتوى</div><div style="height:100px;border:1.5px solid #E2DFD8;border-radius:11px;padding:9px 14px;font:500 17px/1.6 Cairo">شجّع الناس تزور المكان وتشوفه بنفسها.</div></div>
      <div style="margin-top:auto;background:${O};color:#fff;border-radius:12px;text-align:center;font:700 22px Cairo;padding:10px">✦ اكتب السكريبت</div>`, 'padding:24px;display:flex;flex-direction:column;gap:14px')}
    ${card(`<div style="display:flex;justify-content:space-between;align-items:center"><div style="display:flex;gap:6px;background:#F4F3EF;border-radius:12px;padding:4px"><span style="background:#fff;border-radius:9px;font:700 16px Cairo;padding:3px 18px">السكريبت</span><span style="font:600 16px Cairo;color:#6B655C;padding:3px 18px">بوست</span></div>
        <div style="display:flex;gap:10px"><span style="display:flex;gap:8px;align-items:center;border:1.5px solid #E2DFD8;border-radius:10px;font:700 16px Cairo;padding:4px 14px">${icon(I.copy, INK, 18)}نسخ</span><span style="display:flex;gap:8px;align-items:center;background:${INK};color:#fff;border-radius:10px;font:700 16px Cairo;padding:4px 16px">${icon(I.check, '#fff', 18)}حفظ</span></div></div>
      <div style="height:240px;flex:none;border-radius:14px;overflow:hidden;background:linear-gradient(#8EC5E8,#F9D9A8);position:relative">
        <svg viewBox="0 0 720 240" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="600" cy="62" r="30" fill="#FFF3D6"/><path d="M60 205L240 55L420 205Z" fill="#D9A45B"/><path d="M240 55L420 205H290Z" fill="#B9813E"/><path d="M300 205L430 95L560 205Z" fill="#E2B06A"/><path d="M430 95L560 205H465Z" fill="#C18C49"/><path d="M500 205L585 138L670 205Z" fill="#CE9950"/><path d="M0 195Q200 175 360 196T720 190V240H0Z" fill="#E9C588"/></svg></div>
      ${[['المشهد ١ · ٠:٠٠', 'تخيّل إنك واقف قدام جبل من الحجر.. وكل حجر فيه اتحط بإيد إنسان.'], ['المشهد ٢ · ٠:٠٦', 'آلاف العمال، وتنظيم دقيق، وسنين من الشغل عشان يطلع البنا ده.'], ['المشهد ٣ · ٠:١٤', 'المرة الجاية وانت في القاهرة، روح شوفها بنفسك.']].map(([k, v]) => `<div style="display:grid;grid-template-columns:140px 1fr;gap:16px;border-top:1px solid #EEEBE4;padding-top:12px"><div style="font:700 15px Cairo;color:${O}">${k}</div><div style="font:600 19px/1.6 Cairo">${v}</div></div>`).join('')}`, 'padding:22px 26px;display:flex;flex-direction:column;gap:14px;overflow:hidden')}
  </div>`)

const logoW = `<div style="display:flex;align-items:center;gap:12px">${icon('M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', '#4FD1E8', 40)}<span class="h" style="font-size:25px">وقود آمن</span></div>`
const carPic = (c) => `<span style="width:92px;height:52px;border-radius:9px;background:linear-gradient(#59616E,#2E333D);display:grid;place-items:center"><svg width="78" height="42" viewBox="0 0 96 54"><path d="M8 40V30l8-4 11-13h38l15 14 9 4v9z" fill="${c}"/><path d="M31 17h15v10H23zM50 17h13l10 10H50z" fill="#3B4252"/><circle cx="28" cy="41" r="9" fill="#14171D" stroke="#777" stroke-width="3"/><circle cx="72" cy="41" r="9" fill="#14171D" stroke="#777" stroke-width="3"/></svg></span>`
const rows = [['#EDEFF2', 'أبيض', 'ABC 0001', '91%', '11:03', 1, false], ['#B9BEC6', 'فضي', 'XYZ 0002', '94%', '11:01', 3, true], ['#C0453B', 'أحمر', 'DEM 0003', '89%', '10:52', 2, true], ['#2F5FA8', 'أزرق', 'TST 0004', '87%', '10:47', 4, false], ['#EDEFF2', 'أبيض', 'SMP 0005', '96%', '10:39', 1, true]]
const cols = '110px 190px 90px 80px 90px 90px 1fr'
const waqood = app('#F3F5F9',
  side(logoW, [['chart', 'لوحة الإدارة'], ['car', 'جميع السيارات'], ['pay', 'غير المدفوعة'], ['pump', 'المحطات'], ['gear', 'الإعدادات']], '#0F1B33', '#C3CEE4', 'background:#21345F;color:#fff'),
  `${topbar('جميع السيارات', '<span style="display:flex;align-items:center;gap:8px;font:700 16px Cairo;color:#1E8450"><span style="width:10px;height:10px;border-radius:50%;background:#27AE60"></span>الكاميرات متصلة</span>')}
  <div style="padding:22px 32px;display:flex;flex-direction:column;gap:18px">
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:18px">${[['سيارات النهارده', '128', INK, 'car'], ['مدفوعة', '126', '#1E8450', 'check'], ['غير مدفوعة', '2', '#C0392B', 'pay'], ['محطات متصلة', '4', '#2456C4', 'pump']].map(([k, v, c, i]) => card(`<div><div style="font:700 17px Cairo;color:#6B7488">${k}</div><div style="font:800 40px/1.2 Inter;color:${c}">${v}</div></div><span style="width:52px;height:52px;border-radius:14px;background:#EEF2FA;display:grid;place-items:center">${icon(I[i], c, 26)}</span>`, 'padding:14px 22px;display:flex;justify-content:space-between;align-items:center')).join('')}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;background:#FDECEA;border:1.5px solid #F1A79D;border-radius:14px;padding:10px 20px;font:700 18px Cairo;color:#A5281B">تنبيه: سيارتين لسه مدفعوش<span style="background:#C0392B;color:#fff;border-radius:9px;font-size:16px;padding:3px 18px">اعرضهم</span></div>
    ${card(`<div style="display:grid;grid-template-columns:${cols};gap:18px;background:#1B2B52;color:#fff;font:700 15px Cairo;padding:11px 22px"><span>السيارة</span><span>رقم اللوحة</span><span>الثقة</span><span>اللون</span><span>الوقت</span><span>المضخة</span><span>الحالة</span></div>
      ${rows.map(([c, name, plate, conf, time, pump, paid]) => `<div style="display:grid;grid-template-columns:${cols};gap:18px;align-items:center;padding:10px 22px;border-bottom:1px solid #EBEDF2;background:${paid ? '#fff' : '#FEF4F3'};font:600 17px Cairo">
        ${carPic(c)}<span dir="ltr" class="mono" style="justify-self:start;font-size:21px;font-weight:600;background:#FFF6CC;border:2px solid #2B2B2B;border-radius:8px;padding:2px 12px">${plate}</span><span style="font:700 17px Inter;color:#2456C4">${conf}</span><span>${name}</span><span dir="ltr" style="font:600 17px Inter;text-align:right">${time}</span><span>${pump}</span>
        <span style="display:flex;gap:10px;justify-content:flex-end;font:700 15px Cairo">${paid ? '<span style="background:#E2F5EA;color:#1E8450;border-radius:999px;padding:4px 18px">مدفوع</span>' : '<span style="background:#FBDAD6;color:#C0392B;border-radius:999px;padding:4px 14px">غير مدفوع</span><span style="background:#1E8450;color:#fff;border-radius:9px;padding:4px 12px">تم الدفع</span>'}</span></div>`).join('')}`, 'overflow:hidden')}
  </div>`)

const b = await browser()
const p = await b.newPage()
for (const [file, html] of [['sanea.png', sanea], ['waqood-amin.png', waqood]]) {
  await load(p, W, H, html)
  await p.screenshot({ path: path.join(ROOT, 'frontend/public/work', file) })
}
await b.close()
