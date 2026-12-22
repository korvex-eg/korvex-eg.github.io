// بياخد snapshot من شيت المنتجات وقت البناء ويكتبه في src/sheetSnapshot.ts
// الهدف: الاسم والسعر في HTML الثابت وفي الكتالوج المدمج يبقوا زي الشيت بالظبط
// (كانوا قدام من data.ts فالصفحة كانت بتعرض اسم/سعر قديم قبل ما الشيت يحمّل)
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const SHEET = '1W7gT0_CBTi6GuAJ2gAoqhwGTRQU5UB7a_tiAf_4yXHk';
const TAB = 'المنتجات';
const url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(TAB);
const num = x => { if (x == null || x === '') return null; const s = String(x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9.]/g, ''); if (!s) return null; const n = parseFloat(s); return isFinite(n) && n >= 0 ? n : null; };
const str = x => (x == null ? '' : String(x)).trim();
const list = x => str(x).split(/[;؛]/).map(s => s.trim()).filter(Boolean);
function parseSizes(x) {
  const t = str(x); if (!t) return null;
  const out = [];
  for (const part of t.split(/[;؛]/)) {
    let core = part, wasv = null;
    const ti = part.lastIndexOf('~');
    if (ti > 0) { core = part.slice(0, ti); wasv = num(part.slice(ti + 1)); }
    const i = core.lastIndexOf('=');
    if (i < 0) continue;
    const label = core.slice(0, i).trim(), price = num(core.slice(i + 1));
    if (label && price != null && price > 0) { const o = { label, price }; if (wasv != null && wasv > price) o.was = wasv; out.push(o); }
  }
  return out.length ? out : null;
}
let SNAP = {}, count = 0;
try {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  const txt = await res.text();
  const s = txt.indexOf('{'), e = txt.lastIndexOf('}');
  const json = JSON.parse(txt.slice(s, e + 1));
  const cols = (json.table.cols || []).map(c => String((c && c.label) || ''));
  const ix = (name, dflt) => { const i = cols.indexOf(name); return i < 0 ? dflt : i; };
  const iId = ix('id', 0), iSec = ix('القسم', 1), iBrand = ix('الماركة', 2), iName = ix('الاسم', 3), iPrice = ix('السعر', 4),
        iWas = ix('السعر قبل الخصم', 5), iImg = ix('رابط الصورة', 6), iFlav = ix('الأطعمة', 7), iSizes = ix('الأحجام', 8), iSt = ix('الحالة', 9),
        iDesc = ix('الوصف', 10), iDisc = ix('خصم %', 11), iBack = ix('صورة الضهر', 12), iOrd = ix('الترتيب', 14), iBest = ix('الأكثر مبيعاً', 15);
  for (const r of json.table.rows || []) {
    const cell = i => (r.c && r.c[i] ? String(r.c[i].f != null ? r.c[i].f : r.c[i].v) : '').trim();
    const id = cell(iId); if (!id) continue;
    const fl = cell(iFlav);
    const rec = {
      section: cell(iSec) || null,
      name: cell(iName) || null,
      brand: cell(iBrand) || null,
      price: num(cell(iPrice)),
      was: num(cell(iWas)),
      flavors: (fl === '' ? null : (fl === '-' || fl === 'بدون' ? [] : list(fl))),
      sizes: parseSizes(cell(iSizes)),
      hidden: /مخفي|hidden/i.test(cell(iSt)),
      out: /غير متوفر|غير متاح|نفذ/i.test(cell(iSt)),
      desc: cell(iDesc) || null,
      disc: num(cell(iDisc)),
      order: num(cell(iOrd)),
      best: num(cell(iBest)),
      img: /^https?:\/\//i.test(cell(iImg)) ? cell(iImg) : null,
      photos: list(cell(iBack)).filter(x => /^https?:\/\//i.test(x)),
    };
    SNAP[id] = rec; count++;
  }
  console.log('sheet snapshot: rows', count);
  if (count < 100) throw new Error('snapshot too small: ' + count + ' rows');
} catch (err) {
  console.log('sheet snapshot FAILED — aborting this build:', String(err).slice(0, 200));
  process.exit(1);
}
const at = new Date().toISOString();
writeFileSync('src/sheetSnapshot.ts',
  '// مولّد وقت البناء من الشيت (syncsheet.mjs) — متعدّلوش بإيدك\n' +
  'export const SNAP_AT = ' + JSON.stringify(at) + ';\n' +
  'export type SnapRow = {section: string|null; name: string|null; brand: string|null; price: number|null; was: number|null; flavors: string[]|null; sizes: {label: string; price: number; was?: number}[]|null; hidden: boolean; out: boolean; desc: string|null; disc: number|null; order: number|null; best: number|null; img: string|null; photos: string[]};\n' +
  'export const SNAP: Record<string, SnapRow> = ' +
  JSON.stringify(SNAP) + ';\n');
console.log('wrote src/sheetSnapshot.ts @', at);

// ── بند ٣١: تابات ثابتة (الأقسام/معلومات الطلب/الأسئلة/الآراء) بتتحفظ وقت البناء ──
// السبب: الموقع كان بيطلب ٧-٨ تابات من الشيت في كل صفحة. دي مش بتتغير كتير، فبقت جزء من البناء
// والموقع بقى بيطلب المنتجات والمتجر بس (+ الباكدجات والتقييمات في صفحاتها).
const STATIC_TABS = [
  { key: 'sections', tab: 'الأقسام' },
  { key: 'info', tab: 'معلومات الطلب' },
  { key: 'faq', tab: 'الأسئلة الشائعة' },
  { key: 'reviews', tab: 'آراء العملاء' },
  { key: 'offers', tab: 'العروض' },
];
const raw = {};
for (const t of STATIC_TABS) {
  try {
    const u = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(t.tab);
    const res = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } });
    const txt = await res.text();
    const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
    const json = JSON.parse(txt.slice(a, b + 1));
    const cols = (json.table.cols || []).map(c => String((c && c.label) || ''));
    raw[t.key] = (json.table.rows || []).map(r => {
      const cell = i => (r.c && r.c[i] ? String(r.c[i].f != null ? r.c[i].f : r.c[i].v) : '').trim();
      const o = {};
      cols.forEach((c, i) => { o[c || String(i)] = cell(i); o[String(i)] = cell(i); });
      return o;
    });
    console.log('static tab', t.tab, (raw[t.key] || []).length, 'rows');
  } catch (err) {
    console.log('static tab FAILED', t.tab, String(err).slice(0, 120));
    raw[t.key] = [];
  }
}
const sectionsStatic = (raw.sections || []).map(r => ({
  id: str(r.id ?? r['0']), label: str(r.label ?? r['1']), title: str(r.title ?? r['2']),
  lead: str(r.lead ?? r['3']), benefits: list(r.benefits ?? r['4']), note: str(r.note ?? r['5']),
  order: num(r.order ?? r['6']),
})).filter(x => x.id);
const infoStatic = (raw.info || []).map(r => ({ t: str(r.title ?? r['0']), d: str(r.text ?? r['1']) })).filter(x => x.t && x.d);
const faqStatic = (raw.faq || []).map(r => ({ q: str(r.question ?? r['0']), a: str(r.answer ?? r['1']) })).filter(x => x.q && x.a);
const reviewsStatic = (raw.reviews || []).map(r => str(r.review ?? r['0'])).filter(Boolean);
// تابات العروض: id المنتج | السعر القديم | سعر العرض | الترتيب | الحالة
const offersStatic = (raw.offers || []).map(r => ({
  id: str(r.id ?? r['id المنتج'] ?? r['0']),
  old: num(r.old ?? r['السعر القديم'] ?? r['1']),
  price: num(r.price ?? r['سعر العرض'] ?? r['2']),
  order: num(r.order ?? r['الترتيب'] ?? r['3']),
  hidden: /مخفي|hidden/i.test(str(r.status ?? r['الحالة'] ?? r['4'])),
})).filter(x => x.id && x.price != null && x.price > 0);
console.log('offers tab rows', offersStatic.length);
writeFileSync('src/sheetStatic.ts',
  '// مولّد وقت البناء من الشيت (syncsheet.mjs) — متعدّلوش بإيدك\n' +
  'export type StaticSection = {id: string; label: string; title: string; lead: string; benefits: string[]; note: string; order: number|null};\n' +
  'export const STATIC_SECTIONS: StaticSection[] = ' + JSON.stringify(sectionsStatic) + ';\n' +
  'export const STATIC_INFO: {t: string; d: string}[] = ' + JSON.stringify(infoStatic) + ';\n' +
  'export const STATIC_FAQ: {q: string; a: string}[] = ' + JSON.stringify(faqStatic) + ';\n' +
  'export const STATIC_REVIEWS: string[] = ' + JSON.stringify(reviewsStatic) + ';\n' +
  'export type StaticOffer = {id: string; old: number|null; price: number; order: number|null; hidden: boolean};\n' +
  'export const STATIC_OFFERS: StaticOffer[] = ' + JSON.stringify(offersStatic) + ';\n');
console.log('wrote src/sheetStatic.ts — sections', sectionsStatic.length, 'info', infoStatic.length, 'faq', faqStatic.length, 'reviews', reviewsStatic.length);

// ── تاريخ الأسعار في الفوتر: بيتحسب من آخر تعديل أسعار في الشيت ──
// بنعمل بصمة لكل الأسعار؛ لو اتغيرت، التاريخ يبقى النهاردة، ولو ما اتغيرتش بيفضل زي ما هو.
const priceSig = Object.keys(SNAP).sort().map(id => {
  const r = SNAP[id];
  return [id, r.price, r.was, r.disc, (r.sizes || []).map(s => s.label + ':' + s.price + ':' + (s.was || '')).join('|')].join(',');
}).join(';');
const priceHash = createHash('sha1').update(priceSig).digest('hex');
let stamp = null;
try { stamp = JSON.parse(readFileSync('src/priceStamp.json', 'utf8')); } catch (e) { stamp = null; }
const todayCairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
const priceDay = (stamp && stamp.hash === priceHash && stamp.date) ? stamp.date : todayCairo;
writeFileSync('src/priceStamp.json', JSON.stringify({ hash: priceHash, date: priceDay }, null, 0) + '\n');
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const [py, pm, pd] = priceDay.split('-').map(Number);
const priceDayAr = pd + ' ' + MONTHS_AR[pm - 1] + ' ' + py;
writeFileSync('src/priceDate.ts',
  '// مولّد وقت البناء من syncsheet.mjs — متعدّلوش بإيدك\n' +
  'export const PRICE_DATE = ' + JSON.stringify(priceDayAr) + ';\n' +
  'export const PRICE_DATE_ISO = ' + JSON.stringify(priceDay) + ';\n');
console.log('price date:', priceDayAr, '(changed:', !(stamp && stamp.hash === priceHash), ')');
