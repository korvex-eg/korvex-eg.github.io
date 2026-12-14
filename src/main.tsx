import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './style.css';

const el = document.getElementById('root')!;
// جيت هاب بيخدم /protein/ بالسلاsh: نشيل السلاsh من اللينك قبل ما الراوتر يشتغل
const clean = window.location.pathname.replace(/\/+$/, '');
if (clean && clean !== window.location.pathname) {
    try { window.history.replaceState(null, '', clean + window.location.search + window.location.hash); } catch (_) {}
}
// لينكات قديمة بالهاش (#/protein, #/p/x): نحولها للمسار الحقيقي بتحميل الصفحة الصح
const legacy = window.location.hash.indexOf('#/') === 0 ? window.location.hash.slice(1) : '';
if (legacy) {
    window.location.replace(legacy);
} else {
    hydrateRoot(el, <BrowserRouter><App /></BrowserRouter>);
}
