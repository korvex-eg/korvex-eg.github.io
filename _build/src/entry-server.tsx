import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';
import { products } from './data';
import { BUILTIN_SECTIONS, BUILTIN_RAW, OFFER_UNTIL } from './sheet';
import { STATIC_OFFERS } from './sheetStatic';
import { HIDDEN_IDS, OUT_IDS } from './sheetStatus';

export type RouteMeta = { path: string; title: string; desc: string; noindex?: boolean; inSitemap?: boolean; noCanon?: boolean };

// منتجات مخفية أو خلصت من الشيت وقت البناء — السايت ماب والصفحة بيتحدّدوا منها
const HID = new Set(HIDDEN_IDS);
const OUT = new Set(OUT_IDS);

const ALL: any[] = BUILTIN_RAW as any[];
const SECOF: Record<string, string> = {};
for (const k of Object.keys(products)) for (const p of (products[k as keyof typeof products] as any[])) if (p && p.id && !SECOF[p.id]) SECOF[p.id] = k;
const ORIGIN = 'https://korvex-eg.github.io';
const SECLAB: Record<string, string> = {};
for (const s of BUILTIN_SECTIONS) SECLAB[s.path.replace(/^\//, '')] = s.label;

// بيانات منظّمة (schema.org) — جوجل بيقراها عشان يفهم الصفحة والمنتج
export function jsonld(url: string): string {
  if (url === '/' || url === '') {
    return JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Organization', name: 'KORVEX',
      alternateName: 'كورفكس', url: ORIGIN + '/', areaServed: 'EG',
      description: 'مكملات رياضية أصلية في مصر: بروتين، كرياتين، ماس جينر، بري ورك أوت. توصيل لكل محافظات مصر.',
    });
  }
  const m = url.match(/^\/p\/([^/]+)/);
  if (!m) return '';
  const id = decodeURIComponent(m[1]);
  if (HID.has(id)) return '';
  const p = ALL.find((x: any) => x && x.id === id);
  if (!p) return '';
  const price = Number(p.price) || 0;
  const img = String(p.photo || '');
  const imgUrl = /^https?:\/\//i.test(img) ? img : (img.startsWith('/') ? ORIGIN + img : '');
  const sec = SECOF[id] || '';
  const o: any = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: String(p.brand || '') + ' ' + String(p.name || ''),
    brand: { '@type': 'Brand', name: String(p.brand || 'KORVEX') },
    sku: id, url: ORIGIN + '/p/' + id + '/',
    description: String(p.desc || '').trim() || (p.name + ' من ' + p.brand + ' متوفر في KORVEX مع توصيل لكل محافظات مصر.'),
  };
  if (imgUrl) o.image = [imgUrl];
  if (sec && SECLAB[sec]) o.category = SECLAB[sec];
  if (price > 0) {
    o.offers = {
      '@type': 'Offer', url: ORIGIN + '/p/' + id + '/', priceCurrency: 'EGP', price: String(price),
      availability: OUT.has(id) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'KORVEX' },
    };
  }
  return JSON.stringify(o);
}

export function routes(): RouteMeta[] {
  const out: RouteMeta[] = [{ path: '/', title: 'KORVEX - مكملات رياضية أصلية في مصر', desc: 'أشهر ماركات المكملات في مصر في مكان واحد: بروتين، كرياتين، ماس جينر، بري ورك أوت. توصيل لكل محافظات مصر.' }];
  for (const s of BUILTIN_SECTIONS) out.push({ path: s.path, title: s.label + ' | KORVEX', desc: (s.lead || s.title || s.label).slice(0, 155) });
  const seen: Record<string, boolean> = {};
  for (const p of ALL) {
    if (!p || !p.id || seen[p.id]) continue;
    seen[p.id] = true;
    if (HID.has(p.id)) {
      out.push({ path: '/p/' + p.id, title: 'المنتج مش موجود | KORVEX', desc: 'المنتج ده مش متاح دلوقتي في KORVEX.', noindex: true, inSitemap: false, noCanon: true });
      continue;
    }
    const d = p.desc && String(p.desc).trim() ? String(p.desc).trim() : (p.name + ' من ' + p.brand + ' متوفر في KORVEX مع توصيل لكل محافظات مصر.');
    out.push({ path: '/p/' + p.id, title: p.brand + ' ' + p.name + ' | KORVEX', desc: d.slice(0, 155), inSitemap: Number(p.price) > 0 && !OUT.has(p.id) });
  }
  const offersOn = (STATIC_OFFERS || []).some(o => o && !o.hidden && o.price > 0) && Date.now() <= OFFER_UNTIL;
  // صفحة العروض بتتولد دايمًا (عشان تقدر تتفتح بلينك)، لكن مش بتتفهرس وهي فاضية أو بعد الميعاد
  out.push(offersOn
    ? { path: '/offers', title: 'عروض رأس السنة | KORVEX', desc: 'خصومات على منتجات مختارة في KORVEX لحد ٣ يناير ٢٠٢٧ — كمية محدودة وتوصيل لكل محافظات مصر.' }
    : { path: '/offers', title: 'العروض | KORVEX', desc: 'عروض KORVEX.', noindex: true, inSitemap: false });
  out.push({ path: '/checkout', title: 'إتمام الطلب | KORVEX', desc: 'إتمام الطلب في KORVEX.', noindex: true });
  out.push({ path: '/about', title: 'عننا | KORVEX', desc: 'KORVEX موزّع مكملات رياضية في مصر، وبيوصل لكل محافظات مصر.' });
  out.push({ path: '/policy', title: 'السياسة والشروط | KORVEX', desc: 'البيانات، التوصيل، الأسعار، والاسترجاع في KORVEX.' });
  out.push({ path: '/admin', title: 'KORVEX', desc: '', noindex: true });
  return out;
}

export function render(url: string): string {
  const m = url.match(/^\/p\/([^/]+)/);
  const path = m && HID.has(decodeURIComponent(m[1])) ? '/p/__missing__' : url;
  return renderToString(<StaticRouter location={path}><App /></StaticRouter>);
}
