// كروت الأحجام: بينزّل صورة كل حجم من الشيت، يضغطها webp (1200 + 480)، ويكتب src/sizePhotos.ts
// المصدر: src/sizeCards.json (بيتولّد من syncsheet.mjs). لو مفيش لينكات، بيكتب خريطة فاضية والموقع بيرجع للسلوك القديم.
import { writeFileSync, readFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CARDS = 'src/sizeCards.json';
const LOCAL = 'src/sizeCards.local.json'; // كروت بتيجي كملفات (مش لينكات): [{id, idx, file}]
const MANIFEST = 'src/sizePhotos.manifest.json';
const OUT_TS = 'src/sizePhotos.ts';
const PHOTOS = 'src/photos';

const MAGICK = ['magick', '/opt/instinct/media/bin/magick', 'convert', '/opt/instinct/media/bin/convert'];

function magickBin() {
  for (const m of MAGICK) {
    const r = spawnSync(m, ['-version'], { stdio: 'ignore' });
    if (r.status === 0) return m;
  }
  return null;
}

const safe = s => String(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const hash8 = s => createHash('sha1').update(String(s)).digest('hex').slice(0, 8);

let cards = [];
try { cards = JSON.parse(readFileSync(CARDS, 'utf8')); } catch { cards = []; }
if (!Array.isArray(cards)) cards = [];
// كروت محلية (المستخدم بعتها كملفات): بنتعامل معاها بنفس الطريقة من غير تنزيل
try {
  const loc = JSON.parse(readFileSync(LOCAL, 'utf8'));
  if (Array.isArray(loc)) for (const l of loc) if (l && l.id && Number.isFinite(Number(l.idx)) && l.file) cards.push({ id: String(l.id), idx: Number(l.idx), file: String(l.file) });
} catch {}

let manifest = {};
try { manifest = JSON.parse(readFileSync(MANIFEST, 'utf8')); } catch { manifest = {}; }

mkdirSync(PHOTOS, { recursive: true });
const bin = magickBin();
if (!bin) console.log('sizecards: magick مش موجود — هستخدم الملفات القديمة لو موجودة');
console.log('sizecards: size cards in sheet =', cards.length);

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, redirect: 'follow' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) throw new Error('too small ' + buf.length);
  writeFileSync(dest, buf);
  return buf.length;
}

const next = {};
let made = 0, skipped = 0, failed = 0;
for (const c of cards) {
  const id = String(c.id || ''); const idx = Number(c.idx); const url = String(c.url || ''); const file = String(c.file || '');
  const isLocal = !!file;
  if (!id || !Number.isFinite(idx)) continue;
  if (!isLocal && !/^https?:\/\//i.test(url)) continue;
  if (isLocal && !existsSync(file)) { console.log('  size card', id + ':' + idx, 'local file missing', file); failed++; continue; }
  const key = id + ':' + idx;
  const stamp = isLocal ? ('file:' + file + ':' + String(existsSync(file) ? readFileSync(file).length : 0)) : url;
  const h = hash8(stamp);
  const big = `photos/${id}-size${idx}-${h}.webp`;
  const small = `photos/${id}-size${idx}-${h}-s.webp`;
  const bigPath = join(PHOTOS, `${id}-size${idx}-${h}.webp`);
  const smallPath = join(PHOTOS, `${id}-size${idx}-${h}-s.webp`);
  const prev = manifest[key];
  const ready = existsSync(bigPath) && existsSync(smallPath);
  if (ready && prev && prev.url === stamp) { next[key] = prev; skipped++; continue; }
  if (!bin) {
    if (ready && prev) { next[key] = prev; skipped++; } else failed++;
    continue;
  }
  const tmp = isLocal ? file : join(tmpdir(), `szcard-${process.pid}-${safe(id)}-${idx}-${h}.png`);
  try {
    const bytes = isLocal ? 0 : await download(url, tmp);
    const r1 = spawnSync(bin, [tmp, '-resize', '1200x1200', '-strip', '-quality', '82', '-define', 'webp:method=6', bigPath], { stdio: 'ignore' });
    const r2 = spawnSync(bin, [tmp, '-resize', '480x480', '-strip', '-quality', '82', '-define', 'webp:method=6', smallPath], { stdio: 'ignore' });
    if (r1.status !== 0 || r2.status !== 0) throw new Error('magick failed');
    next[key] = { url: stamp, big, small };
    made++;
    console.log('  size card', key, 'ok', bytes, 'bytes in');
  } catch (e) {
    if (ready && prev) { next[key] = prev; skipped++; }
    else failed++;
    console.log('  size card', key, 'FAILED', String(e).slice(0, 120));
  } finally {
    if (!isLocal) { try { rmSync(tmp, { force: true }); } catch {} }
  }
}

writeFileSync(MANIFEST, JSON.stringify(next, null, 1));

// نكتب ملف TS فيه imports ثابتة (Vite بيعمل لها bundle/hash)
const keys = Object.keys(next).filter(k => existsSync(join(PHOTOS, next[k].big.split('/').pop())) && existsSync(join(PHOTOS, next[k].small.split('/').pop())));
keys.sort();
let ts = '// مولّد وقت البناء من الشيت (sizecards.mjs) — متعدّلوش بإيدك\n';
ts += '// كروت الأحجام: صورة لكل حجم، مفتاحها "<id>:<رقم الحجم>"\n';
const imports = [];
const entries = [];
for (const k of keys) {
  const e = next[k];
  const [id, idx] = k.split(':');
  const base = `sz_${safe(id)}_${idx}_${hash8(e.url)}`;
  imports.push(`import ${base} from './${e.big}';`);
  imports.push(`import ${base}s from './${e.small}';`);
  entries.push(`  ${JSON.stringify(k)}: { big: ${base}, small: ${base}s },`);
}
ts += imports.join('\n') + (imports.length ? '\n\n' : '');
ts += 'export const SHEET_SIZE_PHOTO: Record<string, { big: string; small: string }> = {\n' + entries.join('\n') + (entries.length ? '\n' : '') + '};\n';
writeFileSync(OUT_TS, ts);
console.log('sizecards done — made', made, 'skipped', skipped, 'failed', failed, 'in map', keys.length);
