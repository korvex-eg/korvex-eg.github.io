// بياخد snapshot من شيت المنتجات وقت البناء ويكتبه في src/sheetSnapshot.ts
// الهدف: الاسم والسعر في HTML الثابت وفي الكتالوج المدمج يبقوا زي الشيت بالظبط
// (كانوا قدام من data.ts فالصفحة كانت بتعرض اسم/سعر قديم قبل ما الشيت يحمّل)
import { writeFileSync } from 'node:fs';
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
