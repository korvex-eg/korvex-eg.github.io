// بيقرا الشيت وقت البناء ويطلّع ids المنتجات المخفية/غير المتوفرة
import { writeFileSync } from 'node:fs';
const SHEET = '1W7gT0_CBTi6GuAJ2gAoqhwGTRQU5UB7a_tiAf_4yXHk';
const TAB = 'المنتجات';
const url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(TAB);
let hidden = [], out = [];
try {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  const txt = await res.text();
  const s = txt.indexOf('{'), e = txt.lastIndexOf('}');
  const json = JSON.parse(txt.slice(s, e + 1));
  const cols = (json.table.cols || []).map(c => String((c && c.label) || ''));
  let iId = cols.indexOf('id'), iSt = cols.indexOf('الحالة');
  if (iId < 0) iId = 0;
  if (iSt < 0) iSt = 9;
  for (const r of json.table.rows || []) {
    const cell = i => (r.c && r.c[i] ? String(r.c[i].f != null ? r.c[i].f : r.c[i].v) : '').trim();
    const id = cell(iId);
    if (!id) continue;
    const st = cell(iSt);
    if (/مخفي|hidden/i.test(st)) hidden.push(id);
    else if (/غير متوفر|غير متاح|نفذ/i.test(st)) out.push(id);
  }
  console.log('sheet status: hidden', hidden.length, '| out', out.length, hidden.join(','));
} catch (err) {
  console.log('sheet status fetch failed, keeping previous file:', String(err).slice(0, 120));
  process.exit(0);
}
writeFileSync('src/sheetStatus.ts',
  '// مولّد وقت البناء من الشيت (sheetstatus.mjs) — متعدّلوش بإيدك\nexport const HIDDEN_IDS: string[] = ' + JSON.stringify(hidden) + ';\nexport const OUT_IDS: string[] = ' + JSON.stringify(out) + ';\n');
