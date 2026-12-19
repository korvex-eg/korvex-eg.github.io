import React, { useEffect, useMemo, useState } from 'react';
import { Product } from './data';
import { SiteData, RawBundle, clearSheetCache } from './sheet';
import { ADMIN_ENDPOINT } from './adminConfig';

const KEY_STORE = 'kvx_admin_s'; // sessionStorage: بيتمسح مع قفل التاب
const TRY_KEY = 'kvx_admin_tries';

// المفتاح بيتقرا من اللينك مرة واحدة، وبعدين بيتشال من شريط العنوان فوراً
// ويتحفظ في sessionStorage (بيتمسح مع قفل التاب) — مش في localStorage
function urlKey(): string {
    try {
        const sp = new URLSearchParams(window.location.search || '');
        const h = window.location.hash || '';
        const i = h.indexOf('k=');
        const v = sp.get('k') || (i >= 0 ? h.slice(i + 2).split('&')[0] : '');
        if (v) {
            try { sessionStorage.setItem(KEY_STORE, v); } catch (_) { /* ignore */ }
            sp.delete('k');
            const q = sp.toString();
            window.history.replaceState(null, '', window.location.pathname + (q ? '?' + q : ''));
            return v;
        }
        return sessionStorage.getItem(KEY_STORE) || '';
    } catch (_) { return ''; }
}

function triesLeft(): number {
    try { return Math.max(0, 5 - Number(sessionStorage.getItem(TRY_KEY) || 0)); } catch (_) { return 5; }
}
function bumpTry(): void {
    try { sessionStorage.setItem(TRY_KEY, String(Number(sessionStorage.getItem(TRY_KEY) || 0) + 1)); } catch (_) { /* ignore */ }
}

function shrink(f: File): Promise<string> {
    return new Promise((res, rej) => {
        const url = URL.createObjectURL(f);
        const im = new Image();
        im.onload = () => {
            const M = 900;
            let w = im.width, h = im.height;
            const k = Math.min(1, M / Math.max(w, h));
            w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const x = c.getContext('2d');
            if (!x) { rej(new Error('canvas')); return; }
            x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
            x.drawImage(im, 0, 0, w, h);
            URL.revokeObjectURL(url);
            res(c.toDataURL('image/jpeg', 0.86));
        };
        im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
        im.src = url;
    });
}

const sizesText = (p: Product) => (p.sizes || []).map(s => s.label + '=' + s.price + (s.was ? '~' + s.was : '') + (s.img ? '|' + s.img : '')).join('; ');
const servingsOf = (name: string) => { const m = name.match(/(\d+)\s*servings/i); return m ? m[1] : ''; };
function withServings(name: string, n: string): string {
    const v = Number(n);
    if (!String(n).trim() || !isFinite(v) || v <= 0) return name;
    if (/(\d+)\s*servings/i.test(name)) return name.replace(/(\d+)\s*servings/i, v + ' servings');
    return name.replace(/\s*$/, '') + ', ' + v + ' servings';
}

type Draft = { price?: string; name?: string; brand?: string; desc?: string; img?: string; sizes?: string; servings?: string; stock?: string; disc?: string };

export function Admin({ site }: { site: SiteData }) {
    const [ok, setOk] = useState(false);
    const [curKey, setCurKey] = useState<string>(() => urlKey());
    const [ver, setVer] = useState(0);
    const [tryKey, setTryKey] = useState('');
    const [gateMsg, setGateMsg] = useState('');
    const [newKey, setNewKey] = useState('');
    const [keyMsg, setKeyMsg] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [q, setQ] = useState('');
    const [sec, setSec] = useState('');
    const [limit, setLimit] = useState(40);
    const [statusF, setStatusF] = useState<'all' | 'visible' | 'hidden'>('all');
    const [stat, setStat] = useState<Record<string, 'visible' | 'hidden'>>({});
    const [secState, setSecState] = useState<Record<string, string>>({});
    const [soonOnly, setSoonOnly] = useState(false);
    const [drafts, setDrafts] = useState<Record<string, Draft>>({});
    const [st, setSt] = useState<Record<string, string>>({});
    const [savedImg, setSavedImg] = useState<Record<string, string>>({});
    const [photos, setPhotos] = useState<Record<string, string[]>>({});
    const [savedName, setSavedName] = useState<Record<string, string>>({});
    const [savedBrand, setSavedBrand] = useState<Record<string, string>>({});
    const [adding, setAdding] = useState(false);
    const [bestOnly, setBestOnly] = useState(false);
    const [bestState, setBestState] = useState<Record<string, number>>({});
    const [bOpen, setBOpen] = useState(false);
    const [bRows, setBRows] = useState<RawBundle[]>([]);
    const [bEd, setBEd] = useState<Record<number, { name?: string; suit?: string; discount?: string; ids?: string }>>({});
    const [bq, setBq] = useState<Record<number, string>>({});
    const [nw, setNw] = useState<{ section: string; brand: string; name: string; price: string; servings: string; desc: string; img?: string }>({ section: '', brand: '', name: '', price: '', servings: '', desc: '' });

    // التحقق على السكربت بس. مفيش أي مفتاح في الكود، ومفيش أي فتح بدون رد سيرفر صريح.
    async function checkKey(k: string): Promise<boolean> {
        if (!k) return false;
        try {
            const r = await fetch(ADMIN_ENDPOINT + '?check=' + encodeURIComponent(k), { cache: 'no-store' });
            const j = await r.json();
            if (!j || typeof j.v === 'undefined') { setGateMsg('مش قادر أتأكد من المفتاح — جرّب تاني'); return false; }
            setVer(Number(j.v));
            return !!j.valid;
        } catch (_) {
            setGateMsg('مش قادر أوصل للسيرفر — اتأكد من النت وجرّب تاني');
            return false;
        }
    }

    useEffect(() => {
        let live = true;
        const k = urlKey();
        if (!k) return;
        checkKey(k).then(v => {
            if (!live) return;
            if (v) { setCurKey(k); setOk(true); }
            else { try { sessionStorage.removeItem(KEY_STORE); } catch (_) { /* ignore */ } if (!gateMsg) setGateMsg('المفتاح مش صالح'); }
        });
        return () => { live = false; };
    }, []);

    useEffect(() => { setBRows(site.bundleRows || []); }, [site]);

    useEffect(() => {
        const h = () => {
            const k = urlKey();
            if (k && k !== curKey) checkKey(k).then(v => { if (v) { setCurKey(k); setOk(true); } });
        };
        window.addEventListener('hashchange', h);
        return () => window.removeEventListener('hashchange', h);
    }, [curKey]);

    // كل المنتجات: الظاهر + المخفي (المخفي مش موجود في site.all)
    const everyProduct = useMemo(() => {
        const m = new Map<string, Product>();
        for (const p of site.all) m.set(p.id, p);
        for (const p of (site.hidden || [])) if (!m.has(p.id)) m.set(p.id, p);
        return Array.from(m.values());
    }, [site]);
    const isHidden = (p: Product) => (stat[p.id] ? stat[p.id] === 'hidden' : (site.hidden || []).some(x => x.id === p.id));
    const secOf = (p: Product) => secState[p.id] || (site.sectionOf && site.sectionOf[p.id]) || '';
    const nHidden = everyProduct.filter(isHidden).length;
    const nVisible = everyProduct.length - nHidden;
    const base = everyProduct;
    const rankOf = (p: Product) => (bestState[p.id] !== undefined ? bestState[p.id] : (p.best || 0));
    const bestCount = site.all.filter(x => rankOf(x) > 0).length;
    const list = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return base.filter(p => {
            if (statusF === 'hidden' && !isHidden(p)) return false;
            if (statusF === 'visible' && isHidden(p)) return false;
            if (needle && !(p.name + ' ' + p.brand + ' ' + p.id).toLowerCase().includes(needle)) return false;
            if (sec && secOf(p) !== sec) return false;
            if (soonOnly && p.price > 0) return false;
            if (bestOnly && rankOf(p) <= 0) return false;
            return true;
        });
    }, [base, q, sec, soonOnly, bestOnly, bestState, statusF, stat, secState]);

    if (!ok) {
        return <div className="adm-wrap adm-lock" dir="rtl">
            <h1 className="adm-h1">لوحة تحكم KORVEX</h1>
            <p className="adm-sub">الصفحة دي خاصة بصاحب المتجر. اكتب المفتاح عشان تفتحها.</p>
            <input className="adm-key" value={tryKey} onChange={e => setTryKey(e.target.value)} placeholder="المفتاح" dir="ltr" autoComplete="off" />
            <button type="button" className="adm-save" disabled={triesLeft() === 0} onClick={async () => {
                const k = tryKey.trim();
                if (!k) { setGateMsg('اكتب المفتاح الأول'); return; }
                if (triesLeft() === 0) { setGateMsg('محاولات كتير — اقفل الصفحة وافتحها تاني بعد شوية'); return; }
                setGateMsg('بتتحقق...');
                if (await checkKey(k)) { try { sessionStorage.setItem(KEY_STORE, k); } catch (_) { /* ignore */ } setCurKey(k); setOk(true); setGateMsg(''); }
                else { bumpTry(); setGateMsg('المفتاح غلط — فاضل ' + triesLeft() + ' محاولة'); }
            }}>فتح</button>
            {gateMsg ? <p className="adm-err">{gateMsg}</p> : null}
            <p className="adm-hint">مفيش أي بيانات بتتحمّل قبل التحقق. المفتاح بيتحقق على السيرفر مش في المتصفح.</p>
        </div>;
    }

    const full = ver >= 2;
    const canBack = ver >= 3;
    const canBest = ver >= 4;
    const canSec = ver >= 5;
    const canOrd = ver >= 5;
    const canBundles = ver >= 5;
    const writeKey = curKey;
    const setD = (id: string, patch: Draft) => setDrafts(s => ({ ...s, [id]: { ...(s[id] || {}), ...patch } }));

    async function pick(id: string, f: File | undefined) {
        if (!f) return;
        try { setD(id, { img: await shrink(f) }); }
        catch (_) { setSt(s => ({ ...s, [id]: 'الصورة دي مش بتتقرا، جرّب صورة تانية' })); }
    }

    async function post(body: Record<string, unknown>) {
        const r = await fetch(ADMIN_ENDPOINT, { method: 'POST', body: new URLSearchParams({ payload: JSON.stringify({ ...body, key: writeKey }) }) });
        const j = await r.json();
        // أي تعديل اتحفظ: بنمسح كاش الشيت المحلي فورًا عشان الريفريش الجاي يبان فيه
        if (j && j.ok) clearSheetCache();
        return j;
    }

    // صور المنتج: الصورة الأساسية + أي عدد صور إضافية (بتتخزن في عمود «صورة الضهر» مفصولة بـ ؛)
    const photosOf = (p: Product) => photos[p.id] || p.photos || (p.back ? [p.back] : []);

    async function addPhoto(p: Product, f: File | undefined) {
        if (!f) return;
        setSt(s => ({ ...s, [p.id]: 'بترفع الصورة...' }));
        try {
            const dataUrl = await shrink(f);
            const up = await post({ op: 'update', id: p.id, fields: { back: dataUrl } });
            if (!up || !up.ok || !up.back) { setSt(s => ({ ...s, [p.id]: 'مش اترفعت: ' + ((up && up.error) || 'خطأ') })); return; }
            const list = [...photosOf(p), String(up.back)];
            const r2 = await post({ op: 'update', id: p.id, fields: { back: list.join(';') } });
            if (r2 && r2.ok) { setPhotos(s => ({ ...s, [p.id]: list })); setSt(s => ({ ...s, [p.id]: 'الصورة اتضافت ✓' })); }
            else setSt(s => ({ ...s, [p.id]: 'مش اتحفظت القايمة: ' + ((r2 && r2.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function delPhoto(p: Product, url: string) {
        const list = photosOf(p).filter(x => x !== url);
        setSt(s => ({ ...s, [p.id]: 'بيمسح...' }));
        try {
            const r = await post({ op: 'update', id: p.id, fields: { back: list.join(';') } });
            if (r && r.ok) { setPhotos(s => ({ ...s, [p.id]: list })); setSt(s => ({ ...s, [p.id]: 'اتمسحت ✓' })); }
            else setSt(s => ({ ...s, [p.id]: 'مش اتمسحت: ' + ((r && r.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    // الترتيب: ↑↓ بيحسب ترتيب القسم كله ويكتبه أرقام (10، 20، 30...)
    async function moveOrd(p: Product, dir: number) {
        if (!canOrd) return;
        const sec = secOf(p);
        const list = (site.products[sec] || []).map((x, i) => ({ x, i, r: x.order != null && x.order > 0 ? x.order : 1e6 + i })).sort((a, b) => a.r - b.r || a.i - b.i).map(o => o.x);
        const i = list.findIndex(x => x.id === p.id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= list.length) return;
        const next = [...list];
        next[i] = list[j]; next[j] = list[i];
        setSt(s => ({ ...s, [p.id]: 'بظبط الترتيب...' }));
        let okAll = true;
        for (let k = 0; k < next.length; k++) {
            const want = (k + 1) * 10;
            if (next[k].order === want) continue;
            const r = await post({ op: 'update', id: next[k].id, fields: { order: want } });
            if (!r || !r.ok) { okAll = false; break; }
        }
        setSt(s => ({ ...s, [p.id]: okAll ? 'الترتيب اتظبط ✓' : 'مش عارف أظبط الترتيب — جرّب تاني' }));
        if (okAll) setTimeout(() => { try { window.location.reload(); } catch (_) { /* ignore */ } }, 900);
    }

    async function save(p: Product) {
        const d = drafts[p.id];
        if (!d) return;
        let name = savedName[p.id] || p.name;
        if (d.name !== undefined) name = d.name;
        if (d.servings !== undefined) name = withServings(name, d.servings);
        const fields: Record<string, unknown> = {};
        if (name !== p.name || d.servings !== undefined) fields.name = name;
        if (d.brand !== undefined) fields.brand = d.brand;
        if (d.price !== undefined && d.price !== '') fields.price = Number(d.price);
        if (d.desc !== undefined) fields.desc = d.desc;
        if (full && d.sizes !== undefined) fields.sizes = d.sizes;
        if (full && d.stock !== undefined) fields.stock = d.stock;
        if (full && d.disc !== undefined) fields.discount = String(d.disc).trim() === '' ? 0 : Number(d.disc);
        if (d.img) fields.image = d.img;
        if (!Object.keys(fields).length) return;
        setSt(s => ({ ...s, [p.id]: 'بيتحفظ...' }));
        try {
            const body: Record<string, unknown> = full
                ? { op: 'update', id: p.id, fields }
                : { id: p.id, name: fields.name, price: fields.price, desc: fields.desc, image: fields.image };
            const j = await post(body);
            if (j && j.ok) {
                if (j.image) setSavedImg(s => ({ ...s, [p.id]: String(j.image) }));
                if (fields.name) setSavedName(s => ({ ...s, [p.id]: String(fields.name) }));
                if (fields.brand !== undefined) setSavedBrand(s => ({ ...s, [p.id]: String(fields.brand) }));
                setSt(s => ({ ...s, [p.id]: 'اتحفظ ✓ — ظاهر على الموقع' }));
                setDrafts(s => { const c = { ...s }; delete c[p.id]; return c; });
            } else {
                setSt(s => ({ ...s, [p.id]: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
            }
        } catch (_) {
            setSt(s => ({ ...s, [p.id]: 'مش قادر أتأكد إنه اتحفظ — افتح الموقع وشوف' }));
        }
    }

    async function unhide(p: Product) {
        setSt(s => ({ ...s, [p.id]: 'بيرجع للموقع...' }));
        try {
            const j = await post({ op: 'update', id: p.id, fields: { stock: 'متوفر' } });
            if (j && j.ok) {
                setStat(s => ({ ...s, [p.id]: 'visible' }));
                setSt(s => ({ ...s, [p.id]: 'رجع للموقع ✓ — ظاهر للناس دلوقتي' }));
            } else setSt(s => ({ ...s, [p.id]: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function moveSec(p: Product, sec: string) {
        const before = secOf(p);
        setSecState(s => ({ ...s, [p.id]: sec }));
        setSt(s => ({ ...s, [p.id]: 'بينقل القسم...' }));
        try {
            const j = await post({ op: 'update', id: p.id, fields: { section: sec } });
            if (j && j.ok) setSt(s => ({ ...s, [p.id]: 'اتنقل للقسم ✓' }));
            else {
                setSecState(s => ({ ...s, [p.id]: before }));
                setSt(s => ({ ...s, [p.id]: 'مش اتنقل: ' + ((j && j.error) || 'خطأ') }));
            }
        } catch (_) {
            setSecState(s => ({ ...s, [p.id]: before }));
            setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' }));
        }
    }

    async function hide(p: Product) {
        setSt(s => ({ ...s, [p.id]: 'بيتشال...' }));
        try {
            const j = await post({ op: 'hide', id: p.id });
            if (j && j.ok) {
                setStat(s => ({ ...s, [p.id]: 'hidden' }));
                setSt(s => ({ ...s, [p.id]: 'اتشال من الموقع ✓ — موجود تحت «مخفي» وزرار رجّعه جنبه' }));
                setDrafts(s => { const c = { ...s }; delete c[p.id]; return c; });
            } else setSt(s => ({ ...s, [p.id]: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function toggleBest(p: Product) {
        if (!canBest) return;
        const on = rankOf(p) > 0;
        setSt(s => ({ ...s, [p.id]: on ? 'بيتشال من الأكثر مبيعًا...' : 'بيتضاف للأكثر مبيعًا...' }));
        try {
            if (on) {
                const j = await post({ op: 'update', id: p.id, fields: { best: 0 } });
                if (j && j.ok) { setBestState(s => ({ ...s, [p.id]: 0 })); setSt(s => ({ ...s, [p.id]: 'اتشال من الأكثر مبيعًا ✓' })); }
                else setSt(s => ({ ...s, [p.id]: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
            } else {
                const next = Math.max(0, ...site.all.map(x => rankOf(x)), ...Object.values(bestState)) + 1;
                const j = await post({ op: 'update', id: p.id, fields: { best: next } });
                if (j && j.ok) { setBestState(s => ({ ...s, [p.id]: next })); setSt(s => ({ ...s, [p.id]: 'اتضاف للأكثر مبيعًا ✓ (رقم ' + next + ')' })); }
                else setSt(s => ({ ...s, [p.id]: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
            }
        } catch (_) { setSt(s => ({ ...s, [p.id]: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function moveBest(p: Product, dir: number) {
        if (!canBest) return;
        const ordered = site.all.map(x => ({ p: x, r: rankOf(x) })).filter(x => x.r > 0).sort((a, b) => a.r - b.r);
        const i = ordered.findIndex(x => x.p.id === p.id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= ordered.length) return;
        const a = ordered[i], b = ordered[j];
        try {
            const r1 = await post({ op: 'update', id: a.p.id, fields: { best: b.r } });
            const r2 = await post({ op: 'update', id: b.p.id, fields: { best: a.r } });
            if (r1 && r1.ok && r2 && r2.ok) {
                setBestState(s => ({ ...s, [a.p.id]: b.r, [b.p.id]: a.r }));
                setSt(s => ({ ...s, [a.p.id]: 'الترتيب اتظبط ✓' }));
            } else setSt(s => ({ ...s, [a.p.id]: 'مش عارف أظبط الترتيب — جرّب تاني' }));
        } catch (_) { setSt(s => ({ ...s, [a.p.id]: 'مش عارف أظبط الترتيب — جرّب تاني' })); }
    }

    async function bundleSave(row: number, cur: RawBundle) {
        const e = bEd[row] || {};
        const name = (e.name !== undefined ? e.name : cur.name).trim();
        const ids = (e.ids !== undefined ? e.ids : cur.ids).trim();
        const suit = e.suit !== undefined ? e.suit : cur.suit;
        const disc = e.discount !== undefined ? e.discount : String(cur.discount);
        if (!name) { setSt(s => ({ ...s, bundle: 'محتاج اسم البكج' })); return; }
        if (!ids) { setSt(s => ({ ...s, bundle: 'محتاج منتج واحد على الأقل' })); return; }
        setSt(s => ({ ...s, bundle: 'بيتحفظ...' }));
        try {
            const j = await post({ op: 'bundleSave', row, fields: { name, suit, ids, discount: Number(disc) || 20 } });
            if (j && j.ok) {
                setSt(s => ({ ...s, bundle: 'البكج اتحفظ ✓ — الموقع هيعرضه على طول' }));
                setTimeout(() => { try { window.location.reload(); } catch (_) { /* ignore */ } }, 1100);
            } else setSt(s => ({ ...s, bundle: 'مش اتحفظ: ' + ((j && j.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, bundle: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function bundleDelete(row: number) {
        setSt(s => ({ ...s, bundle: 'بيمسح...' }));
        try {
            const j = await post({ op: 'bundleDelete', row });
            if (j && j.ok) {
                setSt(s => ({ ...s, bundle: 'البكج اتمسح ✓' }));
                setTimeout(() => { try { window.location.reload(); } catch (_) { /* ignore */ } }, 900);
            } else setSt(s => ({ ...s, bundle: 'مش اتمسح: ' + ((j && j.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, bundle: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function addNew() {
        if (!nw.section || !nw.name.trim() || !(Number(nw.price) > 0)) { setSt(s => ({ ...s, new: 'محتاج القسم والاسم والسعر' })); return; }
        const id = 'custom-' + Date.now().toString(36);
        const name = nw.servings ? withServings(nw.name.trim(), nw.servings) : nw.name.trim();
        setSt(s => ({ ...s, new: 'بيتضاف...' }));
        try {
            const j = await post({ op: 'add', id, fields: { section: nw.section, brand: nw.brand, name, price: Number(nw.price), desc: nw.desc, stock: 'متوفر', image: nw.img } });
            if (j && j.ok) {
                setSt(s => ({ ...s, new: 'اتضاف ✓ — الصفحة هتحدّث لوحدها' }));
                setTimeout(() => { try { window.location.reload(); } catch (_) {} }, 1400);
            } else setSt(s => ({ ...s, new: 'مش اتضاف: ' + ((j && j.error) || 'خطأ') }));
        } catch (_) { setSt(s => ({ ...s, new: 'مش عارف أتأكد — جرّب تاني' })); }
    }

    async function changeKey() {
        const nk = newKey.trim();
        if (nk.length < 8) { setKeyMsg('المفتاح الجديد قصير — 8 حروف على الأقل'); return; }
        setKeyMsg('بيتغير...');
        try {
            const j = await post({ op: 'setkey', newkey: nk });
            if (j && j.ok) {
                try { sessionStorage.setItem(KEY_STORE, nk); } catch (_) { /* ignore */ }
                setCurKey(nk);
                try { window.history.replaceState(null, '', '/admin'); } catch (_) { /* ignore */ }
                setNewKey('');
                setKeyMsg('المفتاح اتغير ✓ والمفتاح القديم بطل. اللينك بقى /admin ومش محتاج تحط المفتاح فيه — اكتبه في خانة المفتاح.');
            } else setKeyMsg('مش اتغير: ' + ((j && j.error) || 'خطأ'));
        } catch (_) { setKeyMsg('مش عارف أتأكد — جرّب تاني'); }
    }

    return <div className="adm-wrap" dir="rtl">
        <header className="adm-head">
            <div>
                <h1 className="adm-h1">لوحة تحكم KORVEX</h1>
                <p className="adm-sub">{site.all.length} منتج · تعديل كل حاجة من هنا</p>
            </div>
            <a className="adm-open" href="/">الموقع ←</a>
        </header>
        {!full ? <p className="adm-warn">الحقول الجديدة (الماركة، الأحجام، الحصص، التوفر، الخصم، إضافة ومسح منتج، تغيير المفتاح) محتاجة تحديث السكربت — خطوة لصق واحدة زي المرة اللي فاتت. لحد ساعتها السعر والاسم والوصف والصورة شغالين عادي.</p> : null}
        {full && !canBest ? <p className="adm-warn">{canBack ? 'زرار «الأكثر مبيعًا» محتاج تحديث السكربت (نسخة ٤) — نفس اللصقة اللي بتشغّل صورة الضهر.' : 'زرار «صورة الضهر» وزرار «الأكثر مبيعًا» محتاجين تحديث السكربت — خطوة لصق واحدة. باقي الحقول شغالة عادي.'}</p> : null}
        {full && canBest && !site.bestReady ? <p className="adm-warn">عمود «الأكثر مبيعاً» لسه ما اتعملش في الشيت — لحد ما يتضاف، القسم على الموقع بيعرض الـ٨ القديمين، وأول منتج تعلّمه هيستبدلهم كلهم.</p> : null}

        <div className="adm-tools">
            <input className="adm-search" value={q} onChange={e => setQ(e.target.value)} placeholder="دوّر على منتج…" />
            <div className="adm-chips">
                <button type="button" className={'adm-chip' + (statusF === 'all' ? ' on' : '')} onClick={() => setStatusF('all')}>الكل ({everyProduct.length})</button>
                <button type="button" className={'adm-chip' + (statusF === 'visible' ? ' on' : '')} onClick={() => setStatusF('visible')}>ظاهر ({nVisible})</button>
                <button type="button" className={'adm-chip adm-chip-hid' + (statusF === 'hidden' ? ' on' : '')} onClick={() => setStatusF('hidden')}>مخفي ({nHidden})</button>
                <button type="button" className={'adm-chip' + (sec === '' ? ' on' : '')} onClick={() => setSec('')}>كل الأقسام</button>
                {site.sections.filter(s => s.path !== '/').map(s => <button type="button" key={s.id} className={'adm-chip' + (sec === s.id ? ' on' : '')} onClick={() => setSec(s.id)}>{s.label}</button>)}
                <button type="button" className={'adm-chip' + (soonOnly ? ' on' : '')} onClick={() => setSoonOnly(v => !v)}>السعر قريب</button>
                <button type="button" className={'adm-chip adm-chip-best' + (bestOnly ? ' on' : '')} onClick={() => setBestOnly(v => !v)}>الأكثر مبيعًا ({bestCount})</button>
            </div>
        </div>

        {!full ? <div className="adm-addbox adm-off">
            <button type="button" className="adm-addbtn" disabled>＋ ضيف منتج جديد</button>
            <button type="button" className="adm-addbtn" disabled>🔑 غيّر المفتاح</button>
        </div> : null}

        {full ? <div className="adm-addbox">
            <button type="button" className="adm-addbtn" onClick={() => setAdding(v => !v)}>{adding ? '× اقفل' : '＋ ضيف منتج جديد'}</button>
            {adding ? <div className="adm-addform">
                <label className="adm-lab">القسم
                    <select className="adm-sel" value={nw.section} onChange={e => setNw({ ...nw, section: e.target.value })}>
                        <option value="">اختار القسم</option>
                        {site.sections.filter(s => s.path !== '/').map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                </label>
                <label className="adm-lab">الماركة
                    <input className="adm-in" value={nw.brand} onChange={e => setNw({ ...nw, brand: e.target.value })} dir="ltr" placeholder="Red Rex" />
                </label>
                <label className="adm-lab">اسم المنتج
                    <input className="adm-in" value={nw.name} onChange={e => setNw({ ...nw, name: e.target.value })} dir="ltr" placeholder="Monohydrate 300g" />
                </label>
                <div className="adm-grid2">
                    <label className="adm-lab">عدد الحصص
                        <input className="adm-in" type="number" inputMode="numeric" value={nw.servings} onChange={e => setNw({ ...nw, servings: e.target.value })} dir="ltr" placeholder="60" />
                    </label>
                    <label className="adm-lab">السعر (جنيه)
                        <input className="adm-in" type="number" inputMode="numeric" value={nw.price} onChange={e => setNw({ ...nw, price: e.target.value })} dir="ltr" placeholder="1050" />
                    </label>
                </div>
                <label className="adm-lab">الوصف (اختياري)
                    <textarea className="adm-desc" rows={2} value={nw.desc} onChange={e => setNw({ ...nw, desc: e.target.value })} />
                </label>
                <div className="adm-acts">
                    <label className="adm-pick">📷 صورة المنتج
                        <input type="file" accept="image/*" onChange={async e => { const f = e.target.files ? e.target.files[0] : undefined; if (f) { try { setNw({ ...nw, img: await shrink(f) }); } catch (_) {} } }} />
                    </label>
                    <button type="button" className="adm-save on" onClick={addNew}>ضيف</button>
                    {nw.img ? <span className="adm-status">الصورة جاهزة</span> : null}
                </div>
                {st.new ? <p className="adm-status">{st.new}</p> : null}
            </div> : null}
        </div> : null}

        {full ? <div className="adm-addbox">
            <button type="button" className="adm-addbtn" onClick={() => setBOpen(v => !v)}>{bOpen ? '× اقفل الباكدجات' : '🎁 الباكدجات (' + bRows.length + ')'}</button>
            {bOpen ? <div className="adm-addform">
                {!canBundles ? <p className="adm-hint">إدارة الباكدجات محتاجة تحديث السكربت (نسخة ٥) — خطوة لصق واحدة. لحد ساعتها الباكدجات بتتعدل من تاب «البكجات» في الشيت.</p> : null}
                {bRows.map(b => {
                    const e = bEd[b.row] || {};
                    const ids = (e.ids !== undefined ? e.ids : b.ids).split(';').map(x => x.trim()).filter(Boolean);
                    const nm = (v: string) => { const pr = everyProduct.find(x => x.id === v); return pr ? pr.brand + ' ' + pr.name : v; };
                    const setIds = (next: string[]) => setBEd(s => ({ ...s, [b.row]: { ...(s[b.row] || {}), ids: next.join(';') } }));
                    const matches = (bq[b.row] || '').trim()
                        ? everyProduct.filter(x => (x.name + ' ' + x.brand + ' ' + x.id).toLowerCase().includes((bq[b.row] || '').toLowerCase()) && ids.indexOf(x.id) < 0).slice(0, 5)
                        : [];
                    return <div className="adm-bundle" key={b.row}>
                        <label className="adm-lab">اسم البكج
                            <input className="adm-in" defaultValue={b.name} onChange={ev => setBEd(s => ({ ...s, [b.row]: { ...(s[b.row] || {}), name: ev.target.value } }))} />
                        </label>
                        <label className="adm-lab">وصف قصير (لمين البكج)
                            <input className="adm-in" defaultValue={b.suit} onChange={ev => setBEd(s => ({ ...s, [b.row]: { ...(s[b.row] || {}), suit: ev.target.value } }))} />
                        </label>
                        <div className="adm-grid2">
                            <label className="adm-lab">نسبة الخصم %
                                <input className="adm-in" type="number" inputMode="numeric" defaultValue={String(b.discount)} onChange={ev => setBEd(s => ({ ...s, [b.row]: { ...(s[b.row] || {}), discount: ev.target.value } }))} dir="ltr" />
                            </label>
                            <label className="adm-lab">عدد المنتجات
                                <input className="adm-in" value={String(ids.length)} readOnly dir="ltr" />
                            </label>
                        </div>
                        <div className="adm-bchips">
                            {ids.map(id => <span className="adm-bchip" key={id}><bdi dir="ltr">{nm(id)}</bdi><button type="button" onClick={() => setIds(ids.filter(x => x !== id))} aria-label="شيل">×</button></span>)}
                        </div>
                        <label className="adm-lab">زوّد منتج للبكج (اكتب اسم أو ماركة)
                            <input className="adm-in" value={bq[b.row] || ''} placeholder="مثال: Whey" onChange={ev => setBq(s => ({ ...s, [b.row]: ev.target.value }))} />
                        </label>
                        {matches.length ? <div className="adm-bmatch">{matches.map(x => <button type="button" key={x.id} className="adm-bpick" onClick={() => { setIds([...ids, x.id]); setBq(s => ({ ...s, [b.row]: '' })); }}><bdi dir="ltr">{x.brand} {x.name}</bdi></button>)}</div> : null}
                        <div className="adm-acts">
                            <button type="button" className={'adm-save' + (bEd[b.row] ? ' on' : '')} disabled={!canBundles || !bEd[b.row]} onClick={() => bundleSave(b.row, b)}>حفظ البكج</button>
                            <button type="button" className="adm-del" disabled={!canBundles} onClick={() => bundleDelete(b.row)}>امسح البكج</button>
                        </div>
                    </div>;
                })}
                <div className="adm-bundle adm-bundle-new">
                    <label className="adm-lab">بكج جديد — الاسم
                        <input className="adm-in" value={(bEd[0] || {}).name || ''} onChange={ev => setBEd(s => ({ ...s, 0: { ...(s[0] || {}), name: ev.target.value } }))} />
                    </label>
                    <label className="adm-lab">وصف قصير
                        <input className="adm-in" value={(bEd[0] || {}).suit || ''} onChange={ev => setBEd(s => ({ ...s, 0: { ...(s[0] || {}), suit: ev.target.value } }))} />
                    </label>
                    <div className="adm-grid2">
                        <label className="adm-lab">نسبة الخصم %
                            <input className="adm-in" type="number" inputMode="numeric" placeholder="20" value={(bEd[0] || {}).discount || ''} onChange={ev => setBEd(s => ({ ...s, 0: { ...(s[0] || {}), discount: ev.target.value } }))} dir="ltr" />
                        </label>
                        <label className="adm-lab">عدد المنتجات
                            <input className="adm-in" value={String(((bEd[0] || {}).ids || '').split(';').filter(Boolean).length)} readOnly dir="ltr" />
                        </label>
                    </div>
                    <div className="adm-bchips">
                        {((bEd[0] || {}).ids || '').split(';').filter(Boolean).map(id => <span className="adm-bchip" key={id}><bdi dir="ltr">{id}</bdi><button type="button" onClick={() => setBEd(s => ({ ...s, 0: { ...(s[0] || {}), ids: ((s[0] || {}).ids || '').split(';').filter(x => x && x !== id).join(';') } }))} aria-label="شيل">×</button></span>)}
                    </div>
                    <label className="adm-lab">زوّد منتج
                        <input className="adm-in" value={bq[0] || ''} placeholder="اكتب اسم المنتج" onChange={ev => setBq(s => ({ ...s, 0: ev.target.value }))} />
                    </label>
                    {(bq[0] || '').trim() ? <div className="adm-bmatch">{everyProduct.filter(x => (x.name + ' ' + x.brand + ' ' + x.id).toLowerCase().includes((bq[0] || '').toLowerCase())).slice(0, 5).map(x => <button type="button" key={x.id} className="adm-bpick" onClick={() => setBEd(s => { const cur = ((s[0] || {}).ids || '').split(';').filter(Boolean); return { ...s, 0: { ...(s[0] || {}), ids: [...cur, x.id].join(';') } }; })}><bdi dir="ltr">{x.brand} {x.name}</bdi></button>)}</div> : null}
                    <div className="adm-acts">
                        <button type="button" className={'adm-save' + (bEd[0] ? ' on' : '')} disabled={!canBundles || !bEd[0]} onClick={() => bundleSave(0, { row: 0, name: '', suit: '', ids: '', discount: 20 })}>ضيف البكج</button>
                    </div>
                </div>
                {st.bundle ? <p className="adm-status">{st.bundle}</p> : null}
            </div> : null}
        </div> : null}

        {full ? <div className="adm-addbox">
            <button type="button" className="adm-addbtn" onClick={() => setShowKey(v => !v)}>{showKey ? '× اقفل' : '🔑 غيّر المفتاح'}</button>
            {showKey ? <div className="adm-addform">
                <label className="adm-lab">المفتاح الجديد (8 حروف على الأقل)
                    <input className="adm-in" value={newKey} onChange={e => setNewKey(e.target.value)} dir="ltr" placeholder="اكتب مفتاح جديد" autoComplete="off" />
                </label>
                <div className="adm-acts">
                    <button type="button" className="adm-save on" onClick={changeKey}>غيّر المفتاح</button>
                </div>
                <p className="adm-hint">بعد التغيير المفتاح القديم بيبطل على طول. احفظ اللينك الجديد في مكان آمن.</p>
                {keyMsg ? <p className="adm-status">{keyMsg}</p> : null}
            </div> : null}
        </div> : null}

        <p className="adm-count">ظاهر {Math.min(limit, list.length)} من {list.length}</p>
        <div className="adm-list">
            {list.slice(0, limit).map(p => {
                const d = drafts[p.id] || {};
                const img = d.img || savedImg[p.id] || p.photo;
                const gal = photosOf(p);
                const dirty = Object.keys(d).length > 0;
                const nm = savedName[p.id] || p.name;
                const br = savedBrand[p.id] !== undefined ? savedBrand[p.id] : p.brand;
                const hid = isHidden(p);
                const curStock = hid ? 'مخفي' : (site.out.has(p.id) ? 'غير متوفر' : 'متوفر');
                return <div className="adm-row" key={p.id}>
                    <div className="adm-top">
                        <img className="adm-thumb" src={img} alt="" loading="lazy" />
                        {gal.slice(0, 2).map(u => <img key={u} className="adm-thumb adm-thumb-b" src={u} alt="" loading="lazy" />)}
                        {gal.length > 2 ? <span className="adm-thumb adm-thumb-n">+{gal.length - 2}</span> : null}
                        <div className="adm-meta">
                            <input key={'n' + p.id + nm} className="adm-name" defaultValue={nm} onChange={e => setD(p.id, { name: e.target.value })} dir="ltr" />
                            <span className="adm-brand" dir="ltr">{p.id}</span>
                            <a className="adm-view" href={'/p/' + p.id} target="_blank" rel="noopener noreferrer">شوف الكارت على الموقع ↗</a>
                        </div>
                    </div>
                    <div className="adm-grid3">
                        <label className="adm-lab">الماركة
                            <input key={'b' + p.id + br} className="adm-in" defaultValue={br} onChange={e => setD(p.id, { brand: e.target.value })} dir="ltr" />
                        </label>
                        <label className="adm-lab">السعر (جنيه)
                            <input className="adm-in" type="number" inputMode="numeric" defaultValue={p.price > 0 ? String(p.price) : ''} placeholder={p.price > 0 ? '' : 'السعر قريب'} onChange={e => setD(p.id, { price: e.target.value })} dir="ltr" />
                        </label>
                        <label className="adm-lab">خصم %
                            <input className="adm-in" type="number" inputMode="numeric" defaultValue={p.disc ? String(p.disc) : ''} placeholder="0" onChange={e => setD(p.id, { disc: e.target.value })} dir="ltr" disabled={!full} />
                        </label>
                    </div>
                    <label className="adm-lab">القسم
                        <select className="adm-sel" value={secOf(p)} disabled={!canSec} onChange={e => moveSec(p, e.target.value)}>
                            {site.sections.filter(sc => sc.path !== '/').map(sc => <option key={sc.id} value={sc.id}>{sc.label}</option>)}
                        </select>
                    </label>
                    <div className="adm-grid2">
                        <label className="adm-lab">عدد الحصص
                            <input className="adm-in" type="number" inputMode="numeric" defaultValue={servingsOf(nm)} onChange={e => setD(p.id, { servings: e.target.value })} dir="ltr" disabled={!full} />
                        </label>
                        <label className="adm-lab">التوفر
                            <select className="adm-sel" defaultValue={curStock} onChange={e => setD(p.id, { stock: e.target.value })} disabled={!full}>
                                <option value="متوفر">متوفر</option>
                                <option value="غير متوفر">غير متوفر</option>
                                <option value="مخفي">مخفي (مش ظاهر)</option>
                            </select>
                        </label>
                    </div>
                    <label className="adm-lab">الوصف في صفحة المنتج
                        <textarea className="adm-desc" rows={2} defaultValue={p.desc || ''} placeholder="سيبها فاضية = الوصف الافتراضي للقسم" onChange={e => setD(p.id, { desc: e.target.value })} />
                    </label>
                    <label className="adm-lab">الأحجام (كل حجم في سطر: 250 جم - 50 سكوب=775)
                        <textarea className="adm-desc" rows={2} defaultValue={sizesText(p)} placeholder="سيبها فاضية = مفيش أحجام" onChange={e => setD(p.id, { sizes: e.target.value })} dir="auto" disabled={!full} />
                    </label>
                    {gal.length ? <div className="adm-gal">{gal.map((u, i) => <span className="adm-gal-i" key={u + i}><img src={u} alt="" loading="lazy" /><button type="button" className="adm-gal-x" onClick={() => delPhoto(p, u)} aria-label="امسح الصورة">×</button></span>)}</div> : null}
                    <div className="adm-acts">
                        <label className="adm-pick">📷 غيّر الصورة
                            <input type="file" accept="image/*" onChange={e => pick(p.id, e.target.files ? e.target.files[0] : undefined)} />
                        </label>
                        <label className="adm-pick">＋ ضيف صورة
                            <input type="file" accept="image/*" onChange={e => addPhoto(p, e.target.files ? e.target.files[0] : undefined)} />
                        </label>
                        <button type="button" className={'adm-star' + (rankOf(p) > 0 ? ' on' : '')} disabled={!canBest} onClick={() => toggleBest(p)}>{rankOf(p) > 0 ? '★ في الأكثر مبيعًا' : '☆ ضيف للأكثر مبيعًا'}</button>
                        <span className="adm-ord">
                            <button type="button" className="adm-move" disabled={!canOrd} onClick={() => moveOrd(p, -1)} aria-label="طلّعه">↑</button>
                            <button type="button" className="adm-move" disabled={!canOrd} onClick={() => moveOrd(p, 1)} aria-label="نزّله">↓</button>
                        </span>
                        {canBest && rankOf(p) > 0 ? <span className="adm-mv">
                            <button type="button" className="adm-move" onClick={() => moveBest(p, -1)} aria-label="طلع">↑</button>
                            <button type="button" className="adm-move" onClick={() => moveBest(p, 1)} aria-label="نزّل">↓</button>
                        </span> : null}
                        <button type="button" className={'adm-save' + (dirty ? ' on' : '')} disabled={!dirty} onClick={() => save(p)}>حفظ</button>
                        {full ? (hid
                            ? <button type="button" className="adm-unhide" onClick={() => unhide(p)}>رجّعه للموقع</button>
                            : <button type="button" className="adm-del" onClick={() => hide(p)}>اخفيه من الموقع</button>) : null}
                        {st[p.id] ? <span className="adm-status">{st[p.id]}</span> : null}
                    </div>
                </div>;
            })}
        </div>
        {list.length > limit ? <button type="button" className="adm-more" onClick={() => setLimit(l => l + 40)}>شوف المزيد ({list.length - limit})</button> : null}
        <p className="adm-foot">أي تعديل هنا بيظهر على لينك الموقع للناس على طول.</p>
    </div>;
}
