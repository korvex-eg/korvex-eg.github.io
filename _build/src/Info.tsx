import React from 'react';
import { Link } from 'react-router-dom';
import { HOURS_LINE, SHIP_FREE_2000 } from './sheet';

const PHONE = '201152884715';
const wa = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

function InfoBar({ label }: { label: string }) {
    return <div className="pd-bar cat-bar">
        <Link className="pd-back" to="/">→ رجوع</Link>
        <nav className="cat-crumb" aria-label="مكانك في الموقع"><Link to="/">الرئيسية</Link><span aria-hidden="true">/</span><span>{label}</span></nav>
    </div>;
}

export function AboutPage() {
    return <>
        <InfoBar label="عننا" />
        <section className="info-head" aria-label="عن KORVEX">
            <h1 className="cat-h1">عننا <span className="shop-en" dir="ltr">ABOUT</span></h1>
            <p className="cat-lead">KORVEX موزّع مكملات رياضية في مصر، وبيوصل لكل محافظات مصر.</p>
        </section>
        <div className="info-grid">
            <div className="info-card">
                <h2>ماركات مشهورة في مكان واحد</h2>
                <p>KORVEX بيجمع ماركات مكملات مشهورة في مكان واحد.</p>
            </div>
            <div className="info-card">
                <h2>الطلب من الموقع على طول</h2>
                <p>الطلب بيتم على طول من الموقع، من غير ما تفتح واتساب.</p>
            </div>
            <div className="info-card">
                <h2>مواعيد الاستقبال</h2>
                <p>{HOURS_LINE}</p>
            </div>
            <div className="info-card">
                <h2>تواصل</h2>
                <p>إنستجرام <a href="https://instagram.com/korvex.eg" target="_blank" rel="noopener noreferrer" dir="ltr">@korvex.eg</a></p>
                <div className="info-links">
                    <a className="info-link" href={wa('أهلا KORVEX، عندي استفسار')} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a>
                </div>
            </div>
        </div>
        <Link className="track-btn info-foot" to="/">تسوق من الموقع ←</Link>
    </>;
}

export function PolicyPage() {
    return <>
        <InfoBar label="السياسة والشروط" />
        <section className="info-head" aria-label="السياسة والشروط">
            <h1 className="cat-h1">السياسة والشروط <span className="shop-en" dir="ltr">POLICY</span></h1>
            <p className="cat-lead">البيانات، التوصيل، الأسعار، والاسترجاع في KORVEX.</p>
        </section>
        <div className="info-grid">
            <div className="info-card">
                <h2>البيانات اللي بناخدها</h2>
                <p>الاسم، العنوان، ورقم التليفون — وبنستخدمهم للتوصيل وتأكيد الطلب بس.</p>
            </div>
            <div className="info-card">
                <h2>مشاركة البيانات</h2>
                <p>مفيش مشاركة بيانات مع أي طرف تالت غير شركة التوصيل.</p>
            </div>
            <div className="info-card">
                <h2>الأسعار</h2>
                <p>الأسعار بالجنيه المصري وبتتغير حسب السوق.</p>
            </div>
            <div className="info-card">
                <h2>التوصيل</h2>
                <p>التوصيل لكل محافظات مصر، من يوم لـ ٣ أيام. الدفع المسبق (انستاباي أو فودافون كاش) عليه خصم ٥٠٪ على الشحن، والشحن مجاني فوق ٢٠٠٠ ج.</p>
            </div>
            <div className="info-card">
                <h2>الاسترجاع والاستبدال</h2>
                <p>استرجاع واستبدال خلال ١٤ يوم.</p>
            </div>
        </div>
        <a className="track-btn info-foot" href={wa('أهلا KORVEX، عندي سؤال عن السياسة والشروط')} target="_blank" rel="noopener noreferrer">عندك سؤال؟ كلمنا على واتساب</a>
    </>;
}
