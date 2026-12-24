// Posts 5–8, in Arabic (4:5, 1080x1350), for Instagram, Facebook and LinkedIn.
//   PUPPETEER=/path/to/puppeteer-core.js node brand/render-posts-ar.mjs
import path from 'node:path'
import { HERE, O, INK, CREAM, MUTED, SITE, lockup, mark, photo, browser, load } from './kit.mjs'

const OUT = path.join(HERE, 'social/posts')
const W = 1080, H = 1350
const frame = (bg, color, inner) => `<div class="ar" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${bg};color:${color}">${inner}</div>`
const footer = (nameColor, siteColor = O, line = 'rgba(26,26,24,.14)', markColor = O) => `
  <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;border-top:1px solid ${line};padding-top:30px">
    <div style="font:700 27px Cairo">احجز مكالمة مجانية<div dir="ltr" class="mono" style="font-size:24px;font-weight:600;color:${siteColor};text-align:right;margin-top:4px">${SITE}</div></div>
    ${lockup(1.3, nameColor, markColor)}</div>`
const tag = (t, color = O) => `<div style="font:700 24px Cairo;color:${color};display:flex;align-items:center;gap:12px"><span style="width:34px;height:3px;background:${color};border-radius:2px"></span>${t}</div>`

const posts = [
  // 5. The pain: AI tools nobody uses.
  ['post-5-ai-tools.png', frame(INK, CREAM, `
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 12% 8%, rgba(232,96,44,.28), transparent 45%)"></div>
    <div style="position:absolute;inset:0;padding:76px;display:flex;flex-direction:column">
      ${tag('سؤال صريح')}
      <div class="h" style="font-size:86px;line-height:1.25;margin-top:44px">شركتك اشترت<br>أدوات AI؟</div>
      <div class="h o" style="font-size:72px;line-height:1.3;margin-top:10px">وفريقك لسه<br>مش بيستخدمها؟</div>
      <div style="margin-top:54px;display:grid;gap:18px">
        ${['الاشتراكات شغالة.. ومحدش بيفتحها', 'كل طلب صغير مستني مبرمج فاضي', 'الفريق خايف يجرب ومش عارف يبدأ منين'].map((t) => `
          <div style="display:flex;align-items:center;gap:22px;font:600 34px Cairo;color:#E9E3D7">
            <span style="width:50px;height:50px;flex:none;border-radius:50%;border:2px solid rgba(232,96,44,.7);display:grid;place-items:center;color:${O};font:700 28px Inter">✕</span>${t}</div>`).join('')}
      </div>
      <div style="margin-top:56px;background:${O};color:#fff;border-radius:28px;padding:34px 40px;font:700 37px/1.6 Cairo">
        في Miller بنعلّم فريقك يبني أدواته بنفسه،<br>حتى لو محدش فيهم بيكتب كود.</div>
      ${footer(CREAM, O, 'rgba(245,241,232,.16)')}
    </div>`)],

  // 6. Proof: Falcon Shipping's own team built its fleet system.
  ['post-6-falcon.png', frame(CREAM, INK, `
    <div style="position:absolute;inset:0;padding:76px;display:flex;flex-direction:column">
      ${tag('قصة عميل · Falcon Shipping')}
      <div class="h" style="font-size:70px;line-height:1.3;margin-top:36px">فريق شركة شحن بنى<br>نظام إدارة الأسطول كله..</div>
      <div class="h o" style="font-size:70px;line-height:1.3">بنفسه.</div>
      <div style="margin-top:40px;display:grid;grid-template-columns:400px 1fr;gap:34px;align-items:center">
        <div style="height:416px;border-radius:26px;overflow:hidden;box-shadow:0 18px 40px rgba(26,26,24,.18)"><img src="${photo('frontend/public/work/falcon-shipping.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:right center"></div>
        <div>
          <div style="font:600 30px/1.65 Cairo;color:${MUTED}">مكان واحد لكل سفينة:</div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:18px">
            ${['التقارير', 'الشهادات', 'الطاقم', 'المخازن', 'الحسابات', 'الخطط الهندسية'].map((t) => `<span style="font:700 28px Cairo;background:#fff;border:1.5px solid rgba(26,26,24,.12);border-radius:999px;padding:8px 24px">${t}</span>`).join('')}
          </div>
        </div>
      </div>
      <div style="margin-top:46px;display:grid;grid-template-columns:1fr 1fr;gap:18px">
        <div style="background:#fff;border-radius:24px;padding:28px 32px"><div style="font:700 24px Cairo;color:${O}">إحنا عملنا</div><div style="font:700 32px/1.5 Cairo;margin-top:6px">التدريب والاستشارات<br>والمراجعة</div></div>
        <div style="background:${INK};color:${CREAM};border-radius:24px;padding:28px 32px"><div style="font:700 24px Cairo;color:${O}">فريقهم عمل</div><div style="font:700 32px/1.5 Cairo;margin-top:6px">البناء والإطلاق<br>والتشغيل</div></div>
      </div>
      ${footer(INK)}
    </div>`)],

  // 7. The Build Sprint: two days, idea to live product.
  ['post-7-build-sprint.png', frame(O, '#fff', `
    <div style="position:absolute;inset:0;padding:76px;display:flex;flex-direction:column">
      ${tag('Miller Build Sprint', '#fff')}
      <div class="h" style="font-size:132px;line-height:1.1;margin-top:34px">يومين بس.</div>
      <div class="h" style="font-size:56px;line-height:1.45;margin-top:12px;color:${INK}">من فكرة على ورقة<br>لمنتج شغال أونلاين.</div>
      <div style="margin-top:50px;display:grid;grid-template-columns:1fr 1fr;gap:20px">
        ${[['اليوم الأول', ['نحدد المشكلة الحقيقية', 'نصمم الشاشات بـ Figma', 'نقسم الشغل كفريق']], ['اليوم التاني', ['نبني بالـ AI agents', 'نختبر ونأمّن البيانات', 'نرفعه أونلاين ونعرضه']]].map(([d, items], i) => `
          <div style="background:${i ? INK : '#fff'};color:${i ? CREAM : INK};border-radius:28px;padding:40px 36px 40px">
            <div style="font:800 34px Alexandria;color:${O}">${d}</div>
            ${items.map((t, j) => `<div style="display:flex;align-items:center;gap:16px;font:700 29px Cairo;margin-top:26px;white-space:nowrap"><span style="width:40px;height:40px;flex:none;border-radius:50%;background:${O};color:#fff;display:grid;place-items:center;font:700 20px Inter">${i * 3 + j + 1}</span>${t}</div>`).join('')}
          </div>`).join('')}
      </div>
      <div style="margin-top:44px;display:flex;gap:12px;flex-wrap:wrap">
        ${['٨ لـ ٢٠ شخص', 'فرق من ٣–٤', 'عربي أو إنجليزي', 'من غير كود'].map((t) => `<span style="font:700 25px Cairo;padding:9px 22px;border-radius:999px;border:2px solid rgba(255,255,255,.6)">${t}</span>`).join('')}
      </div>
      ${footer(INK, INK, 'rgba(26,26,24,.2)', '#fff')}
    </div>`)],

  // 8. The founder.
  ['post-8-founder.png', frame(CREAM, INK, `
    <div style="position:absolute;top:0;bottom:0;left:0;width:440px;overflow:hidden"><img src="${photo('frontend/public/about/mohamed.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:46% 30%">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,transparent 70%,${CREAM})"></div></div>
    <div style="position:absolute;top:0;bottom:0;right:0;width:700px;padding:76px 70px 76px 40px;display:flex;flex-direction:column">
      ${tag('مين ورا Miller؟')}
      <div class="h" style="font-size:74px;line-height:1.3;margin-top:36px;white-space:nowrap">أنا محمد عصام</div>
      <div style="font:600 31px/1.6 Cairo;color:${MUTED};margin-top:14px">مهندس سوفتوير وباحث، وبعلّم الناس يبنوا سوفتوير من أكتر من ١٠ سنين.</div>
      <div style="margin-top:40px;display:grid;gap:16px">
        ${[['CS50x', 'درّست CS50 من Harvard بالعربي', '2015 – 2021'], ['GIU', 'باحث في الجامعة الألمانية الدولية', 'من 2022'], ['Berlin', 'ترم في GIU Berlin', '2026'], ['Udacity', 'Session lead', '2022 – 2024']].map(([k, v, y]) => `
          <div style="display:flex;align-items:center;gap:18px;background:#fff;border-radius:20px;padding:16px 22px">
            <span class="mono" style="flex:none;min-width:118px;text-align:center;font-size:21px;font-weight:600;color:${O};background:#FBEDE5;border-radius:12px;padding:8px 10px">${k}</span>
            <span style="font:700 27px/1.4 Cairo">${v}<span dir="ltr" style="display:block;text-align:right;font:600 22px Cairo;color:${MUTED}">${y}</span></span></div>`).join('')}
      </div>
      <div style="margin-top:auto;border-right:5px solid ${O};padding-right:24px;font:700 33px/1.65 Cairo">"اللي بيعملوا الشغل كل يوم هما أحسن ناس يبنوا أدواته. محتاجين بس حد يعلّمهم."</div>
      <div style="margin-top:44px;display:flex;justify-content:space-between;align-items:center">
        <div dir="ltr" class="mono" style="font-size:24px;font-weight:600;color:${O}">${SITE}</div>${mark(64)}</div>
    </div>`)],
]

const b = await browser()
const p = await b.newPage()
for (const [file, html] of posts) {
  await load(p, W, H, html)
  await p.screenshot({ path: path.join(OUT, file) })
  console.log('wrote', file)
}
await b.close()
