import { products as builtinProducts, Product, unavailable as builtinUnavailable, PHOTOS, EXTRAS } from './data';
import { SNAP, SNAP_AT } from './sheetSnapshot';
import { STATIC_SECTIONS, STATIC_INFO, STATIC_FAQ, STATIC_REVIEWS, STATIC_OFFERS } from './sheetStatic';
import { PRICE_DATE } from './priceDate';
import brandLogo from './photos/brand-logo.webp';
import { SHEET_PHOTO, SHEET_PHOTO_S } from './sheetPhotos';
import { SHEET_SIZE_PHOTO } from './sizePhotos';
import { HIDDEN_IDS } from './sheetStatus';
import verifiedFront0 from './photos/protein-15-verified-front.webp';
import verifiedFront1 from './photos/massgainer-8-verified-front.webp';
import verifiedFront2 from './photos/protein-19-verified-front.webp';
import verifiedFront3 from './photos/protein-21-verified-front.webp';
import verifiedFront4 from './photos/protein-9-front.webp';
import verifiedFront5 from './photos/massgainer-18-front.webp';
import verifiedFront6 from './photos/massgainer-10-front.webp';

const VERIFIED_FRONT: Record<string, { url: string; asset: string }> = {
    "protein-15": { url: "https://lh3.googleusercontent.com/d/10GU4G2lM4EKUakgh1hIsX9njDzDpMtgu", asset: verifiedFront0 },
    "massgainer-8": { url: "https://lh3.googleusercontent.com/d/1eCXZtufgIdoPJG_dEJqa-chLKcf4-Wpb", asset: verifiedFront1 },
    "protein-19": { url: "https://lh3.googleusercontent.com/d/1RIRhCG8oXLbzOpXAxCM96xVSIuHikTnG", asset: verifiedFront2 },
    "protein-21": { url: "https://lh3.googleusercontent.com/d/1TDCiWyU7-PfljMqpLxhgcn7zE-2Q0h4f", asset: verifiedFront3 },
    "protein-9": { url: "https://lh3.googleusercontent.com/d/17rinWf1ggD4N2bwWavu0WXbFwvSAF4q_", asset: verifiedFront4 },
    "massgainer-18": { url: "https://lh3.googleusercontent.com/d/1zKaq9bA-DvD_6JBI2TrP9AlfcwvoL5S7", asset: verifiedFront5 },
    "massgainer-10": { url: "https://lh3.googleusercontent.com/d/1ehtghX5kJ0vqWSQtBs9eWf-goq8_xVo9", asset: verifiedFront6 },
};


// Sheet ID is injected before deploy. 'PENDING' means: always use bundled data.
const SHEET_ID = '1W7gT0_CBTi6GuAJ2gAoqhwGTRQU5UB7a_tiAf_4yXHk';
const CACHE_KEY = 'kvx-sheet-v1';
const FETCH_TIMEOUT = 9000;

export type SectionDef = { path: string; id: string; label: string; title: string; lead: string; benefits: string[]; note: string };
export type StoreInfo = { hours: string; payment: string; shipping: string; returns: string; price_date: string };
export type InfoCard = { t: string; d: string };
export type Faq = { q: string; a: string };
export type BundleDef = { name: string; suit: string; ids: string[]; discount: number };
// العروض: بتتقرا من تاب «العروض» في الشيت، ومحدودة بتاريخ النهاية
export type OfferRow = { id: string; old: number | null; price: number; order: number | null };
export const OFFER_UNTIL_ISO = '2027-01-03T23:59:59+02:00';
export const OFFER_UNTIL = new Date(OFFER_UNTIL_ISO).getTime();
export const offersLive = (n: number, now = Date.now()) => n > 0 && now <= OFFER_UNTIL;
export type RawBundle = { row: number; name: string; suit: string; ids: string; discount: number };
export type RatingItem = { stars: number; text: string; name: string; at: string };
export type Rating = { avg: number; count: number; items: RatingItem[] };
export type RatingsMap = Record<string, Rating>;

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
    ratings: RatingsMap;
    bundles: BundleDef[];
    bundleRows: RawBundle[];
    offers: OfferRow[];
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
// محافظات مصر الـ٢٧ — الدقهلية الأولانية (هي الأساس)، وباقي المحافظات وراها.
export const DAKAHLIA = 'الدقهلية';
export const FEE_DAKAHLIA = 50;
export const FEE_OTHER_GOV = 100;
export const GOVERNORATES: string[] = [DAKAHLIA, 'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'البحيرة', 'المنوفية', 'الغربية', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح'];
export const govFee = (gov: string) => (gov === DAKAHLIA ? FEE_DAKAHLIA : FEE_OTHER_GOV);
export const DEFAULT_FEE = Math.min(...ACTIVE_CITIES.map(c => c.fee));
const toAr = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
export const HOURS_LINE = 'متاح ٢٤ ساعة لاستقبال الطلبات — الجمعة إجازة';
// ٢٤-١٢-٢٠٢٦ (الكابتن): الدفع المسبق بقى عليه خصم ٥٠٪ على الشحن بدل شحن مجاني
export const PREPAID_SHIP_OFF = 0.5;
// شحن الدفع المسبق = نص سعر الشحن (الدقهلية ٢٥ ج، باقي المحافظات ٣٧.٥ ج)
export const prepaidFee = (gov: string) => Math.round(govFee(gov) * (1 - PREPAID_SHIP_OFF) * 100) / 100;
export const SHIP_FREE_2000 = 'شحن مجاني فوق ٢٠٠٠ ج';
export const SHIP_PREPAID = 'خصم ٥٠٪ على الشحن مع الدفع المسبق';
// سطر سعر الشحن — مبني على الأرقام الفعلية فوق، فأي تغيير فيها بيمشي لوحده على الموقع
export const FREE_SHIP_OVER = 2000;
export const FEE_LO = Math.min(FEE_DAKAHLIA, FEE_OTHER_GOV);
export const FEE_HI = Math.max(FEE_DAKAHLIA, FEE_OTHER_GOV);
export const SHIP_RULE = FEE_LO === FEE_HI
    ? `الشحن ${FEE_HI}\u00a0ج لكل المحافظات، ومجاني فوق ${FREE_SHIP_OVER}\u00a0ج · ${SHIP_PREPAID}.`
    : `الشحن ${FEE_OTHER_GOV}\u00a0ج لباقي المحافظات، و${FEE_DAKAHLIA}\u00a0ج للدقهلية، ومجاني فوق ${FREE_SHIP_OVER}\u00a0ج · ${SHIP_PREPAID}.`;
// السطر الموحّد اللي بيظهر في التشيك أوت ومعلومات الطلب والأسئلة الشائعة — بيحمل نفس الأرقام
export const SHIP_LINE = 'التوصيل لكل محافظات مصر. ' + SHIP_RULE + ' التوصيل من يوم لـ ٣ أيام.';
export const PAY_NUMBER = '01152884715';
const PAY_ANSWER = 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش على رقم ' + PAY_NUMBER + '. بعد التحويل ابعت صورة الإيصال على واتساب.';
const ORDER_ANSWER = 'اختار المنتج، حدّد الكمية، واضغط Order Now، املأ بياناتك واختار طريقة الدفع. طلبك بيوصلنا على طول وبنكلمك على واتساب لتأكيده.';
const fixFaq = (f: { q: string; a: string }[]) => f.map(x => /التوصيل|الشحن/.test(x.q) ? { q: 'التوصيل بياخد قد إيه؟', a: SHIP_LINE } : /طرق الدفع|الدفع/.test(x.q) ? { q: x.q, a: PAY_ANSWER } : /أطلب إزاي|اطلب ازاي/.test(x.q) ? { q: x.q, a: ORDER_ANSWER } : x);
const fixInfo = (f: { t: string; d: string }[]) => f.map(x => /التوصيل|الشحن/.test(x.t) ? { t: x.t, d: SHIP_LINE } : /^الدفع/.test(x.t) ? { t: x.t, d: PAY_ANSWER } : x);

const BUILTIN_STORE: StoreInfo = {
    hours: HOURS_LINE,
    payment: 'الدفع: كاش عند الاستلام · انستاباي · فودافون كاش',
    shipping: 'توصيل لكل محافظات مصر، وسعره بيتحدد حسب منطقتك ونبلغك بيه على واتساب',
    returns: 'استرجاع واستبدال خلال 14 يوم',
    price_date: PRICE_DATE,
};

const BUILTIN_INFO: InfoCard[] = STATIC_INFO.length ? STATIC_INFO : [
    { t: 'عن KORVEX', d: 'بنبيع مكملات أصلية بضمان 100% وبأحسن سعر نقدر نوفّره. هدفنا توصلك المنتج الصح بسعر عادل ومن غير لف.' },
    { t: 'التوصيل', d: 'بنوصّل لكل محافظات مصر. سعر التوصيل بيتحدد حسب منطقتك ونبلغك بيه على واتساب.' },
    { t: 'الدفع', d: 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش.' },
    { t: 'الاسترجاع والاستبدال', d: 'تقدر ترجّع أو تبدّل المنتج خلال 14 يوم من الاستلام.' },
];

const BUILTIN_FAQ: Faq[] = STATIC_FAQ.length ? STATIC_FAQ : [
    { q: 'إزاي أتأكد إن المنتج أصلي؟', a: 'KORVEX بتضمن إن المنتجات أصلية 100%. لو شككت في أي منتج استلمته، كلمنا على واتساب وتقدر ترجّعه أو تبدّله خلال 14 يوم من الاستلام.' },
    { q: 'التوصيل بياخد قد إيه؟', a: 'بنوصّل لكل محافظات مصر. سعر التوصيل بيتحدد حسب منطقتك ونبلغك بيه على واتساب.' },
    { q: 'ينفع أرجّع أو أبدّل؟', a: 'أه، الاسترجاع والاستبدال خلال 14 يوم.' },
    { q: 'طرق الدفع إيه؟', a: 'كاش عند الاستلام، أو انستاباي، أو فودافون كاش.' },
    { q: 'أطلب إزاي؟', a: 'اختار المنتج، حدّد الكمية، واضغط اطلب على واتساب. هتفتح معاك محادثة بطلبك جاهز وبنأكد معاك السعر والتوصيل.' },
];

const BUILTIN_REVIEWS: string[] = STATIC_REVIEWS.length ? STATIC_REVIEWS : [
    'ماشاء الله المنتج اصلي ١٠٠٪ وخدمه سريعه جدا ومش اخر تعامل معاكو 🤍💪',
    'التواصل معاكو سريع والخدمه سريعه ومضمونه ميا ف الميه 🤍💪',
    'اسعاركو جامده عن السوق وحاجه وفرق جامد ❤️',
    'بجد بجد البكدجات بتاعتكو تحفه واسعارها رهيبه انتو عايزين الواحد يعمل فورمه بجد 💪',
    'براند محترم جدا وسرعه ف التوصيل واسعار رهيبه 🔥❤️',
];

const BUILTIN_BUNDLES: BundleDef[] = [
    { name: 'بكج التنشيف', suit: 'للّي داخل تنشيف: حارق Lipo-6 مع بروتين يومي يحافظ على عضلتك وانت بتنزل في الوزن.', ids: ['lipo6-black-uc', 'protein-9'], discount: 12 },
    { name: 'بكج القوة', suit: 'أيزوليت سريع الامتصاص مع كرياتين، للّي عايز يزوّد أوزانه في التمرين ويكمّل للأخر.', ids: ['novogen-isolate-2kg', 'creatine-19'], discount: 10 },
    { name: 'بكج البامب', suit: 'بري ورك أوت قوي مع سيترولين: طاقة وبامب وتركيز من أول سِت.', ids: ['preworkout-3', 'citrulline-1'], discount: 10 },
    { name: 'بكج التضخيم', suit: 'للّي عايز يزيد وزنه بأقل تكلفة: ماس جينر ٦ كيلو مع كرياتين للقوة.', ids: ['massgainer-19', 'creatine-2'], discount: 10 },
];

type Row = Record<string, any>;
export type Tabs = { products: Row[] | null; sections: Row[] | null; store: Row[] | null; info: Row[] | null; faq: Row[] | null; reviews: Row[] | null; bundles: Row[] | null; ratings: Row[] | null };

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

function parseSizes(x: any): { label: string; price: number; was?: number; img?: string }[] | undefined {
    const t = str(x);
    if (!t) return undefined;
    const out: { label: string; price: number; was?: number; img?: string }[] = [];
    for (const part of t.split(/[;؛]/)) {
        let core = part; let wasv: number | null = null; let url: string | null = null;
        // صورة الحجم: آخر الحجم بعد | — مثال: "1.5 كجم=2200|https://…"
        const pi = core.indexOf('|');
        if (pi > 0) { url = core.slice(pi + 1).trim(); core = core.slice(0, pi); }
        const ti = core.lastIndexOf('~');
        if (ti > 0) { wasv = num(core.slice(ti + 1)); core = core.slice(0, ti); }
        const i = core.lastIndexOf('=');
        if (i < 0) continue;
        const label = core.slice(0, i).trim();
        const price = num(core.slice(i + 1));
        if (label && price != null && price > 0) {
            const o: { label: string; price: number; was?: number; img?: string } = { label, price };
            if (wasv != null && wasv > price) o.was = wasv;
            if (url && /^https?:\/\//i.test(url)) o.img = url;
            out.push(o);
        }
    }
    return out.length ? out : undefined;
}

// كروت الأحجام المولّدة وقت البناء (sizecards.mjs) — لو مفيش، الحجم بيرجع للصورة الحالية زي الأول
function withSizePhotos(id: string, sizes: any) {
    if (!sizes || !sizes.length) return sizes;
    return sizes.map((x: any, i: number) => {
        const ph = SHEET_SIZE_PHOTO[id + ':' + i];
        return ph ? { ...x, photo: ph.big, photoSm: ph.small } : x;
    });
}

// بند ٣١: صفوف الأقسام بتتطبق من نسخة البناء الأول وبعدها من الشيت الحيّ (لو موجود)
function applySectionRows(base: SectionDef[], rows: Row[]): SectionDef[] {
    const out = base.map(s => ({ ...s, benefits: [...s.benefits] }));
    const orderMap = new Map<string, number>();
    for (const row of rows) {
        const id = str(row.id ?? row['0']);
        const sec = out.find(s => s.id === id);
        if (!sec) continue;
        const label = str(row.label ?? row['1']); if (label) sec.label = label;
        const title = str(row.title ?? row['2']); if (title) sec.title = title;
        const lead = str(row.lead ?? row['3']); if (lead) sec.lead = lead;
        const ben = list(row.benefits ?? row['4']); if (ben.length) sec.benefits = ben;
        const note = str(row.note ?? row['5']); if (note) sec.note = note;
        const ord = num(row.order ?? row['6']); if (ord != null) orderMap.set(id, ord);
    }
    if (orderMap.size) out.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    return out;
}
const staticSectionRows = (): Row[] => STATIC_SECTIONS.map(x => ({ id: x.id, label: x.label, title: x.title, lead: x.lead, benefits: (x.benefits || []).join(';'), note: x.note, order: String(x.order ?? '') }));

function buildSiteData(tabs: Tabs | null): SiteData {
    const prods: Record<string, Product[]> = {};
    for (const s of BUILTIN_SECTIONS) prods[s.id] = [];
    const out = new Set<string>();
    // الكتالوج المدمج بيتبني من snapshot الشيت نفسه (مش من مصفوفة الكود القديمة)
    // عشان أول رسم يطابق الشيت بالظبط: نفس المنتجات ونفس الأقسام ونفس الأسعار
    for (const id of Object.keys(SNAP)) {
        const r = SNAP[id];
        const sec = r.section && prods[r.section] ? r.section : 'protein';
        const preferred = VERIFIED_FRONT[id];
        const matching = preferred && r.img === preferred.url;
        const bundled = preferred?.asset || PHOTOS[id] || brandLogo;
        const p: Product = {
            id,
            brand: r.brand || 'KORVEX',
            name: r.name || id,
            price: r.price != null && r.price > 0 ? r.price : 0,
            was: r.was != null && r.was > 0 ? r.was : null,
            photo: matching ? preferred.asset : (SHEET_PHOTO[id] || r.img || bundled),
            fbPhoto: SHEET_PHOTO[id] || bundled,
            photoSm: SHEET_PHOTO_S[id],
            sizes: r.sizes ? withSizePhotos(id, r.sizes.map(x => ({ ...x }))) : undefined,
            flavors: r.flavors && r.flavors.length ? r.flavors.slice() : undefined,
            flavorPhotos: !matching && EXTRAS[id] && EXTRAS[id].flavorPhotos ? { ...EXTRAS[id].flavorPhotos } : undefined,
            desc: r.desc || undefined,
            disc: r.disc != null && r.disc > 0 ? r.disc : undefined,
            order: r.order != null ? r.order : undefined,
            best: r.best != null && r.best > 0 ? r.best : undefined,
            photos: r.photos && r.photos.length ? r.photos.slice() : (EXTRAS[id] && EXTRAS[id].back ? [EXTRAS[id].back!] : undefined),
            back: r.photos && r.photos.length ? r.photos[0] : (EXTRAS[id] && EXTRAS[id].back ? EXTRAS[id].back : undefined),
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
                if (/^https?:\/\//i.test(img)) { p.fbPhoto = SHEET_PHOTO[id] || p.fbPhoto || p.photo; p.photo = SHEET_PHOTO[id] || (VERIFIED_FRONT[id]?.url === img ? VERIFIED_FRONT[id].asset : img); p.flavorPhotos = undefined; }
                const bk = str(row.back ?? row['12']);
                const extra = bk.split(/[;؛\n]/).map(x => x.trim()).filter(x => /^https?:\/\//i.test(x));
                if (extra.length) { p.photos = extra; p.back = extra[0]; }
                const bs = num(row['الأكثر مبيعاً'] ?? row.best ?? row['15']); p.best = bs != null && bs > 0 ? bs : undefined;
                const ord = num(row['الترتيب'] ?? row.order ?? row['14']); p.order = ord != null ? ord : undefined;
                const dsc = str(row.desc ?? row['10']); if (dsc) p.desc = dsc;
                const dsc2 = num(row.discount ?? row['11']); if (dsc2 != null) p.disc = dsc2 > 0 ? dsc2 : undefined;
                const fl = row.flavors ?? row['7'];
                if (str(fl) !== '') { const l = list(fl); p.flavors = (str(fl) === '-' || str(fl) === 'بدون') ? undefined : (l.length ? l : p.flavors); }
                const sz = parseSizes(row.sizes ?? row['8']); if (sz) p.sizes = withSizePhotos(id, sz);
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
                const sz = parseSizes(row.sizes ?? row['8']); if (sz) p.sizes = withSizePhotos(id, sz);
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
    // منتجات اتشالت من الموقع بقرار من صاحب المتجر (لسه موجودة في الشيت)
    // carb-16 (Star Labs Carbo Pro) — اتشال 2026-12-15 بطلب الكابتن
    // creatine-16 (NPP Creatine Monohydrate) — اتشال 2026-12-15 بطلب الكابتن
    // carb-10 (NPP Nutra Carb) — اتشال 2026-12-15 بطلب الكابتن
    // carb-17 (Fox Nutrition Carbo Pure) — اتشال 2026-12-15 بطلب الكابتن
    // carb-19 (Yava Labs Cream of Rice) — اتشال 2026-12-15 بطلب الكابتن
    const DROP_IDS: string[] = ['carb-16', 'creatine-16', 'carb-10', 'carb-17', 'carb-19'];
    const FIX_BRAND: Record<string, string> = {};
    // carb-5 (Carbo Seed) — الكابتن طلب تعديل الجرعات لـ50 في الاسم 2026-12-15
    const FIX_NAME: Record<string, string> = { 'carb-5': 'Carbo Seed 1.5kg, 50 servings', 'protein-17': 'Whey 900g, 30 servings' };
    for (const sec of Object.keys(prods)) {
        prods[sec] = prods[sec].filter(p => DROP_IDS.indexOf(p.id) < 0).map(p => {
            let q = p;
            if (FIX_BRAND[q.id]) q = { ...q, brand: FIX_BRAND[q.id] };
            if (FIX_NAME[q.id]) q = { ...q, name: FIX_NAME[q.id] };
            return q;
        });
    }
    const hiddenAll = hiddenRaw.filter(p => DROP_IDS.indexOf(p.id) < 0);

    let sections = applySectionRows(BUILTIN_SECTIONS, staticSectionRows());
    if (tabs && tabs.sections && tabs.sections.length) sections = applySectionRows(sections, tabs.sections);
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

    // تقييمات المنتجات: بس اللي «موافق» عليها، ومفيش أي رقم أو نجوم من عندنا
    const ratings: RatingsMap = {};
    const knownIds = new Set<string>();
    for (const k of Object.keys(prods)) for (const p of prods[k]) knownIds.add(p.id);
    if (tabs && tabs.ratings) {
        const acc: Record<string, { sum: number; items: RatingItem[] }> = {};
        for (const row of tabs.ratings) {
            const pid = str(row['المنتج'] ?? row.product ?? row['2']);
            const starsRaw = str(row['النجوم'] ?? row.stars ?? row['4']);
            const okRaw = str(row['موافق'] ?? row.approved ?? row['6']).toLowerCase();
            const approved = ['نعم', 'موافق', 'yes', 'true', '1', '✓', 'تم'].indexOf(okRaw) >= 0;
            const stars = Number(starsRaw.replace(/[^0-9.]/g, ''));
            if (!pid || !approved || !(stars >= 1 && stars <= 5)) continue;
            if (!knownIds.has(pid)) continue;
            const a = acc[pid] || (acc[pid] = { sum: 0, items: [] });
            a.sum += stars;
            a.items.push({ stars, text: str(row['التعليق'] ?? row.text ?? row['5']), name: str(row['الاسم'] ?? row.name ?? row['3']), at: str(row['التاريخ'] ?? row.date ?? row['0']) });
        }
        for (const pid of Object.keys(acc)) {
            const a = acc[pid];
            const count = a.items.length;
            if (!count) continue;
            ratings[pid] = { avg: Math.round((a.sum / count) * 10) / 10, count, items: a.items };
        }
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
        const bHidden = /مخفي|hidden/i.test(str(row.status ?? row['الحالة'] ?? row['4']));
        if (name) bundleRows.push({ row: bi + 2, name, suit, ids: rawIds.join(';'), discount: disc });
        const ids = rawIds.filter(id => byId.has(id));
        if (name && ids.length && !bHidden) bundles.push({ name, suit, ids, discount: disc });
    }

    // ── العروض: تاب «العروض» — بنطبّق سعر العرض على المنتج، والسعر القديم بيتحفظ للعرض المشطوب ──
    const offers: OfferRow[] = [];
    {
        const rows = (STATIC_OFFERS || []).filter(o => o && o.id && !o.hidden && o.price > 0);
        for (const o of rows) {
            const p = byId.get(o.id);
            if (!p) continue;
            const base = p.price > 0 ? p.price : null;
            const oldPrice = o.old != null && o.old > o.price ? o.old : (base != null && base > o.price ? base : null);
            if (oldPrice == null) continue;
            // سعر المنتج في الشيت بيفضل زي ما هو (السعر العادي)، وسعر العرض بيتخزن لوحده
            // عشان يظهر في قسم العروض بس، والسلة بتاخد سعر العرض وقت الإضافة من الكارت
            p.offer = { old: oldPrice, price: o.price };
            offers.push({ id: o.id, old: oldPrice, price: o.price, order: o.order ?? null });
        }
        offers.sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
    }

    // تصحيح من الكابتن (2026-12-15): الملصق وصفحة الموزع بيقولوا 60 سكوب، والحصة 6 سكوبات (300 جم) = 10 حصص،
    // والشيت لسه مكتوب فيه «60 servings». الشرط بيتحقق من الاسم الحالي، فلو الشيت اتعدّل التصحيح ده بيسكت لوحده.
    for (const s of Object.keys(prods)) for (const p of prods[s]) {
        if (p.id === 'massgainer-10' && /60\s*servings/i.test(p.name)) p.name = p.name.replace(/60\s*servings/i, '10 servings');
    }

    // الكابتن (22-12-2026): منتج واحد بس بيتشال منه خيار النكهة — Red Rex Monohydrate 300g (creatine-4)
    // لأن الكرياتين مونوهيدرات بتاعه مش منكّه والشيت كان مكتوب فيه Orange;Mango.
    // أي منتج تاني بيفضل بنكهاته زي ما هي في الشيت.
    const FORCE_PLAIN = new Set(['creatine-4']);
    for (const sec of Object.keys(prods)) for (const p of prods[sec]) {
        if (FORCE_PLAIN.has(p.id)) { p.flavors = undefined; p.flavorPhotos = undefined; }
    }

    return {
        products: prods, all, best, bestReady, byId, out, catLabel, sections, hidden: hiddenAll, sectionOf: pSec, store: { ...store, shipping: SHIP_LINE, price_date: PRICE_DATE, hours: HOURS_LINE },
        bundleRows, offers,
        info: fixInfo(info.length ? info : BUILTIN_INFO),
        faq: fixFaq(faq.length ? faq : BUILTIN_FAQ),
        reviews: reviews.length ? reviews : BUILTIN_REVIEWS,
        ratings,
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

// بعد أي تعديل من لوحة التحكم بنمسح كاش الشيت المحلي،
// عشان أول ريفريش بعد الحفظ يجيب البيانات الجديدة على طول (الكاش كان ١٠ دقايق).
export function clearSheetCache() {
    try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
}

function readCache(): { ts: number; tabs: Tabs } | null {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const j = JSON.parse(raw);
        return j && j.tabs ? { ts: Number(j.ts) || 0, tabs: j.tabs as Tabs } : null;
    } catch { return null; }
}

// بند ١٨: الكاش بيفضل صالح ١٠ دقايق — الزيارة التانية مش بتستنى الشيت خالص
const CACHE_TTL = 10 * 60 * 1000;

export async function loadSiteData(opts?: { only?: string[] }): Promise<SiteData> {
    if (SHEET_ID === 'PENDING' || typeof window === 'undefined') return BUILTIN;
    const all: (keyof Tabs)[] = ['products', 'sections', 'store', 'info', 'faq', 'reviews', 'bundles', 'ratings'];
    const names = opts && opts.only && opts.only.length ? all.filter(n => opts.only!.indexOf(n) >= 0) : all;
    const arTabs: Record<keyof Tabs, string> = {
        products: 'المنتجات', sections: 'الأقسام', store: 'المتجر', info: 'معلومات الطلب',
        faq: 'الأسئلة الشائعة', reviews: 'آراء العملاء', bundles: 'البكجات', ratings: 'التقييمات',
    };
    const cached = readCache();
    // كاش طازج: من غير أي طلب للشيت
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
        const c = cached.tabs as any;
        const haveAll = names.every(n => Object.prototype.hasOwnProperty.call(c, n));
        if (haveAll && c.products && c.products.length) return { ...buildSiteData(cached.tabs), live: true };
    }
    const results = await Promise.all(names.map(n => fetchTab(arTabs[n])));
    const tabs: Tabs = { products: null, sections: null, store: null, info: null, faq: null, reviews: null, bundles: null, ratings: null };
    let anyFresh = false;
    names.forEach((n, i) => {
        const fresh = results[i];
        if (fresh && fresh.length) { (tabs as any)[n] = fresh; anyFresh = true; }
        else if (cached && (cached.tabs as any)[n]) (tabs as any)[n] = (cached.tabs as any)[n];
    });
    if (anyFresh) {
        // بنحفظ الاتحاد (الكاش القديم + الجديد) عشان أي صفحة تانية تلاقي كل التابات
        const merged: any = { ...(cached ? cached.tabs : {}) };
        names.forEach(n => { merged[n] = (tabs as any)[n] !== undefined ? (tabs as any)[n] : null; });
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), tabs: merged })); } catch { /* ignore */ }
    }
    if (!anyFresh && !cached) return { ...BUILTIN, live: false };
    return { ...buildSiteData(tabs), live: true };
}

