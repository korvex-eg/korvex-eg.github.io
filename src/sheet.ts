import { products as builtinProducts, Product, unavailable as builtinUnavailable, PHOTOS, EXTRAS } from './data';
import { SNAP, SNAP_AT } from './sheetSnapshot';
import brandLogo from './photos/brand-logo.webp';
import { HIDDEN_IDS } from './sheetStatus';

// Sheet ID is injected before deploy. 'PENDING' means: always use bundled data.
const SHEET_ID = '1W7gT0_CBTi6GuAJ2gAoqhwGTRQU5UB7a_tiAf_4yXHk';
const CACHE_KEY = 'kvx-sheet-v1';
const FETCH_TIMEOUT = 9000;

export type SectionDef = { path: string; id: string; label: string; title: string; lead: string; benefits: string[]; note: string };
export type StoreInfo = { hours: string; payment: string; shipping: string; returns: string; price_date: string };
export type InfoCard = { t: string; d: string };
export type Faq = { q: string; a: string };
export type BundleDef = { name: string; suit: string; ids: string[]; discount: number };
export type RawBundle = { row: number; name: string; suit: string; ids: string; discount: number };
export type SiteData = {
    products: Record<string, Product[]>;
    all: Product[];
    best: Product[];
    bestReady: boolean;
    hidden?: Product[];
    sectionOf: Record<string, string>;
    byId: Map<string, Product>;
    out: Set<string>;
    catLabel: Record<string, string>;
    sections: SectionDef[];
    store: StoreInfo;
    info: InfoCard[];
    faq: Faq[];
    reviews: string[];
    bundles: BundleDef[];
    bundleRows: RawBundle[];
    live?: boolean;
};

export const BUILTIN_SECTIONS: SectionDef[] = [
    { path: '/protein', id: 'protein', label: 'بروتين', title: 'Whey Protein', lead: 'بروتين سريع الهضم من اللبن.',
      benefits: ['بيساعدك توصل لاحتياجك اليومي من البروتين بسهولة', 'مع تمارين المقاومة بيدعم بناء العضل والاستشفاء', 'مناسب بعد التمرين أو كوجبة خفيفة'],
      note: 'مش بديل للأكل الطبيعي.' },
    { path: '/isolate', id: 'isolate', label: 'أيزوليت', title: 'Isolate', lead: 'بروتين أيزوليت نقي، بروتين أعلى وكارب ودهون أقل.',
      benefits: ['أعلى نسبة بروتين في السكوب وأقل كارب ودهون من الواي العادي', 'بيتاخد بعد التمرين أو بين الوجبات لو محتاج بروتين زيادة', 'مناسب للتنشيف أو لو الواي العادي بيتقل على معدتك'],
      note: 'الفرق في السعر جاي من نسبة البروتين، مش من النتيجة.' },
    { path: '/massgainer', id: 'massgainer', label: 'ماس جينر', title: 'Mass Gainer', lead: 'سعرات عالية من بروتين وكارب لزيادة الوزن.',
      benefits: ['بيساعد اللي صعب عليه يوصل لسعراته اليومية', 'بروتين وكارب في شيك واحد بعد التمرين أو بين الوجبات', 'بيزود الوزن لو في فائض سعرات مع تمرين مقاومة'],
      note: 'الزيادة ممكن تبقى دهون لو السعرات زيادة عن اللازم.' },
    { path: '/creatine', id: 'creatine', label: 'كرياتين', title: 'Creatine', lead: 'أكتر مكمل اتدرس لزيادة القوة.',
      benefits: ['بيزود القوة والأداء في التمارين عالية الشدة', 'بيساعد على زيادة الكتلة العضلية مع التمرين', 'بيتاخد جرعة ثابتة يومياً، مش لازم وقت معين'],
      note: 'اشرب مياه كفاية.' },
    { path: '/preworkout', id: 'preworkout', label: 'بري ورك أوت', title: 'Pre-Workout', lead: 'مكمل قبل التمرين للطاقة والتركيز.',
      benefits: ['غالباً فيه كافيين بيزود التركيز والطاقة', 'بيتاخد قبل التمرين بـ 20 إلى 30 دقيقة', 'بعض المنتجات فيها سيترولين أو بيتا ألانين'],
      note: 'تحذير: حساس للكافيين؟ ابدأ بنص سكوب، وبلاش قبل النوم بـ 6 ساعات، ومش لأقل من 18 سنة.' },
    { path: '/citrulline', id: 'citrulline', label: 'سيترولين', title: 'Citrulline Malate', lead: 'حمض أميني بيتاخد قبل التمرين.',
      benefits: ['بيساعد على تقليل التعب في التمارين المتكررة', 'بيدعم تدفق الدم والأداء أثناء التمرين', 'من غير كافيين، فمناسب لو بتتجنبه'],
      note: 'التأثير بيختلف من شخص لشخص.' },
    { path: '/carb', id: 'carb', label: 'كارب', title: 'Carbs', lead: 'كربوهيدرات سريعة وبطيئة لزيادة الطاقة والسعرات.',
      benefits: ['بيمدك بطاقة قبل أو بعد التمرين', 'بيساعد في تعويض الجليكوجين بعد التمرين الشديد', 'بيسهّل عليك توصل لسعراتك لو بتزود وزن'],
      note: 'الكارب مش ضروري لكل الناس، وبيتحسب مع إجمالي سعراتك.' },
    { path: '/burner', id: 'burner', label: 'حوارق', title: 'Fat Burner', lead: 'حوارق دهون بمكونات حرارية لدعم الحرق مع الدايت.',
      benefits: ['بتدعم حرق السعرات وبتزود الطاقة والتركيز في مرحلة التنشيف', 'غالباً فيها كافيين وشاي أخضر وكايين، وبعضها سينفرين أو يوهمبين', 'بتتاخد كورس قصير 4 لـ 8 أسابيع وبعدها راحة'],
      note: 'تحذير: كافيين ومنبهات. مش مناسب لأقل من 18 سنة، ولا للحمل والرضاعة، ولو عندك ضغط أو قلب أو سكر أو غدة استشير دكتور الأول. ابدأ بجرعة صغيرة، بلاش قبل النوم بـ 6 ساعات، ومتحطهاش مع بري ورك أوت في نفس اليوم.' },
];

// مدن التوصيل (محافظة الدقهلية بس). لتفعيل مدينة: on: true وحط مناطقها في areas. fee = سعر الشحن للمدينة.
export type DeliveryCity = { name: string; on: boolean; fee: number; areas: string[] };
export const DELIVERY_CITIES: DeliveryCity[] = [
    { name: 'المنصورة', on: true, fee: 50, areas: ['توريل القديمة', 'توريل الجديدة', 'المشاية السفلية', 'المشاية العلوية', 'الجلاء والأسواق', 'الجامعة', 'مجمع المحاكم', 'سندوب', 'جديلة', 'الدراسات', 'المختلط', 'كفر البدماص', 'قولنجيل', 'مدينة الزهراء', 'مدينة السلام', 'منشية المصطفى', 'الحسينية', 'عزبة الشال', 'ميت حدر', 'تقسيم ٦ أكتوبر', 'أحمد ماهر', 'سامية الجمل', 'عبد السلام عارف', 'شارع الجيش', 'قناة السويس'] },
    ...['طلخا', 'منية النصر', 'دكرنس', 'ميت غمر', 'السنبلاوين', 'بلقاس', 'شربين', 'أجا', 'المنزلة', 'المطرية', 'بني عبيد', 'تمي الأمديد', 'الجمالية', 'ميت سلسيل', 'الكردي', 'محلة دمنة', 'نبروه', 'جمصة'].map(name => ({ name, on: false, fee: 70, areas: [] as string[] })),
];
export const ACTIVE_CITIES = DELIVERY_CITIES.filter(c => c.on && c.areas.length > 0);
export const DEFAULT_FEE = Math.min(...ACTIVE_CITIES.map(c => c.fee));
const toAr = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
export const SHIP_LINE = 'التوصيل داخل الدقهلية بس' + '. شحن مجاني على أي طلب فوق ٢٠٠٠ ج. التوصيل من يوم لـ ٣ أيام.';
export const PAY_NUMBER = '01152884715';
const PAY_ANSWER = 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش على رقم ' + PAY_NUMBER + '. بعد التحويل ابعت صورة الإيصال على واتساب.';
const ORDER_ANSWER = 'اختار المنتج، حدّد الكمية، واضغط Order Now، املأ بياناتك واختار طريقة الدفع. طلبك بيوصلنا على طول وبنكلمك على واتساب لتأكيده.';
const fixFaq = (f: { q: string; a: string }[]) => f.map(x => /التوصيل|الشحن/.test(x.q) ? { q: 'التوصيل بياخد قد إيه؟', a: SHIP_LINE } : /طرق الدفع|الدفع/.test(x.q) ? { q: x.q, a: PAY_ANSWER } : /أطلب إزاي|اطلب ازاي/.test(x.q) ? { q: x.q, a: ORDER_ANSWER } : x);
const fixInfo = (f: { t: string; d: string }[]) => f.map(x => /التوصيل|الشحن/.test(x.t) ? { t: x.t, d: SHIP_LINE } : /^الدفع/.test(x.t) ? { t: x.t, d: PAY_ANSWER } : x);

const BUILTIN_STORE: StoreInfo = {
    hours: 'مواعيد الشغل: كل يوم من 12 الظهر لـ 12 بليل',
    payment: 'الدفع: كاش عند الاستلام · انستاباي · فودافون كاش',
    shipping: 'توصيل لكل محافظات مصر، وسعره بيتحدد حسب منطقتك ونبلغك بيه على واتساب',
    returns: 'استرجاع واستبدال خلال 14 يوم',
    price_date: '1 ديسمبر 2026',
};

const BUILTIN_INFO: InfoCard[] = [
    { t: 'عن KORVEX', d: 'بنبيع مكملات أصلية بضمان 100% وبأحسن سعر نقدر نوفّره. هدفنا توصلك المنتج الصح بسعر عادل ومن غير لف.' },
    { t: 'التوصيل', d: 'بنوصّل لكل محافظات مصر. سعر التوصيل بيتحدد حسب منطقتك ونبلغك بيه على واتساب.' },
    { t: 'الدفع', d: 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش.' },
    { t: 'الاسترجاع والاستبدال', d: 'تقدر ترجّع أو تبدّل المنتج خلال 14 يوم من الاستلام.' },
];

const BUILTIN_FAQ: Faq[] = [
    { q: 'إزاي أتأكد إن المنتج أصلي؟', a: 'KORVEX بتضمن إن المنتجات أصلية 100%. لو شككت في أي منتج استلمته، كلمنا على واتساب وتقدر ترجّعه أو تبدّله خلال 14 يوم من الاستلام.' },
    { q: 'التوصيل بياخد قد إيه؟', a: 'بنوصّل لكل محافظات مصر. سعر التوصيل بيتحدد حسب منطقتك ونبلغك بيه على واتساب.' },
    { q: 'ينفع أرجّع أو أبدّل؟', a: 'أه، الاسترجاع والاستبدال خلال 14 يوم.' },
    { q: 'طرق الدفع إيه؟', a: 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش.' },
    { q: 'أطلب إزاي؟', a: 'اختار المنتج، حدّد الكمية، واضغط اطلب على واتساب. هتفتح معاك محادثة بطلبك جاهز وبنأكد معاك السعر والتوصيل.' },
];

const BUILTIN_REVIEWS: string[] = [
    'ماشاء الله المنتج اصلي ١٠٠٪ وخدمه سريعه جدا ومش اخر تعامل معاكو 🤍💪',
    'التواصل معاكو سريع والخدمه سريعه ومضمونه ميا ف الميه 🤍💪',
    'اسعاركو جامده عن السوق وحاجه وفرق جامد ❤️',
    'بجد بجد البكدجات بتاعتكو تحفه واسعارها رهيبه انتو عايزين الواحد يعمل فورمه بجد 💪',
    'براند محترم جدا وسرعه ف التوصيل واسعار رهيبه 🔥❤️',
];

const BUILTIN_BUNDLES: BundleDef[] = [
    { name: 'بكج بناء العضل', suit: 'للّي بيبني عضل وعايز الأساس الصح: بروتين يومي وكرياتين للقوة.', ids: ['protein-1', 'creatine-6'], discount: 20 },
    { name: 'بكج الطاقة والتركيز', suit: 'للّي عايز أقصى طاقة وتركيز وبامب في التمرين.', ids: ['preworkout-2', 'citrulline-4'], discount: 20 },
    { name: 'بكج زيادة الوزن', suit: 'للنحيف اللي صعب عليه يوصل لسعراته اليومية.', ids: ['massgainer-17', 'creatine-0'], discount: 20 },
];

type Row = Record<string, any>;
type Tabs = { products: Row[] | null; sections: Row[] | null; store: Row[] | null; info: Row[] | null; faq: Row[] | null; reviews: Row[] | null; bundles: Row[] | null };

const AR_DIGITS: Record<string, string> = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const num = (x: any): number | null => {
    if (x == null || x === '') return null;
    const s = String(x).replace(/[٠-٩]/g, d => AR_DIGITS[d]).replace(/[^0-9.]/g, '');
    if (!s) return null;
    const n = parseFloat(s);
    return isFinite(n) && n >= 0 ? n : null;
};
const str = (x: any): string => (x == null ? '' : String(x)).trim();
const list = (x: any): string[] => str(x).split(/[;؛]/).map(s => s.trim()).filter(Boolean);

function parseSizes(x: any): { label: string; price: number; was?: number }[] | undefined {
    const t = str(x);
    if (!t) return undefined;
    const out: { label: string; price: number; was?: number }[] = [];
    for (const part of t.split(/[;؛]/)) {
        let core = part; let wasv: number | null = null;
        const ti = part.lastIndexOf('~');
        if (ti > 0) { core = part.slice(0, ti); wasv = num(part.slice(ti + 1)); }
        const i = core.lastIndexOf('=');
        if (i < 0) continue;
        const label = core.slice(0, i).trim();
        const price = num(core.slice(i + 1));
        if (label && price != null && price > 0) {
            const o: { label: string; price: number; was?: number } = { label, price };
            if (wasv != null && wasv > price) o.was = wasv;
            out.push(o);
        }
    }
    return out.length ? out : undefined;
}

function buildSiteData(tabs: Tabs | null): SiteData {
    const prods: Record<string, Product[]> = {};
    for (const s of BUILTIN_SECTIONS) prods[s.id] = [];
    const out = new Set<string>();
    // الكتالوج المدمج بيتبني من snapshot الشيت نفسه (مش من مصفوفة الكود القديمة)
    // عشان أول رسم يطابق الشيت بالظبط: نفس المنتجات ونفس الأقسام ونفس الأسعار
    for (const id of Object.keys(SNAP)) {
        const r = SNAP[id];
        const sec = r.section && prods[r.section] ? r.section : 'protein';
        const bundled = PHOTOS[id] || brandLogo;
        const p: Product = {
            id,
            brand: r.brand || 'KORVEX',
            name: r.name || id,
            price: r.price != null && r.price > 0 ? r.price : 0,
            was: r.was != null && r.was > 0 ? r.was : null,
            photo: r.img || bundled,
            fbPhoto: bundled,
            sizes: r.sizes ? r.sizes.map(x => ({ ...x })) : undefined,
            flavors: r.flavors && r.flavors.length ? r.flavors.slice() : undefined,
            flavorPhotos: EXTRAS[id] && EXTRAS[id].flavorPhotos ? { ...EXTRAS[id].flavorPhotos } : undefined,
            desc: r.desc || undefined,
            disc: r.disc != null && r.disc > 0 ? r.disc : undefined,
            order: r.order != null ? r.order : undefined,
            best: r.best != null && r.best > 0 ? r.best : undefined,
            photos: r.photos && r.photos.length ? r.photos.slice() : undefined,
            back: r.photos && r.photos.length ? r.photos[0] : undefined,
        };
        prods[sec].push(p);
        if (r.out) out.add(id);
    }
    const hidden = new Set<string>();
    const knownSections = new Set(BUILTIN_SECTIONS.map(s => s.id));

    if (tabs && tabs.products && tabs.products.length) {
        const byIdTmp = new Map<string, { p: Product; sec: string }>();
        for (const sec of Object.keys(prods)) for (const p of prods[sec]) byIdTmp.set(p.id, { p, sec });
        for (const row of tabs.products) {
            const id = str(row.id ?? row['0']);
            if (!id) continue;
            const stockRaw = str(row.stock ?? row['9']);
            const hit = byIdTmp.get(id);
            if (hit) {
                const { p, sec } = hit;
                const name = str(row.name ?? row['3']); if (name) p.name = name;
                const brand = str(row.brand ?? row['2']); if (brand) p.brand = brand;
                const price = num(row.price ?? row['4']); if (price != null && price > 0) p.price = price;
                const oldRaw = row.old_price ?? row['5'];
                if (str(oldRaw) !== '') {
                    const op = num(oldRaw);
                    p.was = op != null && op > 0 ? op : null;
                }
                const img = str(row.image_url ?? row['6']);
                if (/^https?:\/\//i.test(img)) { p.fbPhoto = p.fbPhoto || p.photo; p.photo = img; p.flavorPhotos = undefined; }
                const bk = str(row.back ?? row['12']);
                const extra = bk.split(/[;؛\n]/).map(x => x.trim()).filter(x => /^https?:\/\//i.test(x));
                p.photos = extra.length ? extra : undefined;
                p.back = extra[0];
                const bs = num(row['الأكثر مبيعاً'] ?? row.best ?? row['15']); p.best = bs != null && bs > 0 ? bs : undefined;
                const ord = num(row['الترتيب'] ?? row.order ?? row['14']); p.order = ord != null ? ord : undefined;
                const dsc = str(row.desc ?? row['10']); if (dsc) p.desc = dsc;
                const dsc2 = num(row.discount ?? row['11']); if (dsc2 != null) p.disc = dsc2 > 0 ? dsc2 : undefined;
                const fl = row.flavors ?? row['7'];
                if (str(fl) !== '') { const l = list(fl); p.flavors = (str(fl) === '-' || str(fl) === 'بدون') ? undefined : (l.length ? l : p.flavors); }
                const sz = parseSizes(row.sizes ?? row['8']); if (sz) p.sizes = sz;
                const newSec = str(row.section ?? row['1']);
                if (newSec && knownSections.has(newSec) && newSec !== sec) {
                    prods[sec] = prods[sec].filter(x => x.id !== id);
                    prods[newSec].push(p);
                    hit.sec = newSec;
                }
            } else {
                const sec = str(row.section ?? row['1']);
                const name = str(row.name ?? row['3']);
                const price = num(row.price ?? row['4']);
                if (!knownSections.has(sec) || !name || price == null || price <= 0) continue;
                const oldP = num(row.old_price ?? row['5']);
                const img = str(row.image_url ?? row['6']);
                const p: Product = {
                    id, brand: str(row.brand ?? row['2']) || 'KORVEX', name, price,
                    was: oldP != null && oldP > 0 ? oldP : null,
                    photo: /^https?:\/\//i.test(img) ? img : brandLogo,
                    desc: str(row.desc ?? row['10']) || undefined,
                    disc: num(row.discount ?? row['11']) || undefined,
                    photos: str(row.back ?? row['12']).split(/[;؛\n]/).map(x => x.trim()).filter(x => /^https?:\/\//i.test(x)).filter(Boolean).length
                        ? str(row.back ?? row['12']).split(/[;؛\n]/).map(x => x.trim()).filter(x => /^https?:\/\//i.test(x)) : undefined,
                    order: num(row['الترتيب'] ?? row.order ?? row['14']) ?? undefined,
                    best: num(row['الأكثر مبيعاً'] ?? row.best ?? row['15']) || undefined,
                };
                const fl = list(row.flavors ?? row['7']); if (fl.length) p.flavors = fl;
                const sz = parseSizes(row.sizes ?? row['8']); if (sz) p.sizes = sz;
                prods[sec].push(p);
                byIdTmp.set(id, { p, sec });
            }
            if (/مخفي|hidden/i.test(stockRaw)) hidden.add(id);
            else if (/غير متوفر|غير متاح|نفذ/i.test(stockRaw)) { out.add(id); }
            else if (/متوفر|متاح/i.test(stockRaw)) { out.delete(id); }
        }
    }
    const hiddenRaw: Product[] = [];
    const pSec: Record<string, string> = {};
    for (const sec of Object.keys(prods)) {
        for (const p of prods[sec]) pSec[p.id] = sec;
        hiddenRaw.push(...prods[sec].filter(p => hidden.has(p.id)));
        prods[sec] = prods[sec].filter(p => !hidden.has(p.id));
    }

    // إصلاحات مؤقتة لحد ما تتعدل في الشيت: منتجات مكررة بتتشال، وماركة غلط بتتصحح
    const DROP_IDS: string[] = [];
    const FIX_BRAND: Record<string, string> = {};
    for (const sec of Object.keys(prods)) {
        prods[sec] = prods[sec].filter(p => DROP_IDS.indexOf(p.id) < 0).map(p => FIX_BRAND[p.id] ? { ...p, brand: FIX_BRAND[p.id] } : p);
    }
    const hiddenAll = hiddenRaw.filter(p => DROP_IDS.indexOf(p.id) < 0);

    let sections = BUILTIN_SECTIONS.map(s => ({ ...s, benefits: [...s.benefits] }));
    if (tabs && tabs.sections && tabs.sections.length) {
        const orderMap = new Map<string, number>();
        for (const row of tabs.sections) {
            const id = str(row.id ?? row['0']);
            const sec = sections.find(s => s.id === id);
            if (!sec) continue;
            const label = str(row.label ?? row['1']); if (label) sec.label = label;
            const title = str(row.title ?? row['2']); if (title) sec.title = title;
            const lead = str(row.lead ?? row['3']); if (lead) sec.lead = lead;
            const ben = list(row.benefits ?? row['4']); if (ben.length) sec.benefits = ben;
            const note = str(row.note ?? row['5']); if (note) sec.note = note;
            const ord = num(row.order ?? row['6']); if (ord != null) orderMap.set(id, ord);
        }
        if (orderMap.size) sections = [...sections].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    }
    // الأيزوليت يظهر بعد البروتين مباشرة
    const isoAt = sections.findIndex(s => s.id === 'isolate');
    if (isoAt > 0) {
        const [isoSec] = sections.splice(isoAt, 1);
        const pAt = sections.findIndex(s => s.id === 'protein');
        sections.splice(pAt < 0 ? 0 : pAt + 1, 0, isoSec);
    }

    const store = { ...BUILTIN_STORE };
    if (tabs && tabs.store) {
        for (const row of tabs.store) {
            const k = str(row.key ?? row['0']);
            const v = str(row.value ?? row['1']);
            if (k && v && k in store) (store as any)[k] = v;
        }
    }

    const info: InfoCard[] = [];
    if (tabs && tabs.info) for (const row of tabs.info) {
        const t = str(row.title ?? row['0']); const d = str(row.text ?? row['1']);
        if (t && d) info.push({ t, d });
    }
    const faq: Faq[] = [];
    if (tabs && tabs.faq) for (const row of tabs.faq) {
        const q = str(row.question ?? row['0']); const a = str(row.answer ?? row['1']);
        if (q && a) faq.push({ q, a });
    }
    const reviews: string[] = [];
    if (tabs && tabs.reviews) for (const row of tabs.reviews) {
        const r = str(row.review ?? row['0']); if (r) reviews.push(r);
    }

    // ملاحظة: القسم بيجي من الشيت نفسه (عمود «القسم») — مفيش نقل تلقائي بالاسم

    const all: Product[] = sections.flatMap(s => prods[s.id] || []);
    const best: Product[] = all.filter(p => p.best != null).sort((a, b) => (a.best as number) - (b.best as number));
    // bestReady: عمود «الأكثر مبيعاً» موجود في الشيت فعلاً (حتى لو فاضي) — بيفرق عن «لسه ما اتعملش تهيئة»
    const bestReady = !!(tabs && tabs.products && tabs.products.length && tabs.products.some(r => r['15'] !== undefined || r['الأكثر مبيعاً'] !== undefined));
    const byId = new Map(all.map(p => [p.id, p]));
    const catLabel: Record<string, string> = {};
    for (const s of sections) for (const p of prods[s.id] || []) catLabel[p.id] = s.label + ' ' + s.title;

    const bundles: BundleDef[] = [];
    const bundleRows: RawBundle[] = [];
    if (tabs && tabs.bundles) for (let bi = 0; bi < tabs.bundles.length; bi++) {
        const row = tabs.bundles[bi];
        const name = str(row.name ?? row['0']);
        const suit = str(row.suit ?? row['1']);
        const rawIds = list(row.product_ids ?? row['2']);
        const dd = num(row.discount ?? row['3']);
        const disc = dd != null && dd > 0 && dd < 90 ? dd : 20;
        if (name) bundleRows.push({ row: bi + 2, name, suit, ids: rawIds.join(';'), discount: disc });
        const ids = rawIds.filter(id => byId.has(id));
        if (name && ids.length) bundles.push({ name, suit, ids, discount: disc });
    }

    return {
        products: prods, all, best, bestReady, byId, out, catLabel, sections, hidden: hiddenAll, sectionOf: pSec, store: { ...store, shipping: SHIP_LINE },
        bundleRows,
        info: fixInfo(info.length ? info : BUILTIN_INFO),
        faq: fixFaq(faq.length ? faq : BUILTIN_FAQ),
        reviews: reviews.length ? reviews : BUILTIN_REVIEWS,
        bundles: bundles.length ? bundles : BUILTIN_BUNDLES,
    };
}

const _BUILTIN_FULL: SiteData = buildSiteData(null);
// كل المنتجات المدمجة (بما فيها المخفي) — بيستخدمها prerender عشان يعمل صفحة لكل منتج
export const BUILTIN_RAW: Product[] = _BUILTIN_FULL.all;
// اللي بيظهر فعلاً: المنتجات المخفية في الشيت وقت البناء متبقاش في الكتالوج المدمج
export const BUILTIN: SiteData = (() => {
    const hid = new Set(HIDDEN_IDS);
    const prods: Record<string, Product[]> = {};
    for (const k of Object.keys(_BUILTIN_FULL.products)) prods[k] = _BUILTIN_FULL.products[k].filter(p => !hid.has(p.id));
    const all = Object.keys(prods).reduce((a: Product[], k) => a.concat(prods[k]), []);
    return {
        ..._BUILTIN_FULL, products: prods, all,
        byId: new Map(all.map(p => [p.id, p])),
        best: _BUILTIN_FULL.best.filter(p => !hid.has(p.id)),
        hidden: _BUILTIN_FULL.all.filter(p => hid.has(p.id)),
    };
})();

// ---- gviz JSONP loading (works cross-origin, no publish-to-web needed) ----
let counter = 0;
function fetchTab(tab: string): Promise<Row[] | null> {
    return new Promise(resolve => {
        const name = '__kvxSheet' + (++counter);
        const w = window as any;
        let done = false;
        const s = document.createElement('script');
        const finish = (rows: Row[] | null) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            try { delete w[name]; } catch { w[name] = undefined; }
            s.remove();
            resolve(rows);
        };
        const timer = setTimeout(() => finish(null), FETCH_TIMEOUT);
        w[name] = (json: any) => {
            try {
                const cols = (json.table.cols || []).map((c: any) => str(c && c.label));
                const rows = (json.table.rows || []).map((r: any) => {
                    const o: Row = {};
                    for (let i = 0; i < cols.length; i++) o[String(i)] = '';
                    (r.c || []).forEach((cell: any, i: number) => {
                        const v = cell ? (cell.f != null ? cell.f : cell.v) : '';
                        o[cols[i] || String(i)] = v;
                        o[String(i)] = v;
                    });
                    return o;
                });
                finish(rows);
            } catch { finish(null); }
        };
        s.src = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/gviz/tq?tqx=out:json;responseHandler:' + name + '&headers=1&sheet=' + encodeURIComponent(tab);
        s.onerror = () => finish(null);
        document.head.appendChild(s);
    });
}

function readCache(): Tabs | null {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const j = JSON.parse(raw);
        return j && j.tabs ? j.tabs : null;
    } catch { return null; }
}

export async function loadSiteData(): Promise<SiteData> {
    if (SHEET_ID === 'PENDING' || typeof window === 'undefined') return BUILTIN;
    const names: (keyof Tabs)[] = ['products', 'sections', 'store', 'info', 'faq', 'reviews', 'bundles'];
    const arTabs: Record<keyof Tabs, string> = {
        products: 'المنتجات', sections: 'الأقسام', store: 'المتجر', info: 'معلومات الطلب',
        faq: 'الأسئلة الشائعة', reviews: 'آراء العملاء', bundles: 'البكجات',
    };
    const cached = readCache();
    const results = await Promise.all(names.map(n => fetchTab(arTabs[n])));
    const tabs: Tabs = { products: null, sections: null, store: null, info: null, faq: null, reviews: null, bundles: null };
    let anyFresh = false;
    names.forEach((n, i) => {
        const fresh = results[i];
        if (fresh && fresh.length) { (tabs as any)[n] = fresh; anyFresh = true; }
        else if (cached && (cached as any)[n]) (tabs as any)[n] = (cached as any)[n];
    });
    if (anyFresh) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), tabs })); } catch { /* ignore */ }
    }
    if (!anyFresh && !cached) return { ...BUILTIN, live: false };
    return { ...buildSiteData(tabs), live: true };
}

