import React, { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Product } from './data';
import { PDP_CONTENT } from './pdpContent';
import { loadSiteData, BUILTIN, SiteData, SectionDef, BundleDef, Rating, SHIP_LINE, SHIP_FREE_2000, SHIP_PREPAID, PAY_NUMBER, ACTIVE_CITIES, DAKAHLIA, GOVERNORATES, govFee, OFFER_UNTIL } from './sheet';
import { Admin } from './Admin';
import { ADMIN_ENDPOINT } from './adminConfig';
import { AboutPage, PolicyPage } from './Info';

const SiteCtx = React.createContext<SiteData>(BUILTIN);
// ready = بيانات الشيت وصلت (أو فشلت) — قبل كده مفيش أي سعر يظهر خالص
const ReadyCtx = React.createContext<boolean>(true);
// إضافة للسلة من زرار Order Now — رسالة تأكيد بدل ما ينقلك على طول
const AddCtx = React.createContext<(key: string) => void>(() => { });
const Price = ({ v }: { v: number }) => {
    const ready = useContext(ReadyCtx);
    if (!ready) return <span className="px-skel" aria-label="السعر بيتحمّل">—</span>;
    return <>{money(v)}</>;
};
import brandLogo from './photos/brand-logo.webp';
import heroBrand from './photos/hero-brand-v4.webp';
import hero1 from './photos/hero-1.webp';
import hero2 from './photos/hero-2.webp';
import hero3 from './photos/hero-3.webp';
import cat_protein from './photos/cat/protein.webp';
import cat_massgainer from './photos/cat/massgainer.webp';
import cat_creatine from './photos/cat/creatine.webp';
import cat_preworkout from './photos/cat/preworkout.webp';
import cat_citrulline from './photos/cat/citrulline.webp';
import cat_carb from './photos/cat/carb.webp';
import cat_isolate from './photos/cat/isolate.webp';
import cat_burner from './photos/cat/burner.webp';

const SHIP_MSGS = ['شحن مجاني عند الدفع المسبق', SHIP_FREE_2000];
const SHIP_EMOJI = ['💳', '📦'];

const PHONE = '201152884715';
const wa = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
const money = (n: number) => n.toLocaleString('en-US') + ' ج';
const FREE_SHIP_OVER = 2000;

const I = (d: React.ReactNode) => <svg viewBox="0 0 48 48" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const CAT_PICK: Record<string, string> = { protein: 'protein-0', isolate: 'novogen-isolate-2kg', creatine: 'creatine-32', massgainer: 'massgainer-14', preworkout: 'preworkout-1', citrulline: 'citrulline-13', carb: 'carb-19', burner: 'black-spider-25' };
const CATIMG: Record<string, string> = { protein: cat_protein, massgainer: cat_massgainer, creatine: cat_creatine, preworkout: cat_preworkout, citrulline: cat_citrulline, carb: cat_carb, isolate: cat_isolate, burner: cat_burner };
const icons: Record<string, React.ReactNode> = {
    protein: I(<><rect x="12" y="16" width="24" height="26" rx="4" /><path d="M14 16v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4" /><path d="M18 26h12M18 32h12" /></>),
    massgainer: I(<><path d="M14 14h20l4 8-2 20H12L10 22z" /><path d="M16 14l3-6h10l3 6" /><path d="M18 28h12" /></>),
    creatine: I(<><path d="M24 6l15 9v18l-15 9-15-9V15z" /><circle cx="24" cy="24" r="5" /></>),
    preworkout: I(<><path d="M27 4L10 27h13l-3 17 18-24H25z" /></>),
    carb: I(<><path d="M10 38h28" /><path d="M14 38c0-10 4-16 10-16s10 6 10 16" /><path d="M20 22c0-6 8-6 8 0" /></>),
    citrulline: I(<><path d="M24 6c8 10 12 16 12 22a12 12 0 0 1-24 0c0-6 4-12 12-22z" /><path d="M19 29a5 5 0 0 0 5 5" /></>),
    isolate: I(<><path d="M24 4l14 8v24l-14 8-14-8V12z" /><path d="M10 12l14 8 14-8M24 20v24" /></>),
    burner: I(<><path d="M24 5c6 8 11 12 11 19a11 11 0 0 1-22 0c0-4 2-7 5-10 0 4 2 6 4 6-1-6 0-11 2-15z" /><path d="M24 34a5 5 0 0 0 5-5c0-3-2-5-5-8-3 3-5 5-5 8a5 5 0 0 0 5 5z" /></>),
};





const trustIcons: Record<string, React.ReactNode> = {
    shield: I(<><path d="M24 4l14 6v10c0 10-6 18-14 22-8-4-14-12-14-22V10z" /><path d="M17 23l5 5 9-10" /></>),
    cash: I(<><rect x="6" y="12" width="36" height="24" rx="4" /><circle cx="24" cy="24" r="5" /><path d="M11 19h.01M37 29h.01" /></>),
    truck: I(<><path d="M4 14h22v18H4z" /><path d="M26 20h10l6 6v6h-16z" /><circle cx="12" cy="34" r="3" /><circle cx="34" cy="34" r="3" /></>),
    ret: I(<><path d="M10 14h20a10 10 0 0 1 0 20H14" /><path d="M16 8l-8 6 8 6" /></>),
};
const TRUST = [
    { icon: 'shield', label: 'أصلي 100% بضمان' },
    { icon: 'cash', label: 'دفع عند الاستلام' },
    { icon: 'truck', label: 'توصيل لكل المحافظات' },
    { icon: 'ret', label: 'استرجاع 14 يوم' },
];
const scrollTo = (sel: string) => (e: React.MouseEvent) => { e.preventDefault(); document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
const GOALS = [
    { label: 'بناء عضل', desc: 'بروتين + كرياتين', bi: 0 },
    { label: 'زيادة وزن', desc: 'ماس جينر + كرياتين', bi: 2 },
    { label: 'طاقة وتركيز', desc: 'بري ورك أوت + سيترولين', bi: 1 },
];
const BEST_IDS = ['protein-14', 'massgainer-7', 'creatine-0', 'creatine-2', 'creatine-3', 'preworkout-1', 'citrulline-0', 'citrulline-8'];

const TYPE_RULES: [RegExp, string][] = [
    [/hydroly/i, 'هيدروليزد'],
    [/isolate/i, 'أيزوليت'],
    [/concentrate/i, 'كونسنتريت'],
    [/peptide/i, 'بيبتايد'],
    [/micronized/i, 'ميكرونايزد'],
    [/monohydrate/i, 'مونوهيدرات'],
    [/creapure/i, 'كريابيور'],
    [/tablets?|capsules?|softgels?/i, 'أقراص وكبسولات'],
    [/2:1/, 'مالات 2:1'],
    [/3:1/, 'مالات 3:1'],
    [/carb|cream of rice|glucohydra/i, 'كارب'],
];
const ptype = (name: string): string => {
    for (const [re, label] of TYPE_RULES) if (re.test(name)) return label;
    return 'أخرى';
};
const spec = (name: string, noType?: boolean): string => {
    const parts: string[] = [];
    const sv = name.match(/(\d+)\s*servings?/i);
    if (sv) parts.push(sv[1] + ' حصة');
    const sc = name.match(/(\d+)\s*scoops?/i);
    if (sc) parts.push(sc[1] + ' سكوب');
    const tb = name.match(/(\d+)\s*tablets?/i);
    if (tb) parts.push(tb[1] + ' قرص');
    const cp = name.match(/(\d+)\s*(?:[\w-]+\s*)?(?:capsules?|caps)\b/i);
    if (cp) parts.push(cp[1] + ' كبسولة');
    const sa = name.match(/(\d+)\s*sachets?/i);
    if (sa) parts.push(sa[1] + ' ساشيه');
    const pk = name.match(/(\d+)\s*packs?/i);
    if (pk) parts.push(pk[1] + ' باك');
    const kg = name.match(/(\d+(?:\.\d+)?)\s*kg/i);
    if (kg) parts.push(kg[1] + ' كجم');
    else { const g = name.match(/(\d+)\s*g\b/i); if (g) parts.push(g[1] + ' جرام'); }
    const mg = name.match(/(\d+)\s*mg/i);
    if (mg && parts.length < 2) parts.push(mg[1] + ' مجم');
    if (!parts.length && !noType) { const t = ptype(name); if (t !== 'أخرى') parts.push(t); }
    return parts.slice(0, 2).join(' · ');
};
// سطر الحجم للمنتجات اللي اتقصّر عنوانها (الحصص اتشالت من الاسم عشان العنوان ميلفّش سطرين)
// المفتاح = id المنتج، والقيمة = نفس سطر الحجم القديم اللي كان بيتحسب من الاسم
const SPEC_LABEL: Record<string, string> = {
    'citrulline-1': '40 حصة · 130 جرام',
    'citrulline-14': '63 حصة · 250 جرام',
    'protein-6': '70 حصة · 5 باوند',
    'protein-16': '90 حصة · 2.27 كجم',
    'massgainer-4': '15 حصة · 2.27 كجم',
    'massgainer-12': '18 حصة · 5.4 كجم',
    'creatine-9': '80 حصة · 400 جرام',
    'creatine-29': '60 حصة · 300 جرام',
    'preworkout-0': '60 حصة · 600 جرام',
    'preworkout-2': '30 حصة · 330 جرام',
    'preworkout-14': '20 حصة · 380 جرام',
    'preworkout-15': '40 حصة · 380 جرام',
    'hydroxycut-hardcore-elite': '50 حصة · 100 كبسولة',
    'lipo6-black-uc': '60 حصة · 60 كبسولة',
};
const specLine = (p: { id: string; name: string }): string => SPEC_LABEL[p.id] || spec(p.name);

// اسم وسطر مواصفات لكل مقاس — للمنتجات اللي ليها أكتر من مقاس والاسم لازم يتبع المقاس المختار
const SIZE_FACE: Record<string, { name: string; spec: string }[]> = {
    'protein-21': [
        { name: 'Z Protein, 1.5kg, 45 servings', spec: '45 حصة · 1.5 كجم' },
        { name: 'Z Protein, 1kg, 30 servings', spec: '30 حصة · 1 كجم' },
    ],
    'citrulline-1': [
        { name: 'Citrulline Malate 3000', spec: '40 حصة · 130 جرام' },
        { name: 'Citrulline Malate 3000', spec: '80 حصة · 260 جرام' },
    ],
    'preworkout-11': [
        { name: 'C4 Original, 470g, 50 servings', spec: '50 حصة · 470 جرام' },
        { name: 'C4 Original, 267g, 30 servings', spec: '30 حصة · 267 جرام' },
    ],
};
const sizeFace = (id: string, si: number, multi: boolean) => (multi ? (SIZE_FACE[id] || [])[si] : undefined);
// اسم المنتج من غير الوزن والحصص (اللي بتتعرض عربي في سطر المواصفات)
const coreName = (name: string): string => name
    .replace(/\s*,?\s*\d+\s*(?:servings?|scoops?|tablets?|capsules?|caps)\b/ig, '')
    .replace(/\s*,?\s*\d+(?:\.\d+)?\s*(?:kg|g|mg)\b/ig, '')
    .replace(/[\s,·–—-]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim() || name;

// بند ٣٢: سطر عربي في صفحة كل منتج بكلمات العميل (القسم + الماركة + الحجم + السعر)
const AR_CAT: Record<string, string> = {
    protein: 'بروتين واي (واي بروتين)',
    isolate: 'بروتين أيزوليت (واي معزول)',
    massgainer: 'ماس جينر لزيادة الوزن (جينر)',
    creatine: 'كرياتين مونوهيدرات',
    preworkout: 'بري ورك أوت (مكمل قبل التمرين)',
    citrulline: 'سيترولين ماليت (حمض أميني)',
    carb: 'كارب (كاربوهيدرات)',
    burner: 'حارق دهون (فات برنر)',
};

const FlavorPick = function FlavorPick({ flavors, value, onChange }: { flavors: string[]; value: number; onChange: (i: number) => void }) {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) return;
        const onDoc = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
    }, [open]);
    return <div className={'flavor-pick' + (open ? ' is-open' : '')} ref={box}>
        <button type="button" className="flavor-btn" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={'الطعم: ' + flavors[value]} dir="ltr">
            <span>{flavors[value]}</span><i aria-hidden="true">▾</i>
        </button>
        {open ? <ul className="flavor-menu" role="listbox" aria-label="الطعم">
            {flavors.map((f, i) => <li key={f} role="option" aria-selected={i === value}>
                <button type="button" dir="ltr" onClick={() => { onChange(i); setOpen(false); }}>{f}</button>
            </li>)}
        </ul> : null}
    </div>;
};

const Stars = function Stars({ r, big }: { r: Rating; big?: boolean }) {
    const full = Math.round(r.avg);
    return <span className={'stars' + (big ? ' stars-md' : '')} role="img" aria-label={'تقييم ' + r.avg.toFixed(1) + ' من ٥ من ' + r.count + ' تقييم'}>
        <span className="stars-ico" dir="ltr" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span key={i} className={'star' + (i < full ? ' is-on' : '')}>★</span>)}</span>
        <bdi className="stars-num" dir="ltr">{r.avg.toFixed(1)}</bdi>
        <span className="stars-count">({r.count})</span>
    </span>;
};

// بعد الطلب: تقييم المنتجات اللي طلبها — بيتبعت للسكربت اللي بيكتب في الشيت
function RateOrder({ items }: { items: CartItem[] }) {
    const [sel, setSel] = useState<Record<string, number>>({});
    const [txt, setTxt] = useState<Record<string, string>>({});
    const [sent, setSent] = useState<Record<string, boolean>>({});
    const [busy, setBusy] = useState<string | null>(null);
    const seen: Record<string, Product> = {};
    for (const it of items) if (!seen[it.p.id]) seen[it.p.id] = it.p;
    const list = Object.keys(seen).map(k => seen[k]);
    if (!list.length) return null;
    const send = async (pid: string) => {
        const stars = sel[pid] || 0;
        if (!stars || busy) return;
        setBusy(pid);
        const body = JSON.stringify({ type: 'review', id: pid, stars, text: (txt[pid] || '').trim().slice(0, 600), order: new Date().toISOString() });
        try { await fetch(ADMIN_ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, body }); } catch (_) { /* no-cors: مفيش رد */ }
        setSent(s => ({ ...s, [pid]: true }));
        setBusy(null);
    };
    return <div className="rate-block">
        <h3 className="rate-title">قيّم المنتجات اللي طلبتها</h3>
        <p className="rate-sub">رأيك بيساعد اللي جاي بعدك. التقييم بيظهر بعد مراجعتنا.</p>
        {list.map(p => <div className="rate-item" key={p.id}>
            <p className="rate-name" dir="ltr">{p.brand} {p.name}</p>
            {sent[p.id] ? <p className="rate-thanks" role="status">شكراً! وصلنا تقييمك وهيظهر بعد المراجعة.</p> : <>
                <div className="rate-stars" role="group" aria-label={'تقييم ' + p.name}>
                    {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" className={'rate-star' + ((sel[p.id] || 0) >= n ? ' is-on' : '')} aria-label={n + ' من ٥'} aria-pressed={(sel[p.id] || 0) === n} onClick={() => setSel(s2 => ({ ...s2, [p.id]: n }))}>★</button>)}
                </div>
                <textarea className="rate-ta" rows={2} maxLength={600} placeholder="اكتب رأيك (اختياري)" value={txt[p.id] || ''} onChange={e => setTxt(t => ({ ...t, [p.id]: e.target.value }))} aria-label={'رأيك في ' + p.name} />
                <button type="button" className="rate-send" disabled={!sel[p.id] || busy === p.id} onClick={() => send(p.id)}>{busy === p.id ? '...' : 'ابعت التقييم'}</button>
            </>}
        </div>)}
    </div>;
}

const Tile = memo(function Tile({ p, qty, onBump, showOffer }: { p: Product; qty: Record<string, number>; onBump: (id: string, d: number) => void; showOffer?: boolean }) {
    const nav = useNavigate();
    const site = useContext(SiteCtx);
    const onAdd = useContext(AddCtx);
    const out = site.out.has(p.id);
    const [si, setSi] = useState(0);
    const [fi, setFi] = useState(0);
    const size = p.sizes && p.sizes.length ? p.sizes[Math.min(si, p.sizes.length - 1)] : null;
    const flavor = p.flavors && p.flavors.length ? p.flavors[Math.min(fi, p.flavors.length - 1)] : null;
    const face = sizeFace(p.id, Math.min(si, (p.sizes || []).length - 1), !!(p.sizes && p.sizes.length > 1));
    const line = face ? face.spec : specLine(p);
    const shownName = face ? face.name : p.name;
    const price = size ? size.price : p.price;
    const old = size ? (size.was ?? null) : (p.was ?? null);
    const baseKey = `${p.id}~${size ? si : 0}~${flavor ? fi : 0}`;
    const key = showOffer && p.offer ? baseKey + '~o' : baseKey;
    const href = showOffer && p.offer && Date.now() <= OFFER_UNTIL ? '/p/' + p.id + '?o=1' : '/p/' + p.id;
    const q = qty[key] || 0;
    const n = q > 0 ? q : 1;
    const pct = old && old > price ? Math.round((1 - price / old) * 100) : 0;
    // كروت الأحجام: صورة لكل حجم — التقليب بينها بيغيّر الحجم المختار (والسعر معاه) عشان الصورة والسعر يفضلوا متطابقين
    const sizesArr = p.sizes || [];
    const photoIdxs = sizesArr.map((_, i) => i).filter(i => !!sizesArr[i].photo);
    const canFlip = photoIdxs.length > 1;
    const goSize = (dir: number) => {
        if (!canFlip) return;
        const cur = photoIdxs.indexOf(si);
        const nxt = cur < 0 ? 0 : (cur + dir + photoIdxs.length) % photoIdxs.length;
        setSi(photoIdxs[nxt]);
    };
    const swipeRef = useRef<{ x: number; y: number } | null>(null);
    const movedRef = useRef(false);
    const onPhotoTouchStart = (e: React.TouchEvent) => { const t = e.touches[0]; swipeRef.current = { x: t.clientX, y: t.clientY }; movedRef.current = false; };
    const onPhotoTouchEnd = (e: React.TouchEvent) => {
        const st = swipeRef.current; swipeRef.current = null;
        if (!st) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - st.x, dy = t.clientY - st.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { movedRef.current = true; goSize(dx < 0 ? 1 : -1); }
    };
    const onPhotoClick = (e: React.MouseEvent) => { if (movedRef.current) { movedRef.current = false; e.preventDefault(); e.stopPropagation(); } };
    const sizePhoto = (size && size.photo) || null;
    const sizePhotoSm = (size && size.photoSm) || sizePhoto;
    const flavPhoto = (flavor && p.flavorPhotos && p.flavorPhotos[flavor]) || null;
    const img = sizePhoto || flavPhoto || p.photo;
    const imgSm = sizePhotoSm || sizePhoto || flavPhoto || p.photoSm || p.photo;
    const flipIdx = canFlip ? photoIdxs.indexOf(si) : -1;
    return <article id={'prod-' + p.id} className={'shop-tile' + (out ? ' is-out' : '')}>
        <div className="shop-photo-wrap">
        <Link className="shop-photo" to={href} aria-label={`${p.brand} ${p.name}`} onClick={onPhotoClick} onTouchStart={canFlip ? onPhotoTouchStart : undefined} onTouchEnd={canFlip ? onPhotoTouchEnd : undefined}><img src={imgSm} srcSet={imgSm !== img ? `${imgSm} 480w, ${img} 800w` : undefined} sizes="(max-width: 700px) 46vw, 240px" alt={`${p.brand} ${p.name}`} loading="lazy" decoding="async" data-alt-src={p.fbPhoto || p.photo} />{out ? <span className="shop-out-badge">غير متوفر</span> : null}</Link>
        {canFlip ? <>
            <button type="button" className="sz-nav sz-prev" dir="ltr" aria-label="الحجم السابق" onClick={e => { e.preventDefault(); e.stopPropagation(); goSize(-1); }}>‹</button>
            <button type="button" className="sz-nav sz-next" dir="ltr" aria-label="الحجم التالي" onClick={e => { e.preventDefault(); e.stopPropagation(); goSize(1); }}>›</button>
            <span className="sz-dots" aria-hidden="true">{photoIdxs.map((_, k) => <i key={k} className={'sz-dot' + (k === flipIdx ? ' is-on' : '')} />)}</span>
        </> : null}
        </div>
        <div className="shop-body">
            <h3 className="shop-brand" dir="ltr">{p.brand}</h3>
            <Link className="shop-name pd-link" to={href} dir="ltr">{shownName}</Link>
            {site.ratings[p.id] ? <Stars r={site.ratings[p.id]} /> : null}
            <p className="shop-spec">{line}</p>
            <p className="shop-price">{price > 0 ? <>{showOffer && p.offer ? <><strong className="offer-now"><Price v={p.offer.price} /></strong><s className="shop-was"><Price v={p.offer.old} /></s><span className="shop-off">وفّر {Math.round((1 - p.offer.price / p.offer.old) * 100)}%</span></> : p.disc && p.disc > 0 && p.disc < 95 ? <><strong><Price v={price} /></strong><s className="shop-was"><Price v={Math.round(price / (1 - p.disc / 100))} /></s><span className="shop-off">خصم {Math.round(p.disc)}%</span></> : <strong><Price v={price} /></strong>}</> : <strong className="shop-soon">السعر قريب</strong>}{!out ? <span className="shop-avail">متوفر</span> : null}</p>
            {p.sizes && p.sizes.length > 1 ? <div className="shop-opts" role="group" aria-label="الحجم">{p.sizes.map((sz, i) => <button key={sz.label} type="button" className={'shop-chip' + (i === si ? ' is-sel' : '')} onClick={() => setSi(i)}>{sz.label}</button>)}</div> : null}
            {p.flavors && p.flavors.length ? <FlavorPick flavors={p.flavors} value={fi} onChange={setFi} /> : null}
            {out || price <= 0
                ? <span className="shop-order is-disabled">{out ? 'غير متوفر حالياً' : 'السعر قريب'}</span>
                : <>
                    <div className="shop-qty" role="group" aria-label="الكمية">
                        <button type="button" onClick={() => onBump(key, 1)} aria-label="زود الكمية">+</button>
                        <span aria-live="polite">{q}</span>
                        <button type="button" onClick={() => onBump(key, -1)} disabled={q === 0} aria-label="قلل الكمية">−</button>
                    </div>
                    <button type="button" className="shop-order" dir="ltr" onClick={() => onAdd(key)}>Order Now</button>
                </>}
        </div>
    </article>;
});

// كارت مختصر لصفوف الأقسام في الرئيسية: صورة بنفس الحجم + الاسم + السعر + زرار اطلب
// (النكهة والكمية والوصف والمقاسات مكانها صفحة المنتج)
const MiniTile = memo(function MiniTile({ p, onAdd }: { p: Product; onAdd: (key: string) => void }) {
    const site = useContext(SiteCtx);
    const out = site.out.has(p.id);
    const key = `${p.id}~0~0`;
    const href = '/p/' + p.id;
    const img = p.photoSm || p.photo;
    return <article id={'prod-' + p.id} className={'shop-tile is-mini' + (out ? ' is-out' : '')}>
        <div className="shop-photo-wrap">
            <Link className="shop-photo" to={href} aria-label={`${p.brand} ${p.name}`}>
                <img src={img} alt={`${p.brand} ${p.name}`} loading="lazy" decoding="async" data-alt-src={p.fbPhoto || p.photo} />
                {out ? <span className="shop-out-badge">غير متوفر</span> : null}
            </Link>
        </div>
        <div className="shop-body">
            <Link className="shop-name pd-link" to={href} dir="ltr">{p.name}</Link>
            <p className="shop-price">{p.price > 0 ? <strong><Price v={p.price} /></strong> : <strong className="shop-soon">السعر قريب</strong>}</p>
            {out || p.price <= 0
                ? <span className="shop-order is-disabled">{out ? 'غير متوفر حالياً' : 'السعر قريب'}</span>
                : <button type="button" className="shop-order" onClick={() => onAdd(key)}>اطلب</button>}
        </div>
    </article>;
});

// ترتيب أولوية الماركات جوه كل قسم — طلب صاحب المتجر
const PRIORITY: string[] = ['novogen', 'red rex', 'crea power', 'pureganic', 'tractor', 'muscletech', 'cesar'];
// ترتيب يدوي من اللوحة (order) بيكسب على ترتيب الماركات
const rankOf = (p: Product) => (p.order != null && p.order > 0 ? p.order : 100000 + prioRank(p.brand, p.name));
const prioRank = (brand: string, name: string) => {
    const b = (brand || '').toLowerCase(), n = (name || '').toLowerCase();
    if (b.indexOf('novogen') >= 0 || b.indexOf('novagen') >= 0) return 0;
    if (b.indexOf('red rex') >= 0) return 1;
    if (b.indexOf('crea power') >= 0) return 2;
    if (b.indexOf('pureganic') >= 0) return 3;
    if (b.indexOf('tractor') >= 0) return 4;
    if (b.indexOf('muscletech') >= 0) return 5;
    if (b.indexOf('cesar') >= 0) return 6;
    return PRIORITY.length;
};

function Category({ cat, qty, onBump }: { cat: SectionDef; qty: Record<string, number>; onBump: (id: string, d: number) => void }) {
    const site = useContext(SiteCtx);
    const list = site.products[cat.id] || [];
    const [search, setSearch] = useState('');
    const [brand, setBrand] = useState('');
    const [typ, setTyp] = useState('');
    const [sort, setSort] = useState('default');
    const brands = useMemo(() => [...new Set(list.map(p => canonBrand(p.brand)))], [list]);
    const types = useMemo(() => [...new Set(list.map(p => ptype(p.name)))], [list]);
    const shown = useMemo(() => {
        let r = list.filter(p =>
            (!brand || canonBrand(p.brand) === brand) &&
            (!typ || ptype(p.name) === typ) &&
            (!search || qMatch(blob(p, site.catLabel), norm(search.trim()))));
        if (sort === 'asc') r = [...r].sort((a, b) => a.price - b.price);
        if (sort === 'desc') r = [...r].sort((a, b) => b.price - a.price);
        return sortOut(r, site.out);
    }, [list, search, brand, typ, sort, site.catLabel, site.out]);
    const ordered = useMemo(() => shown.map((p, i) => ({ p, i, r: prioRank(p.brand, p.name) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.p), [shown]);
    const nav = useNavigate();
    return <section aria-label={cat.label} id="cat-view" style={{ scrollMarginTop: 76 }}>
        <div className="shop-head shop-head-sm">
            <h2>{cat.label} <span className="shop-en" dir="ltr">{cat.title}</span></h2>
            <p className="shop-count">{list.length} منتج</p>
        </div>
        <div className="shop-tools">
            <input className="shop-search" type="search" dir="auto" placeholder="دوّر بالاسم أو الماركة..." value={search} onChange={e => setSearch(e.target.value)} aria-label="بحث" />
            <div className="shop-tools-row">
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label="الترتيب">
                    <option value="default">الترتيب</option>
                    <option value="asc">الأقل سعراً</option>
                    <option value="desc">الأعلى سعراً</option>
                </select>
                <select value={brand} onChange={e => setBrand(e.target.value)} aria-label="الماركة" dir="auto">
                    <option value="">كل الماركات</option>
                    {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                {types.length > 1 ? <select value={typ} onChange={e => setTyp(e.target.value)} aria-label="النوع">
                    <option value="">كل الأنواع</option>
                    {types.map(t => <option key={t} value={t}>{t}</option>)}
                </select> : null}
            </div>
        </div>
        {shown.length
            ? <div className="shop-grid" id="cat-grid" style={{ scrollMarginTop: 84 }}>{ordered.map(p => <Tile key={p.id} p={p} qty={qty} onBump={onBump} />)}</div>
            : <div className="shop-empty"><p>مفيش نتائج مطابقة. جرّب كلمة تانية أو اسألنا على واتساب.</p><a className="track-btn" href={wa('أهلا KORVEX، بدوّر على: ' + search)} target="_blank" rel="noopener noreferrer">اسألنا على واتساب</a></div>}
        <p className="shop-back-wrap"><a className="shop-back" href="/" onClick={e => { e.preventDefault(); nav('/'); }}>↑ كل الأقسام</a></p>
    </section>;
}

// شريط الأقسام في صفحة القسم: القسم المختار معلّم، و"كل الأقسام" بترجع للصفحة الرئيسية
function CatBar() {
    const site = useContext(SiteCtx);
    const loc = useLocation();
    const nav = useNavigate();
    const pid = loc.pathname.indexOf('/p/') === 0 ? loc.pathname.slice(3) : '';
    const cur = site.sections.find(c => c.path === loc.pathname) || (pid ? site.sections.find(c => (site.products[c.id] || []).some(x => x.id === pid)) : undefined);
    const go = (to: string) => (e: React.MouseEvent) => { e.preventDefault(); nav(to); };
    return <nav className="catbar" aria-label="الأقسام">
        <a href="/" className={'catbar-chip' + (!cur ? ' is-on' : '')} aria-current={!cur ? 'page' : undefined} onClick={go('/')}>كل الأقسام</a>
        {site.offers.length > 0 && Date.now() <= OFFER_UNTIL ? <a href="/offers" className={'catbar-chip ny-chip' + (loc.pathname === '/offers' ? ' is-on' : '')} aria-current={loc.pathname === '/offers' ? 'page' : undefined} onClick={go('/offers')}>العروض</a> : null}
        {site.sections.map(c => <a key={c.id} href={c.path} className={'catbar-chip' + (cur && cur.id === c.id ? ' is-on' : '')} aria-current={cur && cur.id === c.id ? 'page' : undefined} onClick={go(c.path)}>{c.label}</a>)}
    </nav>;
}





// الفلتر بيعرض اسم الماركة زي ما هو في الشيت. الحالة الوحيدة اللي بتتلم فيها الماركة
// هي DY Nutrition، لأن الشيت كاتب نفس الماركة تلات صيغ (DY Nutrition / Dorian Yates / Shadow)
const BRAND_CANON: Record<string, string> = {
    'Dorian Yates': 'DY Nutrition', 'Shadow (DY Nutrition)': 'DY Nutrition',
};
const canonBrand = (b: string) => BRAND_CANON[b] || b;
const sortOut = <T extends { id: string }>(arr: T[], out: Set<string>) => [...arr].sort((a, b) => (out.has(a.id) ? 1 : 0) - (out.has(b.id) ? 1 : 0));
const compact = (s: string) => s.replace(/[\s\-_.,()\/+]+/g, '');
function osa(a: string, b: string, max: number): number {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d: number[][] = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
}
const GENERIC_Q = ['مكمل', 'مكملات', 'سبلمنت', 'سبلمنتس', 'supplement', 'supplements', 'protein supplement'];
function fuzzyHas(hay: string, q: string): boolean {
    // hay and q are already normalised (norm)
    const nq = q.trim();
    if (!nq) return true;
    const cq = compact(nq);
    const ch = compact(hay);
    if (ch.includes(cq)) return true;
    const words = hay.split(/[\s\-_.,()\/+]+/).filter(Boolean);
    return nq.split(/[\s\-_.,()\/+]+/).filter(Boolean).every(tok => {
        if (GENERIC_Q.includes(tok)) return true;
        if (ch.includes(tok)) return true;
        if (tok.length < 4) return false;
        const max = tok.length >= 8 ? 2 : 1;
        return words.some(w => osa(tok, w.slice(0, tok.length + 1), max) <= max || osa(tok, w, max) <= max);
    });
}

const AR_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;
const toAsciiDigits = (s: string) => s.replace(AR_DIGITS, (d) => {
    const c = d.charCodeAt(0);
    return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
});
const norm = (s: string) => toAsciiDigits(String(s).toLowerCase())
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ').trim();

// كلمات عربي دارجة -> الكلمة اللي في أسماء المنتجات (تتضاف كمرادفات، الكلمة الأصلية بتفضل)
const SYN: Record<string, string[]> = {
    'واي': ['whey'], 'بروتين': ['protein'], 'ايزوليت': ['isolate'], 'ايزو': ['isolate'],
    'كرياتين': ['creatine'], 'كريا': ['creatine'], 'تضخيم': ['mass', 'gainer'],
    'ماس': ['mass'], 'جينر': ['gainer'], 'وزن': ['mass'], 'الوزن': ['mass'],
    'حوارق': ['burner'], 'فات': ['burner'], 'امينو': ['amino'], 'اميمو': ['amino'],
    'كارب': ['carb'], 'كاربوهيدرات': ['carb'], 'سيتريلين': ['citrulline'], 'سيترولين': ['citrulline'],
    'بري': ['preworkout'], 'ووركاوت': ['preworkout'], 'وورك': ['preworkout'],
    'كازين': ['casein'], 'زينك': ['zinc'], 'اوميجا': ['omega'], 'فيتامين': ['vitamin'],
};
// عبارات من كلمتين
const PH: Record<string, string[]> = {
    'بروتين واي': ['whey'], 'واي بروتين': ['whey'], 'ماس جينر': ['mass', 'gainer'],
    'جينر ماس': ['mass', 'gainer'], 'زياده وزن': ['mass', 'gainer'], 'حرق دهون': ['burner'],
    'فات برنر': ['burner'], 'قبل التمرين': ['preworkout'], 'بري ووركاوت': ['preworkout'],
};
function qGroups(nq: string): string[][] {
    const toks = nq.split(/[\s\-_.,()\/+]+/).filter(Boolean);
    const gs: string[][] = [];
    for (let i = 0; i < toks.length; i++) {
        const bi = toks[i] + ' ' + (toks[i + 1] || '');
        if (toks[i + 1] && PH[bi]) { gs.push(PH[bi].slice()); i++; continue; }
        gs.push([toks[i], ...(SYN[toks[i]] || [])]);
    }
    return gs;
}
// كل مجموعة لازم تتحقق (AND)، وجوه المجموعة أي مرادف يكفي (OR)
function qMatch(hay: string, nq: string): boolean {
    const gs = qGroups(nq);
    if (!gs.length) return true;
    return gs.every(g => g.some(t => fuzzyHas(hay, t)));
}
const BRAND_AR: Record<string, string> = {
    'Cesar Nutrition': 'سيزار سيزر نيوترشن',
    'Optimum Nutrition (ON)': 'اوبتيموم اوبتيمم نيوتريشن اون',
    'Red Rex (Big Ramy)': 'ريد ركس بيج رامي',
    'MuscleTech': 'ماسل تك ماسلتك',
    'Dymatize': 'دايماتيز ديماتيز',
    'Bad Ass': 'باد اس',
    'Challenger Nutrition': 'تشالنجر شالنجر',
    'Muscle Add': 'ماسل اد',
    'C4 (Cellucor)': 'سي فور سيلوكور',
    'Evolve': 'ايفولف',
    'BioTechUSA': 'بيوتك',
    'Applied Nutrition': 'ابلايد',
    'Dragon Pharma': 'دراجون فارما دراجن',
    'Azgard': 'ازجارد',
    'Novogen': 'نوفوجين نوفاجين',
};
const blob = (p: Product, catLabel: Record<string, string>) => norm(p.brand + ' ' + p.name + ' ' + (catLabel[p.id] || '') + ' ' + (BRAND_AR[p.brand] || '') + ' ' + (p.flavors || []).join(' '));

function GlobalSearch({ qty, onBump }: { qty: Record<string, number>; onBump: (id: string, d: number) => void }) {
    const site = useContext(SiteCtx);
    const ALL = site.all;
    const [q, setQ] = useState('');
    const [brand, setBrand] = useState('');
    const brands = useMemo(() => [...new Set(ALL.map(p => canonBrand(p.brand)))].sort((a, b) => a.localeCompare(b, 'en')), [ALL]);
    const nq = norm(q.trim());
    const active = nq.length > 0 || brand !== '';
    const shown = useMemo(() => sortOut(ALL.filter(p => (!brand || canonBrand(p.brand) === brand) && (!nq || qMatch(blob(p, site.catLabel), nq))), site.out), [ALL, site.catLabel, site.out, nq, brand]);
    return <section className="gsearch-sec" aria-label="بحث في كل المنتجات">
        <h2 className="goal-title">دوّر على أي منتج</h2>
        <div className="shop-tools">
            <input className="shop-search" type="search" dir="auto" placeholder="اكتب اسم المنتج أو الماركة، عربي أو إنجليزي..." value={q} onChange={e => setQ(e.target.value)} aria-label="بحث في كل المنتجات" />
            <div className="shop-tools-row">
                <select value={brand} onChange={e => setBrand(e.target.value)} aria-label="فلتر الماركة" dir="auto">
                    <option value="">كل الماركات</option>
                    {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
            </div>
        </div>
        {active
            ? shown.length
                ? <><p className="gsearch-count">{shown.length} نتيجة</p><div className="shop-grid">{shown.map(p => <Tile key={p.id} p={p} qty={qty} onBump={onBump} />)}</div></>
                : <div className="shop-empty"><p>مفيش نتائج مطابقة. جرّب كلمة تانية أو اسألنا على واتساب.</p><a className="track-btn" href={wa('أهلا KORVEX، بدوّر على: ' + q)} target="_blank" rel="noopener noreferrer">اسألنا على واتساب</a></div>
            : <p className="gsearch-hint">اكتب كلمة أو اختار ماركة وهتظهرلك النتائج من كل الأقسام.</p>}
    </section>;
}



const OTHER_AREA = '__other__';

const COUPON_ON = false; // خانة كود الخصم مقفولة لحد ما السكربت الجديد يتنشر
// رفع صورة التحويل: بيتفعّل مع نسخة السكريبت اللي بتستقبل الملف
const RECEIPT_UPLOAD = true;
const ORDER_WS = 'https://script.google.com/macros/s/AKfycbywVt9WH6NpH01N_JuaBrjGoqHHX57eJ6o-izTsRpX0K_wNZJU3OX7x9Bdb9sMXP4Ez/exec';

type CartItem = { key: string; img?: string; p: Product; size: { label: string; price: number } | null; flavor: string | null; price: number; n: number };


const UNIT_AR: Record<string, string> = { kg: 'كجم', g: 'جم', ml: 'مل', lb: 'رطل', lbs: 'رطل' };
function cartParts(it: CartItem) {
    let name = (it.p.name || '').replace(/\s*-\s*خصم\s*\d+%/g, '');
    let servings = '';
    const sv = name.match(/(\d+)\s*(servings?|bottles?)/i);
    if (sv) { servings = sv[1] + ' ' + sv[2].toLowerCase(); name = name.replace(sv[0], ''); }
    let size = '';
    const szRe = /(\d+(?:\.\d+)?)\s*(kg|g|ml|lbs?)\b/i;
    const fromName = name.match(szRe);
    if (fromName) name = name.replace(fromName[0], '');
    const src = it.size ? it.size.label.match(szRe) : fromName;
    if (src) size = src[1] + ' ' + (UNIT_AR[src[2].toLowerCase()] || src[2]);
    else if (it.size) size = it.size.label;
    name = name.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/(^[\s,\-]+|[\s,\-]+$)/g, '').replace(/\s{2,}/g, ' ');
    return { type: (it.p.brand ? it.p.brand + ' ' : '') + name, servings, size };
}

const PAY_LABEL = { cash: 'كاش عند الاستلام', instapay: 'انستاباي', vodafone: 'فودافون كاش' } as const;
function Checkout({ items, total, onClear, onDone, onBump }: { items: CartItem[]; total: number; onClear: () => void; onDone: (pay: 'cash' | 'instapay' | 'vodafone', final: number) => void; onBump: (k: string, d: number) => void }) {
    const [name, setName] = useState('');
    const [governorate, setGovernorate] = useState('');
    const [city, setCity] = useState('');
    const [area, setArea] = useState('');
    const [addr, setAddr] = useState('');
    const [phone, setPhone] = useState('');
    const [phone2, setPhone2] = useState('');
    const [notes, setNotes] = useState('');
    const [pay, setPay] = useState<'cash' | 'instapay' | 'vodafone'>('cash');
    const [copied, setCopied] = useState(false);
    const [receipt, setReceipt] = useState<File | null>(null);
    const [receiptUrl, setReceiptUrl] = useState('');
    const [rcptErr, setRcptErr] = useState(false);
    const [sender, setSender] = useState('');
    const [code, setCode] = useState('');
    const [applied, setApplied] = useState<string | null>(null);
    const [codeErr, setCodeErr] = useState(false);
    const [rate, setRate] = useState(0);
    const [checking, setChecking] = useState(false);
    const shipBase = governorate ? govFee(governorate) : 0;
    const prepaid = pay !== 'cash';
    const ship = (prepaid || total >= FREE_SHIP_OVER) ? 0 : shipBase;
    const disc = applied ? Math.round(total * rate) : 0;
    // خصم الدفع المسبق 2% على (المنتجات + الشحن)
    const prepaidDisc = prepaid ? Math.round((total + ship) * 0.02 * 100) / 100 : 0;
    const final = total + ship - disc - prepaidDisc;
    const applyCode = async () => {
        const c = code.trim().toUpperCase();
        if (!c) { setApplied(null); setRate(0); setCodeErr(true); return; }
        setChecking(true);
        try {
            const r = await fetch(ORDER_WS + '?code=' + encodeURIComponent(c));
            const j = await r.json();
            if (j && j.ok && j.pct > 0 && j.pct <= 100) { setApplied(c); setRate(j.pct / 100); setCodeErr(false); }
            else { setApplied(null); setRate(0); setCodeErr(true); }
        } catch (e) { setApplied(null); setRate(0); setCodeErr(true); }
        setChecking(false);
    };
    const pickReceipt = (f: File | undefined) => {
        if (receiptUrl) { try { URL.revokeObjectURL(receiptUrl); } catch (_) { /* ignore */ } }
        if (!f) { setReceipt(null); setReceiptUrl(''); return; }
        setReceipt(f); setRcptErr(false);
        try { setReceiptUrl(URL.createObjectURL(f)); } catch (_) { setReceiptUrl(''); }
    };
    const lines = items.map((it, i) => `${i + 1}) ${it.p.brand} - ${it.p.name}${it.size ? ` (${it.size.label})` : ''}${it.flavor ? ` - ${it.flavor}` : ''}${it.key.endsWith('~o') ? ' [عرض]' : ''} × ${it.n} = ${money(it.price * it.n)}`);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (RECEIPT_UPLOAD && prepaid && !receipt) { setRcptErr(true); return; }
        const base = {
            time: new Date().toISOString(),
            products: lines.join('\n') + '\nسعر الشحن: ' + money(ship) + '\nطريقة الدفع: ' + PAY_LABEL[pay],
            qty: items.reduce((s2, it) => s2 + it.n, 0),
            total: final, coupon: applied || '', discount: disc,
            name, gov: governorate + (city ? ' - ' + city : '') + (area ? ' - ' + area : ''), addr,
            phone: phone + (phone2 ? ' / ' + phone2 : '') + (notes ? ' - ملاحظات: ' + notes : ''),
            sender: sender, prepaidDiscount: prepaidDisc, receipt: receipt ? receipt.name : ''
        };
        // بنبعت JSON عادي (نفس الشكل القديم) والصورة جواه base64 —
        // كده السكريبت القديم يفضل شغال، والجديد يرفع الصورة على درايف ويبعتها على تليجرام.
        const sendJson = (extra?: Record<string, unknown>) => {
            if (!ORDER_WS) return;
            const body = JSON.stringify(extra ? { ...base, ...extra } : base);
            try { fetch(ORDER_WS, { method: 'POST', mode: 'no-cors', body: body }).catch(() => {}); } catch (_) { /* ignore */ }
        };
        if (RECEIPT_UPLOAD && receipt) {
            try {
                const fr = new FileReader();
                fr.onload = () => {
                    const s2 = String(fr.result || '');
                    const b64 = s2.indexOf(',') >= 0 ? s2.slice(s2.indexOf(',') + 1) : '';
                    sendJson({ receiptData: b64, receiptType: receipt.type || 'image/jpeg', receiptName: receipt.name });
                };
                fr.onerror = () => sendJson();
                fr.readAsDataURL(receipt);
            } catch (_) { sendJson(); }
        } else sendJson();
        onDone(pay, final);
        window.scrollTo(0, 0);
    };
    return <form className="checkout-card" onSubmit={submit}>
        {ship === 0
            ? <div className="ship-prog is-ok" role="status"><p className="ship-prog-txt">الشحن عليك مجاني ✓{prepaid ? ' (دفع مسبق)' : ''}</p></div>
            : <div className="ship-prog" role="status"><div className="ship-prog-bar"><span style={{ width: Math.min(100, Math.round((total / FREE_SHIP_OVER) * 100)) + '%' }} /></div><p className="ship-prog-txt">فاضلك <strong><Price v={FREE_SHIP_OVER - total} /></strong> وتوصلك مجانًا — أو ادفع مسبق وتوصلك مجانًا على طول</p></div>}
        <ul className="checkout-items cart-list">{items.map(it => { const d = cartParts(it); return <li key={it.key} className="cart-row">
            {it.img ? <img className="cart-img" src={it.img} alt="" loading="lazy" /> : <span className="cart-img cart-img-ph" aria-hidden="true">K</span>}
            <div className="cart-info">
                <bdi dir="ltr" className="cart-name">{d.type}</bdi>
                {d.servings ? <bdi dir="ltr" className="cart-meta">{d.servings}</bdi> : null}
                {d.size ? <span className="cart-meta">{d.size}</span> : null}
                {it.key.endsWith('~o') ? <span className="cart-meta cart-offer-tag">عرض</span> : null}
                {it.flavor ? <bdi dir="ltr" className="cart-meta cart-flavor">{it.flavor}</bdi> : null}
                <span className="cart-unit"><Price v={it.price} /> للواحد</span>
                <div className="cart-ctl">
                    <div className="cart-step" role="group" aria-label="الكمية">
                        <button type="button" aria-label="زوّد" onClick={() => onBump(it.key, 1)}>+</button>
                        <span className="cart-n" aria-live="polite">{it.n}</span>
                        <button type="button" aria-label="قلّل" onClick={() => onBump(it.key, -1)}>−</button>
                    </div>
                    <strong className="cart-line"><Price v={it.price * it.n} /></strong>
                </div>
                <button type="button" className="cart-rm" aria-label="Delete" onClick={() => onBump(it.key, -it.n)}><span className="cart-rm-ico">{uIcons.trash}</span> Delete</button>
            </div>
        </li>; })}</ul>
        {COUPON_ON ? <div className="coupon-row">
            <input className="shop-search" dir="ltr" placeholder="كود الخصم (اختياري)" value={code} onChange={e => { setCode(e.target.value); setCodeErr(false); setApplied(null); setRate(0); }} aria-label="كود الخصم" />
            <button type="button" className="coupon-apply" onClick={applyCode} disabled={checking}>{checking ? '...' : 'طبّق'}</button>
        </div> : null}
        {codeErr ? <p className="coupon-err" role="alert">الكود مش صحيح</p> : null}
        {applied ? <p className="checkout-discount">خصم {applied}: -{Math.round(rate * 100)}% (−{money(disc)})</p> : null}
        <div className="co-sum">
            <p className="co-sum-row"><span>المنتجات</span><strong><Price v={total} /></strong></p>
            <p className="co-sum-row co-sum-ship"><span>الشحن</span><strong>{ship === 0 ? 'مجاني' : (governorate ? <Price v={ship} /> : 'بيتحدد بعد اختيار المحافظة')}</strong></p>
            {applied ? <p className="co-sum-row"><span>خصم {applied}</span><strong>−<Price v={disc} /></strong></p> : null}
            {prepaidDisc > 0 ? <p className="co-sum-row"><span>خصم دفع مسبق 2%</span><strong>−<Price v={prepaidDisc} /></strong></p> : null}
            <p className="co-sum-row co-sum-total checkout-total"><span>الإجمالي</span><strong><Price v={final} /></strong></p>
        </div>
        {ship === 0 ? <p className="free-nudge is-ok">الشحن عليك مجاني{prepaid ? ' (دفع مسبق)' : ''}</p> : <p className="free-nudge">فاضلك <strong><Price v={FREE_SHIP_OVER - total} /></strong> للشحن المجاني — أو اختار الدفع المسبق وتوصلك مجانًا</p>}
        <input required className="shop-search" placeholder="الاسم الثلاثي *" value={name} onChange={e => setName(e.target.value)} aria-label="الاسم الثلاثي" />
        <p className="deliv-note">التوصيل لكل محافظات مصر. اختار المحافظة، وبعدها المنطقة لو محتاج.</p>
        <select required value={governorate} onChange={e => { const g = e.target.value; setGovernorate(g); setArea(''); setCity(g === DAKAHLIA && ACTIVE_CITIES.length === 1 ? ACTIVE_CITIES[0].name : ''); }} aria-label="المحافظة">
            <option value="" disabled>المحافظة *</option>
            {GOVERNORATES.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        {governorate === DAKAHLIA ? <>
        <select required value={city} onChange={e => { setCity(e.target.value); setArea(''); }} aria-label="المدينة">
            <option value="" disabled>المدينة *</option>
            {ACTIVE_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
        <select required value={area} disabled={!city} onChange={e => { if (e.target.value === OTHER_AREA) { setArea(''); window.open(wa('أهلا KORVEX، منطقتي مش موجودة في القايمة. أنا في ' + (city || ACTIVE_CITIES[0].name) + ' ف منطقة: '), '_blank', 'noopener'); } else setArea(e.target.value); }} aria-label="المنطقة">
            <option value="" disabled>المنطقة *</option>
            {(ACTIVE_CITIES.find(c => c.name === city)?.areas || []).map(a => <option key={a} value={a}>{a}</option>)}
            <option value={OTHER_AREA}>منطقتي مش موجودة</option>
        </select>
        </> : null}
        <textarea required className="shop-search" rows={2} placeholder="العنوان بشكل مفصل: المدينة، الحي، الشارع، علامة مميزة *" value={addr} onChange={e => setAddr(e.target.value)} aria-label="العنوان بشكل مفصل" />
        <input required className="shop-search" type="tel" inputMode="tel" pattern="01[0-9]{9}" dir="ltr" placeholder="رقم للتواصل (01xxxxxxxxx) *" value={phone} onChange={e => setPhone(e.target.value)} aria-label="رقم للتواصل" />
        <input className="shop-search" type="tel" inputMode="tel" pattern="01[0-9]{9}" dir="ltr" placeholder="رقم إضافي (اختياري)" value={phone2} onChange={e => setPhone2(e.target.value)} aria-label="رقم إضافي" />
        <textarea className="shop-search" rows={2} placeholder="ملاحظات (اختياري)" value={notes} onChange={e => setNotes(e.target.value)} aria-label="ملاحظات" />
        <fieldset className="pay-box">
            <legend>طريقة الدفع</legend>
            {(['cash', 'instapay', 'vodafone'] as const).map(k => <label key={k} className={'pay-opt' + (pay === k ? ' is-sel' : '')}><input type="radio" name="pay" value={k} checked={pay === k} onChange={() => setPay(k)} /><span>{PAY_LABEL[k]}</span></label>)}
            {pay !== 'cash' ? <div className="pay-info">
                <p className="pay-title">استفيد بخصم 2% وارفع صورة التحويل</p>
                <div className="pay-brands" aria-hidden="true">
                    <span className="pay-brand pay-brand-vf"><i />فودافون كاش</span>
                    <span className="pay-brand pay-brand-ip"><i />انستاباي</span>
                </div>
                <p>حوّل المبلغ <strong>{money(final)}</strong> على {PAY_LABEL[pay]}:</p>
                <div className="pay-num-row"><bdi className="pay-num" dir="ltr">{PAY_NUMBER}</bdi><button type="button" className="pay-copy" onClick={() => { try { navigator.clipboard.writeText(PAY_NUMBER); } catch (_) {} setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? 'اتنسخ ✓' : 'انسخ الرقم'}</button></div>
                <label className="pay-sender"><span>رقم أو حساب المرسل</span><input className="shop-search" dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" value={sender} onChange={e => setSender(e.target.value)} aria-label="رقم أو حساب المرسل" /></label>
                <div className="rcpt">
                    <input id="rcpt-file" className="rcpt-in" type="file" accept="image/*" aria-label="صورة التحويل" onChange={e => { pickReceipt(e.target.files ? e.target.files[0] : undefined); e.target.value = ''; }} />
                    {!receipt
                        ? <label className="rcpt-btn" htmlFor="rcpt-file"><span className="rcpt-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h2.2l1.3-2h9l1.3 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z"/><circle cx="12" cy="13.6" r="3.3"/></svg></span> ارفع صورة التحويل<span className="rcpt-sub">اضغط هنا واختار صورة الإيصال من معرض الصور</span></label>
                        : <div className="rcpt-done">
                            {receiptUrl ? <img className="rcpt-thumb" src={receiptUrl} alt="صورة التحويل" /> : <span className="rcpt-thumb rcpt-thumb-no" aria-hidden="true">🧾</span>}
                            <span className="rcpt-meta"><strong>تم اختيار الصورة ✓</strong><span className="rcpt-name" dir="ltr">{receipt.name}</span></span>
                            <label className="rcpt-change" htmlFor="rcpt-file">غيّر الصورة</label>
                        </div>}
                    {rcptErr ? <p className="rcpt-err" role="alert">لازم ترفع صورة التحويل عشان نأكد الطلب</p> : null}
                </div>
                <p className="pay-note">صورة التحويل هي اللي بتكمّل طلبك — ارفعها هنا مع الطلب.</p>
            </div> : null}
        </fieldset>
        <div className="basket-actions">
            <button type="submit" className="basket-send">أكّد الطلب</button>
            <button type="button" className="basket-clear" onClick={onClear}>مسح الطلب</button>
        </div>
        <p className="checkout-note">{SHIP_LINE} من غير إنشاء حساب، وبنكلمك على واتساب لتأكيد الطلب.</p>
    </form>;
}

// بند ١١: السلة الفاضية — صف «الأكثر مبيعاً» تحت الرسالة
function EmptyBest() {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    const list = (site.best && site.best.length ? site.best : site.all).filter(p => !site.out.has(p.id) && p.price > 0).slice(0, 6);
    if (!list.length) return null;
    return <div className="co-best">
        <h3 className="co-best-title">الأكثر مبيعاً عندنا</h3>
        <div className="co-best-row">{list.map(p => <a key={p.id} className="co-best-card" href={'/p/' + p.id} onClick={e => { e.preventDefault(); nav('/p/' + p.id); }}>
            <img src={p.photo} alt={p.brand + ' ' + p.name} loading="lazy" data-alt-src={p.fbPhoto || p.photo} />
            <span className="co-best-name" dir="ltr">{p.name}</span>
            <span className="co-best-price"><Price v={p.price} /></span>
        </a>)}</div>
    </div>;
}

function CheckoutPage({ items, total, onClear, onBump }: { items: CartItem[]; total: number; onClear: () => void; onBump: (k: string, d: number) => void }) {
    const nav = useNavigate();
    const [done, setDone] = useState<null | { pay: 'cash' | 'instapay' | 'vodafone'; final: number; items: CartItem[] }>(null);
    useEffect(() => { window.scrollTo(0, 0); }, []);
    return <div className="co-page">
        <header className="co-head">
            <a className="co-back" href="/" onClick={(e) => { e.preventDefault(); nav('/'); }}>→ رجوع للتسوق</a>
            <a className="solb-logo solb-logo-sm" href="/" aria-label="KORVEX - الصفحة الرئيسية" onClick={(e) => { e.preventDefault(); nav('/'); }}><span className="solb-en" dir="ltr">KORVEX</span><span className="solb-bar" /><span className="solb-sub" dir="ltr">SPORTS NUTRITION</span></a>
        </header>
        <h1 className="co-title">إتمام الطلب</h1>
        <p className="co-lead">راجع طلبك واملأ بياناتك، وهيوصلنا على طول واحنا هنكلمك للتأكيد.</p>
        {done ? <div className="co-empty order-done" role="status">
            <p className="order-done-check" aria-hidden="true">✅</p>
            <h2 className="order-done-title">وصلنا طلبك!</h2>
            <p>هنراجع الطلب ونكلمك على واتساب على رقمك لتأكيده قبل التجهيز.</p>
            {done.pay !== 'cash' ? <div className="order-done-pay"><p className="order-done-ok">تم استلام طلبك مع صورة التحويل ✓</p><p>حوّلت {money(done.final)} على {PAY_LABEL[done.pay]} ({PAY_NUMBER})</p><p className="order-done-hint">هنراجع التحويل ونأكد الطلب على رقمك في أقرب وقت.</p></div> : null}
            <p className="order-done-num">لو محتاج تضيف أو تعدل حاجة، كلمنا على واتساب من اللينك تحت في الصفحة.</p>
            <RateOrder items={done.items} />
        </div> : items.length > 0 ? <Checkout items={items} total={total} onClear={onClear} onBump={onBump} onDone={(pay, final) => { setDone({ pay, final, items: items.slice() }); onClear(); }} /> : <div className="co-empty">
            <p>طلبك فاضي لسه.</p>
            <a className="basket-send co-empty-btn" href="/" onClick={(e) => { e.preventDefault(); nav('/'); }}>اختار منتجاتك ←</a>
            <EmptyBest />
        </div>}
    </div>;
}


function BundleCard({ b, bid, onBump }: { b: BundleDef; bid: string; onBump: (id: string, d: number) => void }) {
    const nav = useNavigate();
    const site = useContext(SiteCtx);
    const onAdd = useContext(AddCtx);
    const items = b.ids.map(id => site.byId.get(id)!).filter(Boolean);
    const total = items.reduce((s, p) => s + p.price, 0);
    // سعر الباكدج من أسعار الشيت بعد الخصم، ومقرّب لأقرب ٥٠ جنيه
    const sale = Math.round(total * (1 - b.discount / 100) / 50) * 50;
    const save = total - sale;
    return <article className="bundle-card" id={bid}>
        <div className="bundle-top">
            <div className="bundle-photos" dir="ltr">{items.map(p => <img key={p.id} src={p.photo} alt={`${p.brand} ${p.name}`} loading="eager" decoding="async" data-alt-src={p.fbPhoto || p.photo} />)}</div>
            <div><h3 className="bundle-name">{b.name}</h3><span className="bundle-chip">باكدج</span></div>
        </div>
        <ul className="bundle-items">{items.map(p => <li key={p.id}><bdi className="bundle-item-name" dir="ltr">{p.brand} — {coreName(p.name)}</bdi>{spec(p.name, true) ? <span className="bundle-item-spec">{spec(p.name, true)}</span> : null}</li>)}</ul>
        <p className="bundle-suit">{b.suit}</p>
        <div className="bundle-buy">
            <p className="bundle-total"><strong><Price v={sale} /></strong></p>
            
            <button type="button" className="bundle-order" onClick={() => onAdd('bundle:' + b.name)}>Order Now</button>
        </div>
    </article>;
}



function Calc() {
    const [w, setW] = useState('');
    const [g, setG] = useState('muscle');
    const kg = parseFloat(w);
    const [lo, hi] = g === 'muscle' ? [1.6, 2.2] : [1.2, 1.6];
    const ok = kg >= 30 && kg <= 250;
    return <section className="calc-sec" aria-label="حاسبة البروتين">
        <h2 className="goal-title">حاسبة البروتين</h2>
        <div className="calc-card">
            <div className="calc-row">
                <input className="shop-search" type="number" inputMode="decimal" min="30" max="250" placeholder="وزنك بالكيلو" value={w} onChange={e => setW(e.target.value)} aria-label="الوزن بالكيلو" />
                <select className="calc-sel" value={g} onChange={e => setG(e.target.value)} aria-label="الهدف">
                    <option value="muscle">بناء عضل</option>
                    <option value="general">لياقة عامة</option>
                </select>
            </div>
            {ok
                ? <p className="calc-out">احتياجك التقريبي: <strong>{Math.round(kg * lo)} إلى {Math.round(kg * hi)} جرام بروتين في اليوم</strong></p>
                : <p className="calc-hint">اكتب وزنك (من 30 إلى 250 كجم) وهتطلعلك النطاق.</p>}
            <p className="calc-note">نطاق تقريبي من الأكل والمكملات مع بعض ({g === 'muscle' ? '1.6 إلى 2.2' : '1.2 إلى 1.6'} جرام لكل كجم). معلومة عامة ومش نصيحة طبية، واسأل دكتور لو عندك حالة صحية.</p>
        </div>
    </section>;
}




const MENU_EN: Record<string, string> = { protein: 'Protein', massgainer: 'Mass Gainer', creatine: 'Creatine', preworkout: 'Pre-Workout', citrulline: 'Citrulline', carb: 'Carbs' };

const bnavIcons = {
    grid: I(<><rect x="8" y="8" width="14" height="14" rx="3" /><rect x="26" y="8" width="14" height="14" rx="3" /><rect x="8" y="26" width="14" height="14" rx="3" /><rect x="26" y="26" width="14" height="14" rx="3" /></>),
    search: I(<><circle cx="21" cy="21" r="12" /><path d="M30 30l10 10" /></>),
    cart: I(<><path d="M8 12h5l4 22h18l5-16H14" /><circle cx="19" cy="40" r="2.6" /><circle cx="31" cy="40" r="2.6" /></>),
};
const waIco = <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.3l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zM9 7.7c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 2.2.9 2.6.7 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1-.5-2.9-2.1-3.3-2.9-.1-.2 0-.4.1-.5l.6-.7c.1-.2.1-.3.2-.5s0-.4-.1-.5l-.8-1.8c-.2-.4-.3-.5-.5-.5z"/></svg>;

const uIcons = {
    chev: I(<path d="M30 10L18 24l12 14" />),
    x: I(<><path d="M16 16l16 16" /><path d="M32 16L16 32" /></>),
    mail: I(<><rect x="8" y="14" width="32" height="22" rx="3" /><path d="M9 17l15 11 15-11" /></>),
    trash: I(<><path d="M10 14h28" /><path d="M20 14v-4h8v4" /><path d="M15 14l2 26h14l2-26" /></>),
    star: I(<path d="M24 6l6 12 13 2-9.5 9 2.5 13-12-6.5-12 6.5 2.5-13L5 20l13-2z" />),
    box: I(<><path d="M12 18h24l-2 22H14z" /><path d="M18 18a6 6 0 0 1 12 0" /><path d="M20 26h8" /></>),
};

function BottomNav({ count, onSections, onSearch, onCart }: { count: number; onSections: () => void; onSearch: () => void; onCart: () => void }) {
    return <nav className="bnav" aria-label="شريط التنقل السفلي">
        <button type="button" className="bnav-item" onClick={onSections}>{bnavIcons.grid}<span>الأقسام</span></button>
        <button type="button" className="bnav-item" onClick={onSearch}>{bnavIcons.search}<span>بحث</span></button>
        <button type="button" className="bnav-item" onClick={onCart}><span className="bnav-ico-wrap">{bnavIcons.cart}{count > 0 ? <b className="bnav-badge">{count}</b> : null}</span><span>السلة</span></button>
        <a className="bnav-item" href={wa('أهلا KORVEX، عندي استفسار')} target="_blank" rel="noopener noreferrer"><span className="bnav-wa-ico">{waIco}</span><span>واتساب</span></a>
    </nav>;
}

// هيدر الديسكتوب: خانة بحث حقيقية على المنتجات + أيقونة سلة بعدد المنتجات (بتختفي لو صفر)
function HeaderActions({ count, onCart }: { count: number; onCart: () => void }) {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement | null>(null);
    const nq = norm(q.trim());
    const hits = useMemo(() => nq ? site.all.filter(p => qMatch(blob(p, site.catLabel), nq)).slice(0, 8) : [], [nq, site]);
    useEffect(() => {
        const onDoc = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
        document.addEventListener('mousedown', onDoc);
        return () => document.removeEventListener('mousedown', onDoc);
    }, []);
    const go = (id: string) => { setOpen(false); setQ(''); nav('/p/' + id); };
    return <div className="kvx-actions">
        <div className="kvx-search" ref={box}>
            <span className="kvx-search-ico">{bnavIcons.search}</span>
            <input type="search" dir="auto" value={q} placeholder="دوّر على منتج أو ماركة…" aria-label="بحث في المنتجات"
                onFocus={() => setOpen(true)}
                onChange={e => { setQ(e.target.value); setOpen(true); }}
                onKeyDown={e => {
                    if (e.key === 'Escape') { setOpen(false); (e.target as HTMLInputElement).blur(); }
                    if (e.key === 'Enter' && hits[0]) go(hits[0].id);
                }} />
            {open && nq ? <div className="kvx-res" role="listbox" aria-label="نتائج البحث">
                {hits.length ? hits.map(p => <button type="button" role="option" key={p.id} className="kvx-res-row" onClick={() => go(p.id)}>
                    {p.photo ? <img src={p.photo} alt="" loading="lazy" decoding="async" data-alt-src={p.fbPhoto || p.photo} /> : <span className="kvx-res-ph" aria-hidden="true">K</span>}
                    <bdi dir="ltr" className="kvx-res-name">{p.brand} {p.name}</bdi>
                    <Price v={p.price} />
                </button>) : <p className="kvx-res-empty">مفيش نتائج مطابقة. جرّب كلمة تانية.</p>}
            </div> : null}
        </div>
        <button type="button" className="kvx-cart" onClick={onCart} aria-label={count > 0 ? `السلة فيها ${count} منتج` : 'السلة'}>
            <span className="kvx-cart-ico">{bnavIcons.cart}{count > 0 ? <b className="kvx-cart-badge">{count}</b> : null}</span>
        </button>
    </div>;
}

// الأقسام اللي بتظهر في القايمة الجانبية: الترتيب والإيموشن والكلمة. القسم الفاضي مش بيظهر.
const DRAWER_ROWS: { id: string; icon: string; label: string }[] = [
    { id: 'protein', icon: '🥤', label: 'Protein' },
    { id: 'isolate', icon: '💧', label: 'Isolate' },
    { id: 'creatine', icon: '⚡', label: 'Creatine' },
    { id: 'massgainer', icon: '💪', label: 'Mass Gainer' },
    { id: 'preworkout', icon: '🔥', label: 'Pre-Workout' },
    { id: 'carb', icon: '🍚', label: 'Carbs' },
    { id: 'citrulline', icon: '🍉', label: 'Citrulline' },
    { id: 'burner', icon: '🔥', label: 'Burners' },
];

function ProdMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    const loc = useLocation();
    // بند ٢٤: لينك للأكثر مبيعاً والباكدجات من القائمة
    const jump = (id: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        onClose();
        const doIt = () => { const el = document.getElementById(id); if (!el) return false; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; };
        if ((loc.pathname || '').replace(/\/+$/, '') !== '') {
            nav('/');
            // من صفحة تانية: نستنى القسم يترسم في الرئيسية وبعدها ننزل عليه
            let tries = 0;
            const tick = window.setInterval(() => { tries++; if (doIt() || tries > 50) window.clearInterval(tick); }, 60);
        } else { setTimeout(doIt, 90); }
    };
    useEffect(() => {
        if (!open) return;
        const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', k);
        return () => window.removeEventListener('keydown', k);
    }, [open, onClose]);
    if (!open) return null;
    const rows = DRAWER_ROWS.map(r => ({ r, sec: site.sections.find(c => c.id === r.id) })).filter(x => x.sec && (site.products[x.r.id] || []).length > 0);
    const go = (path: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        onClose();
        nav(path);
        setTimeout(() => document.getElementById('cat-view')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    };
    return <div className="drw-wrap" role="dialog" aria-modal="true" aria-label="قائمة الأقسام">
        <div className="drw-overlay" onClick={onClose} />
        <nav className="drw" dir="rtl">
            <div className="drw-head">
                <span className="drw-brand" dir="ltr">KORVEX</span>
                <button type="button" className="drw-x" onClick={onClose} aria-label="قفل القائمة">{uIcons.x}</button>
            </div>
            <div className="drw-list">
                {site.offers.length > 0 && Date.now() <= OFFER_UNTIL ? <a href="/offers" className="drw-row ny-drw" onClick={go('/offers')}>
                    <span className="drw-ico" aria-hidden="true">★</span>
                    <span className="drw-label">العروض</span>
                    <span className="drw-chev" aria-hidden="true">{uIcons.chev}</span>
                </a> : null}
                {rows.map(({ r, sec }) => <a key={r.id} href={sec!.path} className="drw-row" onClick={go(sec!.path)}>
                    <span className="drw-ico" aria-hidden="true">{icons[r.id] || null}</span>
                    <span className="drw-label" dir="ltr">{r.label}</span>
                    <span className="drw-chev" aria-hidden="true">{uIcons.chev}</span>
                </a>)}
                <div className="drw-sep" aria-hidden="true" />
                <a className="drw-row" href="#best" onClick={jump('best')}>
                    <span className="drw-ico" aria-hidden="true">{uIcons.star}</span>
                    <span className="drw-label">الأكثر مبيعاً</span>
                    <span className="drw-chev" aria-hidden="true">{uIcons.chev}</span>
                </a>
                <a className="drw-row" href="#bundles" onClick={jump('bundles')}>
                    <span className="drw-ico" aria-hidden="true">{uIcons.box}</span>
                    <span className="drw-label">الباكدجات</span>
                    <span className="drw-chev" aria-hidden="true">{uIcons.chev}</span>
                </a>
                <div className="drw-sep" aria-hidden="true" />
                <a className="drw-row drw-sub" href={wa('أهلا KORVEX، عندي بلاغ/شكوى:')} target="_blank" rel="noopener noreferrer">
                    <span className="drw-ico" aria-hidden="true">{uIcons.mail}</span><span className="drw-label">شكاوى وبلاغات</span><span className="drw-chev" aria-hidden="true">{uIcons.chev}</span>
                </a>
            </div>
        </nav>
    </div>;
}

const PDESC: Record<string, string> = {
    protein: 'بروتين واي سريع الهضم من اللبن. بيساعدك توصل لاحتياجك اليومي من البروتين ويدعم بناء العضل والاستشفاء، ومناسب بعد التمرين أو كوجبة خفيفة بين الوجبات.',
    isolate: 'بروتين أيزوليت نقي، نسبة البروتين في السكوب أعلى والكارب والدهون أقل من الواي العادي. مناسب للتنشيف أو لو الواي العادي بيتقل على معدتك.',
    massgainer: 'سعرات عالية من بروتين وكارب في شيك واحد لزيادة الوزن. مناسب لو صعب عليك توصل لسعراتك اليومية من الأكل، ومع تمرين مقاومة بيساعد على زيادة الكتلة.',
    creatine: 'كرياتين مونوهيدرات بيزود القوة والأداء في التمارين عالية الشدة. بيتاخد بجرعة ثابتة كل يوم مش لازم وقت معين، واشرب مياه كفاية.',
    preworkout: 'مكمل قبل التمرين للطاقة والتركيز، غالباً فيه كافيين. بيتاخد قبل التمرين بـ 20 لـ 30 دقيقة، وبلاش قبل النوم بـ 6 ساعات.',
    citrulline: 'حمض أميني بيتاخد قبل التمرين، بيدعم تدفق الدم ويقلل التعب في التمارين المتكررة، ومن غير كافيين.',
    carb: 'كربوهيدرات بتديك طاقة سريعة قبل أو بعد التمرين، وبتعوّض الجليكوجين بعد التمرين الشديد، وبتسهّل عليك توصل لسعراتك لو بتزود وزن.',
};

function ProductPage({ qty, onBump }: { qty: Record<string, number>; onBump: (id: string, d: number) => void }) {
    const { id } = useParams();
    const site = useContext(SiteCtx);
    const onAdd = useContext(AddCtx);
    const nav = useNavigate();
    const loc = useLocation();
    const [si, setSi] = useState(0);
    const [fi, setFi] = useState(0);
    const [face, setFace] = useState(0);
    // سحب الجاليري بالإصبع أو بالماوس: حالة الأنيميشن والاتجاه
    const [slide, setSlide] = useState({ n: 0, d: 1 });
    const dragRef = useRef<{ x: number; y: number; id: number } | null>(null);
    const movedRef = useRef(false);
    useEffect(() => {
        setSi(0); setFi(0); setFace(0);
        const el = document.getElementById('pd-scroll'); if (el) el.scrollTop = 0;
        const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, [id]);
    const p = id ? site.byId.get(id) : undefined;
    if (!p) return <div className="pd-wrap" id="pd-scroll"><div className="pd-bar"><Link className="pd-back" to="/"><span className="pd-back-ico">{uIcons.chev}</span> رجوع للمتجر</Link></div><div className="pd-body pd-nf">
        <span className="pd-nf-ico">{uIcons.x}</span>
        <h1 className="pd-name">المنتج مش موجود</h1>
        <p className="pd-desc">يمكن اتمسح أو الرابط قديم. ارجع للمتجر واختار من الأقسام.</p>
        <Link className="pd-nf-btn" to="/">رجوع للمتجر</Link>
    </div></div>;
    const sec = site.sections.find(c => (site.products[c.id] || []).some(x => x.id === p.id));
    const out = site.out.has(p.id);
    const size = p.sizes && p.sizes.length ? p.sizes[Math.min(si, p.sizes.length - 1)] : null;
    const flavor = p.flavors && p.flavors.length ? p.flavors[Math.min(fi, p.flavors.length - 1)] : null;
    // سعر العرض بيتفعّل بس لو الدخول كان من مسار العروض (شريط العروض في الرئيسية أو صفحة /offers)
    // الدخول من صفحة القسم أو من البحث بيفضل بالسعر الأساسي
    const fromOffer = new URLSearchParams(loc.search).get('o') === '1';
    const offerOn = fromOffer && !!p.offer && Date.now() <= OFFER_UNTIL;
    const price = offerOn && p.offer ? p.offer.price : (size ? size.price : p.price);
    const old = offerOn && p.offer ? p.offer.old : (size ? (size.was ?? null) : (p.was ?? null));
    const key = p.id + '~' + (size ? si : 0) + '~' + (flavor ? fi : 0) + (offerOn ? '~o' : '');
    const q = qty[key] || 0;
    const pct = old && old > price ? Math.round((1 - price / old) * 100) : 0;
    const front = (flavor && p.flavorPhotos && p.flavorPhotos[flavor]) || p.photo;
    const back = p.back || '';
    // بند ٣: الصورة الأصلية للمنتج الأول، وبعدها صور الكارت والصور الإضافية — بدل البانر الأحمر المكرر
    const rawPhoto = p.fbPhoto || p.photo;
    // صور الأحجام الأول في الجاليري (كارت لكل حجم)، وبعدها الصورة الأصلية وصورة النكهة وصورة الضهر
    const sizeGals = (p.sizes || []).map(s => s.photo).filter(Boolean) as string[];
    const gal = [...sizeGals, rawPhoto, front, ...(p.photos && p.photos.length ? p.photos : (back ? [back] : []))]
        .filter((u, i, a) => !!u && a.indexOf(u) === i);
    const faceNow = gal.length ? Math.min(face, gal.length - 1) : 0;
    const goFace = (dir: number) => {
        if (gal.length < 2) return;
        setFace(f => { const c = Math.min(f, gal.length - 1); return ((c + dir) % gal.length + gal.length) % gal.length; });
        setSlide(s2 => ({ n: s2.n + 1, d: dir }));
    };
    const goSizeFace = (i: number) => {
        setSi(i);
        const ph = (p.sizes && p.sizes[i] && p.sizes[i].photo) || '';
        if (ph) { const k = gal.indexOf(ph); if (k >= 0) setFace(k); }
    };
    const img = gal[faceNow] || front;
    const line = p.sizes && p.sizes.length > 1 && size ? size.label.replace(/\s*[-\u2013]\s*/g, ' \u00b7 ') : specLine(p);
    return <div className="pd-wrap" id="pd-scroll">
        <div className="pd-bar">
            <Link className="pd-back" to={sec ? sec.path : '/'}>→ رجوع</Link>
            <span className="pd-crumb">{sec ? sec.label : 'المتجر'}</span>
        </div>
        <div className="pd-body">
            <div className="pd-media">
            <div className={'pd-photo' + (gal.length > 1 ? ' has-back' : '') + ' pd-swipe'}
                tabIndex={gal.length > 1 ? 0 : undefined}
                role={gal.length > 1 ? 'group' : undefined}
                aria-label={gal.length > 1 ? 'صور المنتج، اسحب يمين أو شمال' : undefined}
                onPointerDown={gal.length > 1 ? (e) => { dragRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; movedRef.current = false; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ } } : undefined}
                onPointerMove={gal.length > 1 ? (e) => { const d = dragRef.current; if (!d) return; if (Math.abs(e.clientX - d.x) > 8) movedRef.current = true; } : undefined}
                onPointerUp={gal.length > 1 ? (e) => { const d = dragRef.current; dragRef.current = null; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { movedRef.current = true; goFace(dx < 0 ? 1 : -1); } } : undefined}
                onPointerCancel={gal.length > 1 ? () => { dragRef.current = null; } : undefined}
                onClick={gal.length > 1 ? () => { if (movedRef.current) { movedRef.current = false; return; } goFace(1); } : undefined}
                onKeyDown={gal.length > 1 ? (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); goFace(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); goFace(1); } } : undefined}
            >
                <img key={img + '~' + slide.n} className={slide.n ? (slide.d > 0 ? 'pd-anim-next' : 'pd-anim-prev') : undefined} src={img} alt={p.brand + ' ' + p.name} draggable={false} data-alt-src={p.fbPhoto || p.photo} />
            </div>
            {gal.length > 1 ? <div className="pd-dots" aria-hidden="true">{gal.map((_, i) => <span key={i} className={'pd-dot' + (i === faceNow ? ' is-on' : '')} />)}</div> : null}
            {gal.length > 1 ? <div className="pd-thumbs">
                {gal.map((u, i) => <button key={u + i} type="button" className={'pd-thumb' + (faceNow === i ? ' is-sel' : '')} onClick={() => { setFace(i); setSlide(s2 => ({ n: s2.n + 1, d: 1 })); }} aria-label={'صورة ' + (i + 1)}><img src={u} alt="" loading="lazy" data-alt-src={p.fbPhoto || p.photo} /></button>)}
            </div> : null}
            </div>
            <p className="pd-brand" dir="ltr">{p.brand}</p>
            <h1 className="pd-name" dir="ltr">{(sizeFace(p.id, Math.min(si, (p.sizes || []).length - 1), !!(p.sizes && p.sizes.length > 1)) || { name: p.name }).name}</h1>
            {site.ratings[p.id] ? <Stars r={site.ratings[p.id]} big /> : null}
            <div className="pd-price">{price > 0 ? <>{offerOn && p.offer ? <><strong><Price v={p.offer.price} /></strong><s className="shop-was"><Price v={p.offer.old} /></s><span className="shop-off">وفّر {pct}%</span></> : p.disc && p.disc > 0 && p.disc < 95 ? <><strong><Price v={price} /></strong><s className="shop-was"><Price v={Math.round(price / (1 - p.disc / 100))} /></s><span className="shop-off">خصم {Math.round(p.disc)}%</span></> : <strong><Price v={price} /></strong>}</> : <strong className="shop-soon">السعر قريب</strong>}<span className={'pd-avail' + (out ? ' is-out' : '')}>{out ? 'غير متوفر' : 'متوفر'}</span></div>
            {(() => { const pd = PDP_CONTENT[p.id]; const dt = pd ? ((pd.desc && pd.desc !== 'غير متوفر' ? pd.desc : '') || p.desc || '') : (p.desc || PDESC[sec ? sec.id : ''] || PDESC.protein); return dt ? <p className="pd-desc">{dt}</p> : null; })()}
            <p className="pd-ar">{AR_CAT[sec ? sec.id : ''] || (sec ? sec.label : 'مكمل')} من <bdi dir="ltr">{p.brand}</bdi>{line ? ' — ' + line : ''}. متاح في KORVEX مع توصيل لكل محافظات مصر{price > 0 ? '، بسعر ' + money(price) : ''}.</p>
            <dl className="pd-facts">
                {line ? <><dt>الحجم</dt><dd dir="auto">{line}</dd></> : null}
                {p.flavors && p.flavors.length ? <><dt>النكهات</dt><dd>{p.flavors.length === 1 ? 'نكهة واحدة' : p.flavors.length + ' نكهات'}</dd></> : null}
                <dt>القسم</dt><dd>{sec ? sec.label : '—'}</dd>
            </dl>
            <a className="pd-ask" href={wa('أهلا KORVEX، عايز أسأل عن ' + p.brand + ' ' + p.name + (size ? ' — ' + size.label : ''))} target="_blank" rel="noopener noreferrer">
                <span className="pd-ask-ico" aria-hidden="true">{waIco}</span> اسأل عن المنتج على واتساب
            </a>
            {site.ratings[p.id] && site.ratings[p.id].items.some(x => x.text) ? <div className="pd-revs">
                <h2 className="pd-revs-title">آراء اللي اشتروا</h2>
                {site.ratings[p.id].items.filter(x => x.text).slice(0, 5).map((x, i) => <div className="pd-rev" key={i}>
                    <span className="pd-rev-stars" dir="ltr" aria-hidden="true">{[0, 1, 2, 3, 4].map(k => <span key={k} className={'star' + (k < x.stars ? ' is-on' : '')}>★</span>)}</span>
                    <p className="pd-rev-text">{x.text}</p>
                    <p className="pd-rev-who">{x.name || 'عميل KORVEX'}</p>
                </div>)}
            </div> : null}
            {(() => {
                // بند ٣٠: الجرعة + طريقة الاستخدام. البلوك اللي معلومته مش عندنا مبيظهرش خالص، مفيش تخمين.
                const x = PDP_CONTENT[p.id] || {};
                const na = 'غير متوفر';
                const has = (v?: string) => !!v && v !== na;
                const usage = x.usage && x.usage.length && !(x.usage.length === 1 && x.usage[0] === na) ? x.usage : null;
                const dose = has(x.dose);
                const use = !!usage || has(x.freq);
                if (!dose && !use) return null;
                return <>
                    {dose ? <div className="pd-block pd-dose"><h2 className="pd-h2">الجرعة</h2><p className="pd-dose-v">{x.dose}</p></div> : null}
                    {use ? <div className="pd-block pd-use"><h2 className="pd-h2">طريقة الاستخدام</h2>{has(x.freq) ? <p className="pd-freq">التكرار: {x.freq}</p> : null}{usage ? <ul className="pd-use-list">{usage.map(u => <li key={u}>{u}</li>)}</ul> : null}</div> : null}
                </>;
            })()}
            {p.sizes && p.sizes.length > 1 ? <div className="pd-block"><h2 className="pd-h2">الحجم</h2><div className="shop-opts">{p.sizes.map((sz, i) => <button key={sz.label} type="button" className={'shop-chip' + (i === si ? ' is-sel' : '')} onClick={() => goSizeFace(i)}>{sz.label} · <Price v={sz.price} /></button>)}</div></div> : null}
            {p.flavors && p.flavors.length ? <div className="pd-block"><h2 className="pd-h2">الطعم</h2><FlavorPick flavors={p.flavors} value={fi} onChange={setFi} /></div> : null}
            <div className="pd-buy">
                {out || price <= 0 ? <span className="shop-order is-disabled">{out ? 'غير متوفر حالياً' : 'السعر قريب'}</span> : <>
                    <div className="shop-qty" role="group" aria-label="الكمية">
                        <button type="button" onClick={() => onBump(key, 1)} aria-label="زود الكمية">+</button>
                        <span aria-live="polite">{q}</span>
                        <button type="button" onClick={() => onBump(key, -1)} disabled={q === 0} aria-label="قلل الكمية">−</button>
                    </div>
                    <button type="button" className="shop-order" dir="ltr" onClick={() => { if (q === 0) onBump(key, 1); nav('/checkout'); }}>Order Now</button>
                </>}
            </div>
        </div>
    </div>;
}


const SLIDE_IDS = ['protein-0', 'creatine-32', 'preworkout-1'];
const RAIL_IDS = ['protein', 'isolate', 'creatine', 'massgainer', 'preworkout', 'citrulline', 'carb', 'burner'];
// منتجات بتتشال من جريد القسم بس (صفحة المنتج بتفضل زي ما هي)
const GRID_HIDE = new Set<string>([]);

const HEROES: string[] = [hero1, hero2, hero3];

function HeroSlider() {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [idx, setIdx] = useState(0);
    const go = (i: number) => { const el = ref.current; if (!el) return; const kid = el.children[i] as HTMLElement | undefined; if (!kid) return; setIdx(i); el.scrollTo({ left: Math.max(0, kid.offsetLeft - 20), behavior: 'smooth' }); };
    const onScroll = () => { const el = ref.current; if (!el) return; const mid = el.scrollLeft + el.clientWidth / 2; let best = 0; let bd = Infinity; Array.from(el.children).forEach((c, i) => { const k = c as HTMLElement; const d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } }); setIdx(prev => (prev === best ? prev : best)); };
    return <section className="hx-sec" aria-label="KORVEX">
        <div className="hx-slider" ref={ref} dir="ltr" onScroll={onScroll}>
            {HEROES.map((src, i) => <div className="hx-slide" key={i} dir="rtl"><span className="hx-banner"><img src={src} alt="KORVEX" decoding="async" loading={i === 0 ? 'eager' : 'lazy'} /></span></div>)}
        </div>
        {HEROES.length > 1 ? <div className="hx-dots">{HEROES.map((_, i) => <button key={i} type="button" aria-label={'سلايد ' + (i + 1)} className={'hx-dot' + (i === idx ? ' is-on' : '')} onClick={() => go(i)} />)}</div> : null}
    </section>;
}

function CategoryHead({ cat }: { cat: SectionDef }) {
    const site = useContext(SiteCtx);
    const n = (site.products[cat.id] || []).filter(p => !GRID_HIDE.has(p.id)).length;
    return <>
    <div className="pd-bar cat-bar">
        <Link className="pd-back" to="/">→ رجوع</Link>
        <nav className="cat-crumb" aria-label="مكانك في الموقع"><Link to="/">الرئيسية</Link><span aria-hidden="true">/</span><span>{cat.label}</span></nav>
    </div>
    <section className="cat-head cat-head-sec" aria-label={cat.label}>
        <div className="cat-top">
            <h1 className="cat-h1">{cat.label} <span className="shop-en" dir="ltr">{cat.title}</span></h1>
            <p className="cat-count">{n} منتج متاح في {cat.label}</p>
        </div>
        <p className="cat-lead">{cat.lead}</p>
        <ul className="cat-bens">{cat.benefits.map(b => <li key={b}>{b}</li>)}</ul>
        {cat.note ? <p className="cat-note">{cat.note}</p> : null}
    </section>
    </>;
}

function Rails({ qty, onBump, only }: { qty: Record<string, number>; onBump: (id: string, d: number) => void; only?: SectionDef | null }) {
    const site = useContext(SiteCtx);
    const onAdd = useContext(AddCtx);
    if (only) {
        const list = (site.products[only.id] || []).filter(p => !GRID_HIDE.has(p.id));
        const ordered = list.map((p, i) => ({ p, i, r: rankOf(p) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.p);
        return <section className="rail-sec rail-one" id="cat-view" aria-label={only.label}>
            <div className="shop-grid">{ordered.map(p => <Tile key={p.id} p={p} qty={qty} onBump={onBump} />)}</div>
        </section>;
    }
    return <>{RAIL_IDS.map(id => {
        const sec = site.sections.find(s => s.id === id);
        const list = (site.products[id] || []).filter(p => !site.out.has(p.id) && !GRID_HIDE.has(p.id)).slice(0, 5);
        if (!sec || !list.length) return null;
        return <section className="rail-sec" key={id} aria-label={sec.label}>
            <div className="rail-head">
                <h2 className="rail-title">{sec.label}</h2>
                <NavLink to={sec.path} className="rail-more">شوف الكل</NavLink>
            </div>
            <div className="rail">{list.map(p => <div className="rail-item" key={p.id}><MiniTile p={p} onAdd={onAdd} /></div>)}</div>
        </section>;
    })}</>;
}


// ───────────── قسم العروض / رأس السنة ─────────────
// التلج والزينة بيتعرضوا جوه القسم ده بس — مش في باقي الموقع (التلج في كل صفحة بيهنّج التليفونات القديمة)
const NY_LIGHTS = (() => {
    const out: { x: number; y: number; c: string }[] = [];
    for (let i = 0; i < 14; i++) {
        const t = i / 13;
        const x = 8 + t * 84;
        const y = 6 + Math.sin(t * Math.PI) * 7;
        out.push({ x, y, c: ['#e9c46a', '#d94b3f', '#e9c46a', '#f4f1de'][i % 4] });
    }
    return out;
})();

// ── تلج القسم: طبقتين (بعيد صغير + قريب كبير) + كور تلج وكرات ذهبية ──
// مولّد ثابت (مش Math.random) عشان السيرفر والكلاينت يطلعوا نفس الحبات بالظبط
const NY_FLAKES = (() => {
    let seed = 20270103;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    type F = { l: number; sz: number; d: number; dl: number; op: number; dx: number; cls: string };
    const out: F[] = [];
    // طبقة بعيدة: حبات صغيرة كتير، بطيئة، باهتة، منتشرة على العرض كله
    for (let i = 0; i < 60; i++) {
        const sz = 1.6 + rnd() * 2.4;
        out.push({ l: rnd() * 100, sz, d: 13 + rnd() * 9, dl: -rnd() * 22, op: 0.4 + rnd() * 0.32, dx: -30 + rnd() * 60, cls: 'f1' });
    }
    // طبقة قريبة: حبات أوضح، أسرع شوية، انحراف أكبر مع الرياح
    for (let i = 0; i < 40; i++) {
        const sz = 3.2 + rnd() * 3;
        out.push({ l: rnd() * 100, sz, d: 7.5 + rnd() * 5, dl: -rnd() * 12, op: 0.6 + rnd() * 0.35, dx: -46 + rnd() * 92, cls: 'f2' });
    }
    // كور تلج كبيرة (قريبة قوي من الكاميرا)
    for (let i = 0; i < 12; i++) {
        const sz = 9 + rnd() * 10;
        out.push({ l: rnd() * 100, sz, d: 6 + rnd() * 4, dl: -rnd() * 10, op: 0.9, dx: -60 + rnd() * 120, cls: 'ball' });
    }
    // كرات زينة ذهبية — لمسة فخامة
    for (let i = 0; i < 3; i++) {
        const sz = 8 + rnd() * 5;
        out.push({ l: 6 + rnd() * 88, sz, d: 9 + rnd() * 4, dl: -rnd() * 11, op: 0.92, dx: -50 + rnd() * 100, cls: 'bauble' });
    }
    return out;
})();

// تلج زيادة جوه الهيرو بس — عشان الجزء العلوي يبقى كثيف والكروت تحت خفيفة
const NY_HERO_FLAKES = (() => {
    let seed = 20271231;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    type F = { l: number; sz: number; d: number; dl: number; op: number; dx: number; cls: string };
    const out: F[] = [];
    for (let i = 0; i < 26; i++) {
        const sz = 2.2 + rnd() * 3.4;
        out.push({ l: rnd() * 100, sz, d: 6 + rnd() * 6, dl: -rnd() * 12, op: 0.55 + rnd() * 0.4, dx: -40 + rnd() * 80, cls: rnd() > 0.86 ? 'ball' : 'f2' });
    }
    return out;
})();

function NySnow({ className = '', flakes = NY_FLAKES }: { className?: string; flakes?: typeof NY_FLAKES }) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [h, setH] = useState(1200);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const set = () => { const v = el.clientHeight; if (v > 120) setH(v); };
        set();
        let ro: any = null;
        if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(set); ro.observe(el); }
        else window.addEventListener('resize', set);
        return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', set); };
    }, []);
    return <div className={'ny-snow ' + className} ref={ref} aria-hidden="true">
        {flakes.map((f, i) => <i key={i} className={f.cls} style={{
            left: f.l.toFixed(2) + '%',
            width: f.sz.toFixed(1) + 'px',
            height: f.sz.toFixed(1) + 'px',
            opacity: f.op,
            animationDuration: f.d.toFixed(1) + 's',
            animationDelay: f.dl.toFixed(1) + 's',
            ['--dx' as any]: f.dx.toFixed(0) + 'px',
            ['--fall' as any]: h + 'px',
        }} />)}
    </div>;
}

// نسخة رسمة الهيرو — بنختار واحدة ونعرضها للكابتن قبل النشر
// a = بابا نويل 3D/ريالستيك بإضاءة سينمائية | b = لاين-آرت ذهبي | c = تشكيلة رأس سنة فاخرة من غير بابا نويل
const NY_VARIANT: 'a' | 'b' | 'c' = (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('ny')) as any || 'a';

// ── ٣ اتجاهات شتوية، كلها ببابا نويل مرسوم بتظليل وإضاءة (مش بلوك) ──
// الاتجاه ١: كلوز-أب سينمائي — إضاءة حمراء من الجنب + تلج + بوكيه
function NyArtA() {
    return <svg className="ny-santa ny-art-a" viewBox="0 0 240 260" aria-hidden="true" focusable="false">
        <defs>
            <radialGradient id="aGlow" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#ff4a4a" stopOpacity="0.38" /><stop offset="1" stopColor="#b8232b" stopOpacity="0" /></radialGradient>
            <linearGradient id="aCoat" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#d02a34" /><stop offset="0.55" stopColor="#8d141c" /><stop offset="1" stopColor="#4a0a0f" /></linearGradient>
            <linearGradient id="aFur" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#efe9df" /><stop offset="1" stopColor="#b9b1a6" /></linearGradient>
            <linearGradient id="aBeard" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#f1ece2" /><stop offset="1" stopColor="#c3bbaf" /></linearGradient>
            <radialGradient id="aSkin" cx="0.42" cy="0.35" r="0.75"><stop offset="0" stopColor="#f3c6a6" /><stop offset="0.6" stopColor="#e0a986" /><stop offset="1" stopColor="#a86b50" /></radialGradient>
            <linearGradient id="aRim" x1="0" y1="0" x2="1" y2="0.2"><stop offset="0" stopColor="#ffb4a0" stopOpacity="0" /><stop offset="0.75" stopColor="#ffb4a0" stopOpacity="0.22" /><stop offset="1" stopColor="#ffd7a1" stopOpacity="0.5" /></linearGradient>
        </defs>
        <ellipse cx="120" cy="120" rx="118" ry="118" fill="url(#aGlow)" />
        <circle cx="34" cy="58" r="4" fill="#ffd7a1" opacity="0.35" />
        <circle cx="206" cy="46" r="6" fill="#ff9d9d" opacity="0.22" />
        <circle cx="196" cy="132" r="3" fill="#fff" opacity="0.35" />
        <circle cx="26" cy="150" r="2.5" fill="#fff" opacity="0.3" />
        <circle cx="214" cy="196" r="5" fill="#ffd7a1" opacity="0.2" />
        <g transform="translate(24 40) scale(1.55)">
            <path d="M18 140c0-34 19-54 52-54s52 20 52 54z" fill="url(#aCoat)" />
            <path d="M56 92h28c0 10-6 16-14 16s-14-6-14-16z" fill="url(#aFur)" />
            <path d="M36 44c0 34 14 58 34 58s34-24 34-58c-6 10-18 14-34 14s-28-4-34-14z" fill="url(#aBeard)" />
            <path d="M48 26h44v16c0 11-10 19-22 19s-22-8-22-19z" fill="url(#aSkin)" />
            <ellipse cx="61" cy="38" rx="3.6" ry="2.7" fill="#3a1f1a" /><ellipse cx="79" cy="38" rx="3.6" ry="2.7" fill="#3a1f1a" />
            <circle cx="62.2" cy="37.2" r="0.9" fill="#fff" opacity="0.85" /><circle cx="80.2" cy="37.2" r="0.9" fill="#fff" opacity="0.85" />
            <path d="M55 31c3-3 8-3 11-1M74 30c3-2 8-2 11 1" stroke="#f6f2ea" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M70 42c2.4 0 4 1.6 4 4s-1.6 4-4 4-4-1.6-4-4 1.6-4 4-4z" fill="#c9805f" opacity="0.8" />
            <path d="M60 55c4-3 8-4 10-1.5 2-2.5 6-1.5 10 1.5-4 5-7 6-10 6s-6-1-10-6z" fill="url(#aBeard)" />
            <path d="M40 22c1-24 13-40 30-40 13 0 23 9 27 21 2 7 7 11 12 14-5 3-11 2-16-1-5-3-8-6-13-6-12 0-21 4-27 12z" fill="url(#aCoat)" />
            <path d="M37 19c13-4 37-6 50-5 7 1 10 5 9 10-2 5-6 6-13 6-13-2-30-1-40 1-6 1-9-1-9-5 0-3 1-6 3-7z" fill="url(#aFur)" />
            <circle cx="122" cy="13" r="10" fill="url(#aFur)" />
            <path d="M18 140c0-34 19-54 52-54s52 20 52 54z" fill="url(#aRim)" />
            <path d="M40 22c1-24 13-40 30-40 13 0 23 9 27 21" stroke="#ffd7a1" strokeWidth="1.6" fill="none" opacity="0.35" />
        </g>
    </svg>;
}

// الاتجاه ٢: بانوراما شتاء — صنوبر متلج + قمر + أرضية تلج + بابا نويل في المشهد
function NyArtB() {
    return <svg className="ny-santa ny-art-b" viewBox="0 0 240 260" aria-hidden="true" focusable="false">
        <defs>
            <radialGradient id="bMoon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff8e6" /><stop offset="0.7" stopColor="#ffe9b8" /><stop offset="1" stopColor="#ffe9b8" stopOpacity="0.1" /></radialGradient>
            <linearGradient id="bPine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12332a" /><stop offset="1" stopColor="#0a1a16" /></linearGradient>
            <linearGradient id="bSnowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef4f7" /><stop offset="1" stopColor="#b9c6cd" /></linearGradient>
            <linearGradient id="bCoat" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#c92a33" /><stop offset="1" stopColor="#6f0f16" /></linearGradient>
            <radialGradient id="bWarm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffcf6b" stopOpacity="0.45" /><stop offset="1" stopColor="#ffcf6b" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="186" cy="52" r="26" fill="url(#bMoon)" />
        <circle cx="186" cy="52" r="15" fill="#fff8e6" opacity="0.95" />
        {/* صنوبر */}
        <path d="M18 196l26-70 26 70z" fill="url(#bPine)" />
        <path d="M18 196l26-70 26 70z" fill="none" stroke="#dbe7ec" strokeWidth="1.2" opacity="0.35" />
        <path d="M0 200l20-52 20 52z" fill="url(#bPine)" opacity="0.8" />
        <path d="M196 200l22-58 22 58z" fill="url(#bPine)" opacity="0.9" />
        <path d="M182 204l18-44 18 44z" fill="url(#bPine)" opacity="0.7" />
        {/* أرضية تلج */}
        <path d="M0 214c40-14 84-16 120-10 40 6 78 10 120 2v54H0z" fill="url(#bSnowG)" opacity="0.9" />
        <path d="M0 214c40-14 84-16 120-10 40 6 78 10 120 2" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.5" />
        {/* فانوس/إضاءة دافية */}
        <circle cx="150" cy="150" r="34" fill="url(#bWarm)" />
        {/* بابا نويل */}
        <g transform="translate(70 84) scale(0.95)">
            <path d="M8 140c0-30 16-48 44-48s44 18 44 48z" fill="url(#bCoat)" />
            <path d="M40 96h24c0 9-5 14-12 14s-12-5-12-14z" fill="#f4f1ea" />
            <path d="M22 52c0 30 12 50 30 50s30-20 30-50c-5 9-16 13-30 13s-25-4-30-13z" fill="#f7f4ee" />
            <path d="M32 34h40v14c0 10-9 17-20 17s-20-7-20-17z" fill="#e6b79b" />
            <ellipse cx="44" cy="45" rx="3" ry="2.3" fill="#3a1f1a" /><ellipse cx="60" cy="45" rx="3" ry="2.3" fill="#3a1f1a" />
            <path d="M24 30c1-21 12-35 26-35 11 0 20 8 23 18 2 6 6 10 10 12-4 3-10 2-14-1-4-3-7-5-11-5-10 0-18 3-24 11z" fill="url(#bCoat)" />
            <path d="M21 27c11-4 32-5 43-4 6 1 9 4 8 9-2 4-5 5-11 5-11-1-26-1-35 1-5 1-8-1-8-4 0-3 1-5 3-6z" fill="#f7f4ee" />
            <circle cx="94" cy="21" r="8" fill="#f7f4ee" />
            {/* كيس هدايا */}
            <path d="M96 118c10-2 18 4 19 13 1 10-5 16-14 17-10 1-17-4-18-13-1-10 4-16 13-17z" fill="#4a0a0f" />
        </g>
    </svg>;
}

// الاتجاه ٣: فاخر ذهبي — إطار زينة ذهبي + بابا نويل بإضاءة دافية + كرات
function NyArtC() {
    return <svg className="ny-santa ny-art-c" viewBox="0 0 240 260" aria-hidden="true" focusable="false">
        <defs>
            <linearGradient id="cGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e3a8" /><stop offset="0.5" stopColor="#d9a93f" /><stop offset="1" stopColor="#8a6516" /></linearGradient>
            <radialGradient id="cWarm" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stopColor="#ffcf6b" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf6b" stopOpacity="0" /></radialGradient>
            <linearGradient id="cCoat" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#d4551f" /><stop offset="0.6" stopColor="#8d141c" /><stop offset="1" stopColor="#4a0a0f" /></linearGradient>
            <linearGradient id="cFur" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="0.7" stopColor="#efe4cf" /><stop offset="1" stopColor="#c9bda6" /></linearGradient>
            <radialGradient id="cSkin" cx="0.42" cy="0.35" r="0.75"><stop offset="0" stopColor="#f7cda9" /><stop offset="0.6" stopColor="#e0a986" /><stop offset="1" stopColor="#a86b50" /></radialGradient>
        </defs>
        <circle cx="120" cy="126" r="112" fill="url(#cWarm)" />
        <circle cx="52" cy="70" r="14" fill="url(#cGold)" opacity="0.9" />
        <rect x="49" y="52" width="6" height="6" rx="1.5" fill="url(#cGold)" />
        <circle cx="190" cy="96" r="9" fill="url(#cGold)" opacity="0.75" />
        <g transform="translate(56 74) scale(1.05)">
            <path d="M8 140c0-30 16-48 44-48s44 18 44 48z" fill="url(#cCoat)" />
            <path d="M40 96h24c0 9-5 14-12 14s-12-5-12-14z" fill="url(#cFur)" />
            <path d="M22 52c0 30 12 50 30 50s30-20 30-50c-5 9-16 13-30 13s-25-4-30-13z" fill="url(#cFur)" />
            <path d="M32 34h40v14c0 10-9 17-20 17s-20-7-20-17z" fill="url(#cSkin)" />
            <ellipse cx="44" cy="45" rx="3.2" ry="2.4" fill="#3a1f1a" /><ellipse cx="60" cy="45" rx="3.2" ry="2.4" fill="#3a1f1a" />
            <circle cx="45" cy="44.2" r="0.8" fill="#fff" opacity="0.85" /><circle cx="61" cy="44.2" r="0.8" fill="#fff" opacity="0.85" />
            <path d="M38 39c3-3 7-3 10-1M56 38c3-2 7-2 10 1" stroke="#fffaf0" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M52 49c2.2 0 3.6 1.4 3.6 3.6S54.2 56 52 56s-3.6-1.4-3.6-3.6S49.8 49 52 49z" fill="#c9805f" opacity="0.8" />
            <path d="M24 30c1-21 12-35 26-35 11 0 20 8 23 18 2 6 6 10 10 12-4 3-10 2-14-1-4-3-7-5-11-5-10 0-18 3-24 11z" fill="url(#cCoat)" />
            <path d="M21 27c11-4 32-5 43-4 6 1 9 4 8 9-2 4-5 5-11 5-11-1-26-1-35 1-5 1-8-1-8-4 0-3 1-5 3-6z" fill="url(#cFur)" />
            <circle cx="94" cy="21" r="8" fill="url(#cFur)" />
            <rect x="46" y="112" width="12" height="10" rx="2" fill="url(#cGold)" opacity="0.9" />
        </g>
    </svg>;
}

function NySanta() {
    if (NY_VARIANT === 'b') return <NyArtB />;
    if (NY_VARIANT === 'c') return <NyArtC />;
    return <NyArtA />;
}

function useOfferCountdown() {
    const calc = () => {
        const left = Math.max(0, OFFER_UNTIL - Date.now());
        const m = Math.floor(left / 60000);
        return { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60), m: m % 60, over: left <= 0 };
    };
    const [t, setT] = useState(calc);
    useEffect(() => {
        const id = window.setInterval(() => setT(calc()), 30000);
        return () => window.clearInterval(id);
    }, []);
    return t;
}

function OffersPage({ qty, onBump }: { qty: Record<string, number>; onBump: (id: string, d: number) => void }) {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    const t = useOfferCountdown();
    const live = !t.over && site.offers.length > 0;
    const items = live ? site.offers.map(o => site.byId.get(o.id)).filter((p): p is Product => !!p && !!p.offer && p.price > 0 && !site.out.has(p.id)) : [];
    // بعد ما الحملة تخلص الصفحة بتتحول لصفحة عادية: مفيش هيرو ولا عدّاد ولا تلج
    if (!live) return <section className="ny-off" aria-label="العروض">
        <div className="ny-off-card">
            <span className="ny-off-ico" aria-hidden="true">%</span>
            <h1 className="ny-off-t">العروض خلصت</h1>
            <p className="ny-off-s">الحملة انتهت والأسعار رجعت لأصلها. كل المنتجات والأقسام لسه متاحة زي ما هي.</p>
            <button type="button" className="track-btn ny-off-btn" onClick={() => nav('/')}>تسوق المنتجات</button>
            <div className="ny-off-cats">{site.sections.slice(0, 6).map(c => <a key={c.id} href={c.path} onClick={e => { e.preventDefault(); nav(c.path); }}>{c.label}</a>)}</div>
        </div>
    </section>;
    return <section className="ny-sec" aria-label="عروض رأس السنة">
        <div className="ny-hero">
            <NySnow className="ny-snow-hero" flakes={NY_HERO_FLAKES} />
            <svg className="ny-lights" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                <path d="M6 4 Q 50 18 94 4" stroke="#3a1a1d" strokeWidth="0.5" fill="none" />
                {NY_LIGHTS.map((l, i) => <g key={i} className={'ny-bulb b' + (i % 4)} style={{ color: l.c }}>
                    <circle className="ny-halo" cx={l.x} cy={l.y} r="5.2" fill={l.c} opacity="0.2" />
                    <circle cx={l.x} cy={l.y} r="2.6" fill={l.c} opacity="0.5" />
                    <circle cx={l.x} cy={l.y} r="1.25" fill="#fff6e2" opacity="0.95" />
                </g>)}
            </svg>
            <span className="ny-2027" aria-hidden="true" dir="ltr">2027</span>
            <NySanta />
            <p className="ny-kicker" dir="ltr">KORVEX · NEW YEAR 2027</p>
            <h1 className="ny-title">عروض رأس السنة</h1>
            <p className="ny-sub">خصومات على منتجات مختارة — لحد ٣ يناير</p>
            <div className="ny-timer" role="timer" aria-label="الوقت المتبقي على نهاية العروض">
                {t.over ? <span className="ny-over">العروض خلصت</span> : <>
                    <span className="ny-t-cell"><b>{t.d}</b><i>يوم</i></span>
                    <span className="ny-t-sep">:</span>
                    <span className="ny-t-cell"><b>{String(t.h).padStart(2, '0')}</b><i>ساعة</i></span>
                    <span className="ny-t-sep">:</span>
                    <span className="ny-t-cell"><b>{String(t.m).padStart(2, '0')}</b><i>دقيقة</i></span>
                </>}
            </div>
        </div>
        <NySnow />
        {items.length ? <div className="shop-grid ny-grid">{items.map(p => <Tile key={p.id} p={p} qty={qty} onBump={onBump} showOffer />)}</div>
            : <div className="ny-empty">
                <p className="ny-empty-t">مفيش عروض شغالة دلوقتي</p>
                <p className="ny-empty-s">أول ما ننزل عروض جديدة هتلاقيها هنا.</p>
                <button type="button" className="track-btn" onClick={() => nav('/')}>رجوع للمتجر</button>
            </div>}
        <p className="ny-note">الكميات محدودة والعروض لحد ٣ يناير ٢٠٢٧ أو نفاد الكمية.</p>
        <button type="button" className="ny-back" onClick={() => nav('/')}>↑ كل الأقسام</button>
    </section>;
}

// ───────────── الرئيسية: شريط أقسام سريع + بلوك العروض + المنتجات على طول ─────────────
function HomeCats({ offersOn }: { offersOn: boolean }) {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    return <nav className="home-cats" aria-label="الأقسام">
        {offersOn ? <a href="/offers" className="home-cat is-offer" onClick={e => { e.preventDefault(); nav('/offers'); }}>★ العروض</a> : null}
        {[...site.sections].sort((a, b) => {
            const ia = RAIL_IDS.indexOf(a.id), ib = RAIL_IDS.indexOf(b.id);
            return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        }).map(c => <a key={c.id} href={c.path} className="home-cat" onClick={e => { e.preventDefault(); nav(c.path); }}>{c.label}</a>)}
    </nav>;
}

function HomeTop({ offersOn }: { offersOn: boolean }) {
    const site = useContext(SiteCtx);
    const nav = useNavigate();
    const t = useOfferCountdown();
    const items = site.offers.map(o => site.byId.get(o.id)).filter((p): p is Product => !!p && !!p.offer && p.price > 0 && !site.out.has(p.id));
    return <section className="home-top" aria-label={offersOn ? 'عروض رأس السنة' : 'KORVEX'}>
        <div className="home-top-glow" aria-hidden="true" />
        <div className="home-top-in">
            <p className="home-kicker" dir="ltr">KORVEX · SPORTS NUTRITION</p>
            <h2 className="home-h1">{offersOn ? 'عروض رأس السنة' : 'اختار مكملك واطلب في دقيقة'}</h2>
            <p className="home-sub">{offersOn ? 'خصومات على منتجات مختارة — لحد ٣ يناير' : 'أشهر ماركات المكملات في مصر في مكان واحد.'}</p>
            {offersOn ? <>
                <div className="home-timer" role="timer" aria-label="الوقت المتبقي على نهاية العروض">
                    {t.over ? <span className="home-over">العروض خلصت</span> : <>
                        <span className="home-t-dot" aria-hidden="true" />
                        <span className="home-t-l">ينتهي خلال</span>
                        <b>{t.d}</b><span>يوم</span>
                        <em>·</em>
                        <b>{String(t.h).padStart(2, '0')}</b><span>ساعة</span>
                        <em>·</em>
                        <b>{String(t.m).padStart(2, '0')}</b><span>دقيقة</span>
                    </>}
                </div>
                {items.length ? <>
                <div className="home-offers-head">
                    <span className="home-offers-lbl">{items.length} منتج عليه خصم</span>
                    <a className="home-offers-more" href="/offers" onClick={e => { e.preventDefault(); nav('/offers'); }}>شوف كل العروض ←</a>
                </div>
                <div className="home-offers">
                    {items.map(p => {
                        const o = p.offer!;
                        const pct = o.old > o.price ? Math.round((1 - o.price / o.old) * 100) : 0;
                        return <a key={p.id} className="home-offer" href={'/p/' + p.id + '?o=1'} onClick={e => { e.preventDefault(); nav('/p/' + p.id + '?o=1'); }}>
                            <span className="home-offer-img"><img src={p.photoSm || p.photo} alt="" loading="lazy" />{pct ? <i className="home-offer-off">−{pct}%</i> : null}</span>
                            <span className="home-offer-t">
                                <span className="home-offer-b" dir="ltr">{p.brand}</span>
                                <span className="home-offer-n">{p.name}</span>
                                <span className="home-offer-p"><b><Price v={o.price} /></b></span>
                                <s className="home-offer-old">{o.old.toLocaleString('en-US')} ج</s>
                            </span>
                        </a>;
                    })}
                </div>
                </> : null}
            </> : null}
            {!offersOn ? <div className="home-cta">
                <a className="home-cta-1" href="#products">تسوق المنتجات</a>
                <a className="home-cta-2" href="#best">الأكثر مبيعاً</a>
            </div> : null}
        </div>
    </section>;
}

function HomeBundles() {
    const site = useContext(SiteCtx);
    const onAdd = useContext(AddCtx);
    if (!site.bundles.length) return null;
    return <section className="home-bun" aria-label="الباكدجات">
        <div className="home-prod-head">
            <h2 className="home-prod-t">الباكدجات<span className="home-prod-en" dir="ltr">BUNDLES</span></h2>
            <button type="button" className="home-prod-more" onClick={() => document.getElementById('bundles')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>كل الباكدجات ←</button>
        </div>
        <div className="home-bun-row">
            {site.bundles.map(b => {
                const items = b.ids.map(id => site.byId.get(id)).filter((p): p is Product => !!p);
                const total = items.reduce((s, p) => s + p.price, 0);
                const sale = Math.round(total * (1 - b.discount / 100) / 50) * 50;
                const save = total - sale;
                return <article className="home-bun-card" key={b.name}>
                    <div className="home-bun-imgs" dir="ltr">{items.slice(0, 3).map(p => <img key={p.id} src={p.photoSm || p.photo} alt="" loading="lazy" />)}</div>
                    <h3 className="home-bun-n">{b.name}</h3>
                    <p className="home-bun-suit">{b.suit}</p>
                    <div className="home-bun-buy">
                        <p className="home-bun-p"><b><Price v={sale} /></b></p>
                        <p className="home-bun-old"><s><Price v={total} /></s>{save > 0 ? <span className="home-bun-save">وفّر <Price v={save} /></span> : null}</p>
                        <button type="button" className="home-bun-btn" onClick={() => onAdd('bundle:' + b.name)}>اطلب الباكدج</button>
                    </div>
                </article>;
            })}
        </div>
    </section>;
}

export function App() {
    const nav = useNavigate();
    const [site, setSite] = useState<SiteData>(BUILTIN);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        let live = true;
        // بند ١٨: بنجيب التابات اللي الصفحة محتاجاها بس
        const pn = (window.location.pathname || '').replace(/\/+$/, '');
        const need: string[] = ['products', 'store'];
        if (pn === '') need.push('bundles', 'ratings');
        if (pn === '/checkout') need.push('bundles');
        if (pn.indexOf('/p/') === 0) need.push('ratings');
        loadSiteData({ only: need }).then(d => { if (live) { setSite(d); setReady(true); } }).catch(() => { if (live) setReady(true); });
        return () => { live = false; };
    }, []);
    // صور المنتجات (لينكات درايف) ممكن تفشل في التحميل — نرجع لصورة المنتج المرفوعة مع البناء بدل كارت مكسور
    useEffect(() => {
        const fix = (el: HTMLImageElement) => {
            const tries = Number(el.dataset.try || '0');
            const alt = el.getAttribute('data-alt-src');
            if (tries >= 2) { // جرّب مرتين وبعدين ارجع لصورة المنتج المرفوعة
                if (el.dataset.try === '3') return;
                el.dataset.try = '3';
                if (alt) el.src = alt; else el.style.visibility = 'hidden';
                return;
            }
            if (!el.dataset.orig) el.dataset.orig = el.getAttribute('src') || '';
            const orig = el.dataset.orig;
            if (!orig) return;
            el.dataset.try = String(tries + 1);
            // إعادة المحاولة قبل الاستسلام: صورة درايف ممكن تفشل مرة وترجع تشتغل
            setTimeout(() => { if (el.dataset.try !== '3' && !el.naturalWidth) el.src = orig; }, 1200);
        };
        const onErr = (e: Event) => { const el = e.target as HTMLImageElement; if (el && el.tagName === 'IMG') fix(el); };
        const sweep = () => { document.querySelectorAll('img[data-alt-src]').forEach(n => { const el = n as HTMLImageElement; if (el.dataset.try === '3') return; if (el.complete && el.naturalWidth === 0) fix(el); }); };
        window.addEventListener('error', onErr, true);
        const t1 = setTimeout(sweep, 4000), t2 = setTimeout(sweep, 9000), t3 = setTimeout(sweep, 15000);
        return () => { window.removeEventListener('error', onErr, true); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }, [site]);
    const [qty, setQty] = useState<Record<string, number>>({});
    const [addedKey, setAddedKey] = useState<string | null>(null);
    const [cartLoaded, setCartLoaded] = useState(false);
    useEffect(() => {
        try { const raw = localStorage.getItem('kvx_cart'); if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') { const c: Record<string, number> = {}; for (const k of Object.keys(o)) if (Number.isFinite(o[k]) && o[k] > 0 && o[k] < 100) c[k] = Math.floor(o[k]); setQty(c); } } } catch (_) {}
        setCartLoaded(true);
    }, []);
    useEffect(() => { if (!cartLoaded) return; try { localStorage.setItem('kvx_cart', JSON.stringify(qty)); } catch (_) {} }, [qty, cartLoaded]);
    // عنوان الصفحة ووصفها بيتغيروا مع كل صفحة (للتبويب ولينكات المشاركة، وجوجل بيقراهم)
    const locT = useLocation();
    // كل تنقّل بين الصفحات يبدأ من أول الصفحة (كان بيرجع لآخر الصفحة الرئيسية لأن المتصفح بيحتفظ بمكان السكرول)
    useEffect(() => {
        if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    }, []);
    useEffect(() => {
        window.scrollTo(0, 0);
        const el = document.getElementById('pd-scroll');
        if (el) el.scrollTop = 0;
    }, [locT.pathname]);
    useEffect(() => {
        const pn = locT.pathname.replace(/\/+$/, '') || '/';
        const pid = pn.indexOf('/p/') === 0 ? pn.slice(3) : '';
        const prod = pid ? site.byId.get(pid) : null;
        const sec = site.sections.find(c => c.path === pn) || null;
        document.title = prod ? (prod.brand + ' ' + prod.name + ' | KORVEX') : sec ? (sec.label + ' | KORVEX') : pn === '/checkout' ? 'إتمام الطلب | KORVEX' : pn === '/admin' ? 'لوحة التحكم | KORVEX' : pn === '/about' ? 'عننا | KORVEX' : pn === '/policy' ? 'السياسة والشروط | KORVEX' : 'KORVEX - مكملات رياضية أصلية في مصر';
        const d = prod ? (prod.desc || (prod.name + ' من ' + prod.brand + ' متوفر في KORVEX مع توصيل لكل محافظات مصر.')) : sec ? (sec.lead || sec.title || sec.label) : pn === '/about' ? 'KORVEX موزّع مكملات رياضية في مصر، وبيوصل لكل محافظات مصر.' : pn === '/policy' ? 'البيانات، التوصيل، الأسعار، والاسترجاع في KORVEX.' : 'أشهر ماركات المكملات في مصر في مكان واحد: بروتين، كرياتين، ماس جينر، بري ورك أوت.';
        const m = document.querySelector('meta[name="description"]');
        if (m) m.setAttribute('content', String(d).slice(0, 155));
    }, [locT.pathname, site]);
    const locCat = useLocation();
    const catPath = locCat.pathname;
    const [goal, setGoal] = useState<number | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [waHidden, setWaHidden] = useState(false);
    useEffect(() => {
        let t: number | undefined;
        const onScroll = () => {
            setWaHidden(true);
            if (t) window.clearTimeout(t);
            t = window.setTimeout(() => setWaHidden(false), 700);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => { window.removeEventListener('scroll', onScroll); if (t) window.clearTimeout(t); };
    }, []);
    const bump = useCallback((id: string, d: number) => setQty(prev => {
        const n = Math.max(0, (prev[id] || 0) + d);
        const next = { ...prev };
        if (n === 0) delete next[id]; else next[id] = n;
        return next;
    }), []);
    const addToCart = useCallback((key: string) => {
        setQty(prev => (prev[key] && prev[key] > 0) ? prev : { ...prev, [key]: 1 });
        setAddedKey(key);
    }, []);
    useEffect(() => {
        if (!addedKey) return;
        const t = window.setTimeout(() => setAddedKey(null), 9000);
        return () => window.clearTimeout(t);
    }, [addedKey]);
    const items = Object.keys(qty).filter(k => qty[k] > 0).map(k => {
        if (k.startsWith('bundle:')) {
            const b = site.bundles.find(x => 'bundle:' + x.name === k);
            if (!b) return null;
            const bitems = b.ids.map(id => site.byId.get(id)!).filter(Boolean);
            const btotal = bitems.reduce((sum, p) => sum + p.price, 0);
            const sale = Math.round(btotal * (1 - b.discount / 100) / 50) * 50;
            const names = bitems.map(p => p.brand + ' ' + p.name).join(' + ');
            return { key: k, img: bitems[0] ? bitems[0].photo : undefined, p: { id: k, brand: 'بكج', name: b.name + ' (' + names + ') - خصم ' + Math.round(b.discount) + '%', price: sale } as unknown as Product, size: null, flavor: null, price: sale, n: qty[k] };
        }
        const [pid, si, fi, of] = k.split('~');
        const p = site.byId.get(pid);
        if (!p) return null;
        const size = p.sizes && p.sizes.length ? p.sizes[Math.min(+si, p.sizes.length - 1)] : null;
        const flavor = p.flavors && p.flavors.length ? p.flavors[Math.min(+fi, p.flavors.length - 1)] : null;
        // السعر بيتثبت مع السطر وقت الإضافة: من قسم العروض = سعر العرض، ومن أي مكان تاني = السعر العادي
        const price = of === 'o' && p.offer && Date.now() <= OFFER_UNTIL ? p.offer.price : (size ? size.price : p.price);
        return { key: k, img: (flavor && p.flavorPhotos && p.flavorPhotos[flavor]) || p.photo, p, size, flavor, price, n: qty[k] };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
    const total = items.reduce((s, it) => s + it.price * it.n, 0);
    const count = items.reduce((s, it) => s + it.n, 0);
    const addedItem = addedKey ? (items.find(it => it.key === addedKey) || null) : null;
    const basketPanel = items.length > 0 ? <div className="basket-card">
        <div className="basket-sum"><strong>{count}</strong> منتج في طلبك · الإجمالي <strong><Price v={total} /></strong></div>
        {total < FREE_SHIP_OVER ? <p className="free-nudge">فاضلك <strong><Price v={FREE_SHIP_OVER - total} /></strong> للشحن المجاني — أو ادفع مسبق في الشيك أوت وتوصلك مجانًا</p> : <p className="free-nudge is-ok">الشحن عليك مجاني</p>}
        <div className="basket-actions">
            <a className="basket-send" href="/checkout" onClick={(e) => { e.preventDefault(); nav('/checkout'); }}>إتمام الطلب ←</a>
            <button type="button" className="basket-clear" onClick={() => setQty({})}>مسح</button>
        </div>
    </div> : null;
    const loc = useLocation();
    // القسم المختار: التايل بيفلتر صفوف المنتجات في نفس الصفحة (مفيش صفحة قسم لوحدها)
    const onlyCat = site.sections.find(c => c.path === loc.pathname && c.path !== '/') || null;
    const isProduct = loc.pathname.indexOf('/p/') === 0;
    // صفحات معلومات (عننا / السياسة والشروط) — بتاخد الهيدر والفوتر بس من غير أقسام الرئيسية
    const infoPath = loc.pathname.replace(/\/+$/, '');
    const isInfo = infoPath === '/about' || infoPath === '/policy';
    // قسم العروض: بيظهر بس لو فيه عروض شغالة وقبل تاريخ النهاية
    const isOffers = infoPath === '/offers';
    const offersOn = site.offers.length > 0 && Date.now() <= OFFER_UNTIL;
    // صفحة القسم بقت صفحة لوحدها بعنوانها وزرار الرجوع — مفيش نزول تلقائي لصف المنتجات
    if (loc.pathname === '/admin') return <Admin site={site} />;
    const goSearch = () => {
        const focusIt = () => {
            document.querySelector('.gsearch-sec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setTimeout(() => (document.querySelector('.shop-search') as HTMLInputElement | null)?.focus({ preventScroll: true }), 450);
        };
        if (loc.pathname === '/checkout' || loc.pathname.indexOf('/p/') === 0) { nav('/'); setTimeout(focusIt, 200); } else focusIt();
    };
    // الأكثر مبيعًا: من الشيت لو العمود موجود (حتى لو فاضي)، وإلا اللستة القديمة المبنية في الكود
    const bestList: Product[] = site.best.length ? site.best : (site.bestReady ? [] : BEST_IDS.map(id => site.byId.get(id)).filter((x): x is Product => !!x));
    return <SiteCtx.Provider value={site}><ReadyCtx.Provider value={ready}><AddCtx.Provider value={addToCart}><div className="file-card" dir="rtl">
        <div className="ship-bar" role="note" aria-label={SHIP_MSGS.join(' · ')}><div className="ship-track">{[0, 1].map(k => SHIP_MSGS.map((m, i) => <span className="ship-item" key={k + '-' + i} aria-hidden={k === 1 ? true : undefined}>{SHIP_EMOJI[i]} {m}</span>))}</div></div>
        <ProdMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        <BottomNav count={count} onSections={() => setMenuOpen(true)} onSearch={goSearch} onCart={() => nav('/checkout')} />
        {addedItem && (loc.pathname || '').replace(/\/+$/, '') !== '/checkout' ? <div className="added-toast" role="status" aria-live="polite">
            <div className="added-row">
                <span className="added-tick" aria-hidden="true">✓</span>
                <div className="added-txt">
                    <strong>اتضاف للسلة</strong>
                    <span className="added-name" dir="ltr">{addedItem.p.brand} {addedItem.p.name}</span>
                    <span className="added-meta">{addedItem.n > 1 ? <>الكمية {addedItem.n} · </> : null}الإجمالي <strong><Price v={addedItem.price * addedItem.n} /></strong></span>
                </div>
                <button type="button" className="added-x" onClick={() => setAddedKey(null)} aria-label="إغلاق">✕</button>
            </div>
            <div className="added-btns">
                <a className="added-go" href="/checkout" onClick={(e) => { e.preventDefault(); setAddedKey(null); nav('/checkout'); }}>كمّل الطلب ←</a>
                <button type="button" className="added-cart" onClick={() => { setAddedKey(null); nav('/checkout'); }}>روح للسلة</button>
            </div>
        </div> : null}
        {(loc.pathname || '').replace(/\/+$/, '') === '/checkout' ? null : <a className={'wa-float' + (waHidden ? ' is-hidden' : '') + (isInfo ? ' wa-float-hi' : '')} href={wa('أهلا KORVEX، عندي استفسار')} target="_blank" rel="noopener noreferrer" aria-label="كلمنا على واتساب">{waIco}</a>}
        {loc.pathname === '/checkout' ? <CheckoutPage items={items} total={total} onClear={() => setQty({})} onBump={(k, d) => bump(k, d)} /> : <>
        <header className="kvx-top"><button type="button" className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="قائمة المنتجات" aria-expanded={menuOpen}><span /><span /><span /></button><a className="kvx-top-en" href="/" dir="ltr" aria-label="KORVEX - الصفحة الرئيسية" onClick={(e) => { e.preventDefault(); nav('/'); }}>KORVEX</a><span className="kvx-top-bar" /><HeaderActions count={count} onCart={() => nav('/checkout')} /></header>
        {isOffers ? <OffersPage qty={qty} onBump={bump} /> : isInfo ? (infoPath === '/policy' ? <PolicyPage /> : <AboutPage />) : <>
        {isProduct ? null : onlyCat ? <CategoryHead cat={onlyCat} /> : <>
        <div className="solb-hero" style={{ backgroundImage: `url(${heroBrand})` }}>
            <div className="solb-hero-fade" aria-hidden="true" />
        </div>
        <button type="button" className="hero-cta hero-cta-over" onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>تسوق الآن</button>
        <h1 className="solb-h1">اختار مكملك واطلب في دقيقة</h1>
        <p className="solb-intro">أشهر ماركات المكملات في مصر في مكان واحد. حدّد الكمية واضغط اطلب، وطلبك يوصلنا على طول من غير ما تفتح واتساب.</p>
        <HomeCats offersOn={offersOn} />
        <HomeTop offersOn={offersOn} />
        <HomeBundles />
        <div id="products"><Rails qty={qty} onBump={bump} /></div>
        <div className="trust-strip">{TRUST.map(t => <span className="trust-item" key={t.label}><span className="trust-ico">{trustIcons[t.icon]}</span>{t.label}</span>)}</div>
        <div className="shop-stats"><span><b>{ready ? site.all.length : '…'}</b> منتج</span><span><b>{site.sections.length}</b> أقسام</span><span>طلب في دقيقة</span></div>
        <ol className="shop-steps"><li>اختار القسم</li><li>حدّد الكمية</li><li>أكّد الطلب وهيوصلنا</li></ol>
        <GlobalSearch qty={qty} onBump={bump} />
        <div className="goal-sec">
            <h2 className="goal-title">هدفك إيه؟</h2>
            <div className="goal-row">{GOALS.map(g => <button type="button" className="goal-card" key={g.label} aria-pressed={goal === g.bi} onClick={() => setGoal(goal === g.bi ? null : g.bi)}><strong>{g.label}</strong><span>{g.desc}</span></button>)}</div>
            {goal !== null && site.bundles[goal] ? <div className="goal-pick"><BundleCard b={site.bundles[goal]} bid={`goal-bundle-${goal}`} onBump={bump} /></div> : null}
        </div>
        <Calc />
        {basketPanel}
        <section className="bundle-sec" id="bundles" aria-label="باكدجات الطلب">
            <h2 className="bundle-title">باكدجات الطلب</h2>
            {site.bundles.map((b, i) => <BundleCard key={b.name} b={b} bid={`bundle-${i}`} onBump={bump} />)}
        </section>
        {bestList.length ? <section className="best-sec" id="best" aria-label="الأكثر مبيعاً">
            <h2 className="bundle-title">الأكثر مبيعاً <span className="shop-en" dir="ltr">BEST SELLERS</span></h2>
            <div className="shop-grid">{bestList.map(p => <Tile key={p.id} p={p} qty={qty} onBump={bump} />)}</div>
        </section> : null}
        <nav className="shop-cats" id="cats" aria-label="الأقسام">
            {offersOn ? <a href="/offers" onClick={e => { e.preventDefault(); nav('/offers'); }} className={'shop-cat-tile ct4 ny-tile' + (loc.pathname === '/offers' ? ' active' : '')}><span className="ct4-bg"><span className="ny-tile-badge" aria-hidden="true">★</span></span><span className="ct4-name">العروض</span></a> : null}
            {site.sections.map(c => <a key={c.id} href={c.path} onClick={e => { e.preventDefault(); nav(loc.pathname === c.path ? '/' : c.path); }} aria-current={loc.pathname === c.path ? 'page' : undefined} className={'shop-cat-tile ct4' + (loc.pathname === c.path ? ' active' : '')}><span className="ct4-bg">{CATIMG[c.id] ? <img src={CATIMG[c.id]} alt="" /> : null}</span><span className="ct4-name">{c.label}</span></a>)}
        </nav>
        </>}
        {isProduct || !onlyCat ? null : <Rails qty={qty} onBump={bump} only={onlyCat} />}
        <Routes><Route path="/p/:id" element={<ProductPage qty={qty} onBump={bump} />} /><Route path="*" element={null} /></Routes>
        <section className="shop-info" aria-label="معلومات الطلب">
            <h2 className="shop-info-title">معلومات الطلب</h2>
            <div className="shop-info-grid">{site.info.map(c => <div className="shop-info-card" key={c.t}><h3>{c.t}</h3><p>{c.d}</p></div>)}</div>
        </section>
        <div className="warn-card" role="note">
            <strong>تحذير: منتجات البري ورك أوت</strong>
            <p>غالباً فيها كافيين بجرعة عالية. لو حساس للكافيين ابدأ بنص سكوب، وبلاش قبل النوم بـ 6 ساعات. مش مناسبة لأقل من 18 سنة، ولا أثناء الحمل والرضاعة.</p>
        </div>
        {basketPanel}
        <section className="rev-sec" aria-label="آراء عملائنا">
            <h2 className="goal-title">آراء عملائنا</h2>
            <div className="rev-grid">{site.reviews.map(r => <figure className="rev-card" key={r}><span className="rev-q" aria-hidden="true">“</span><blockquote>{r}</blockquote><figcaption>عميل KORVEX</figcaption></figure>)}</div>
        </section>
        <section className="faq-sec" aria-label="أسئلة شائعة">
            <h2 className="goal-title">أسئلة شائعة</h2>
            {site.faq.map(f => <details className="faq-item" key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
            <a className="track-btn" href={wa('أهلا KORVEX، عايز أتابع طلبي')} target="_blank" rel="noopener noreferrer">تابع طلبك على واتساب</a>
        </section>
        <section className="faq-sec cmp-sec" aria-label="بلاغات وشكاوى">
            <h2 className="goal-title">بلاغات وشكاوى</h2>
            <p className="cmp-text">عندك بلاغ أو شكوى عن طلب أو منتج؟ ابعتهالنا على واتساب وهنراجعها ونرد عليك بأقصى سرعة.</p>
            <a className="track-btn" href={wa('أهلا KORVEX، عندي بلاغ/شكوى:')} target="_blank" rel="noopener noreferrer">قدّم بلاغ أو شكوى على واتساب</a>
        </section>
        </>}
        <footer className="solb-foot">
            <a className="solb-logo solb-logo-sm" href="/" aria-label="KORVEX - الصفحة الرئيسية" onClick={(e) => { e.preventDefault(); nav('/'); }}><span className="solb-en" dir="ltr">KORVEX</span><span className="solb-bar" /><span className="solb-sub" dir="ltr">SPORTS NUTRITION</span></a>
            <p className="foot-links"><a href="/about" onClick={e => { e.preventDefault(); nav('/about'); }}>عننا</a><span aria-hidden="true">·</span><a href="/policy" onClick={e => { e.preventDefault(); nav('/policy'); }}>السياسة والشروط</a></p>
            <p className="solb-social"><a href={wa('أهلا KORVEX، عندي استفسار')} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a><a className="solb-ico" href="https://instagram.com/korvex.eg" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2c3.2 0 3.6 0 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.25.07 1.65.07 4.85s0 3.6-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.25.06-1.65.07-4.85.07s-3.6 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23C2.2 15.6 2.2 15.2 2.2 12s0-3.6.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.4 2.2 8.8 2.2 12 2.2Zm0 1.98c-3.14 0-3.5.01-4.74.07-.9.04-1.39.19-1.71.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.13.32-.28.81-.32 1.71-.06 1.24-.07 1.6-.07 4.74s.01 3.5.07 4.74c.04.9.19 1.39.32 1.71.17.43.37.74.69 1.06.32.32.63.52 1.06.69.32.13.81.28 1.71.32 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c.9-.04 1.39-.19 1.71-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.13-.32.28-.81.32-1.71.06-1.24.07-1.6.07-4.74s-.01-3.5-.07-4.74c-.04-.9-.19-1.39-.32-1.71a2.85 2.85 0 0 0-.69-1.06 2.85 2.85 0 0 0-1.06-.69c-.32-.13-.81-.28-1.71-.32-1.24-.06-1.6-.07-4.74-.07Zm0 3.37a4.45 4.45 0 1 1 0 8.9 4.45 4.45 0 0 1 0-8.9Zm0 1.98a2.47 2.47 0 1 0 0 4.94 2.47 2.47 0 0 0 0-4.94Zm4.66-2.2a1.04 1.04 0 1 1 0 2.08 1.04 1.04 0 0 1 0-2.08Z"/></svg></a><a className="solb-ico" href="https://www.facebook.com/people/Korvex-Sports-Nutrition/61596767356055/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.45-4.92 8.45-9.94Z"/></svg></a></p>
            <p><a href={wa('أهلا KORVEX، عندي بلاغ/شكوى:')} target="_blank" rel="noopener noreferrer">بلاغات وشكاوى</a></p>
            <p>{site.store.hours}</p>
            <p>{site.store.payment}</p>
            <p>{site.store.shipping}</p>
            <p>{site.store.returns}</p>
            <p className="solb-fine">الأسعار بالجنيه المصري بتاريخ {site.store.price_date} وبتتغير حسب التوفر. الصور للتوضيح. المعلومات على الصفحة عامة ومش نصيحة طبية: لو عندك حالة صحية أو بتاخد علاج، اسأل دكتورك الأول.</p>
        </footer>
        </>}
    </div></AddCtx.Provider></ReadyCtx.Provider></SiteCtx.Provider>;
}
