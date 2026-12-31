import Link from "next/link";
import { CatalogView } from "../components/catalog-view";
import { FeaturedProducts } from "../components/featured-products";
import { StorefrontHeader } from "../components/storefront-header";

const guideSteps = [
  { number: "۰۱", title: "نیاز خود را روشن کنید", text: "از نوع محصول یا هدف استفاده شروع کنید؛ مسیر انتخاب بدون ادعای درمانی طراحی شده است." },
  { number: "۰۲", title: "ویژگی‌ها را مقایسه کنید", text: "اطلاعات ساختاریافته، قیمت و وضعیت موجودی را کنار هم ببینید." },
  { number: "۰۳", title: "با اطمینان بررسی کنید", text: "قبل از سفارش، اطلاعات ارسال و پشتیبانی در مسیر نهایی تکمیل خواهد شد." }
];

export default function HomePage() {
  return <main className="storefront-page"><StorefrontHeader />
    <section className="storefront-hero shell" aria-labelledby="page-title">
      <div className="hero-copy storefront-hero-copy"><span className="hero-kicker">Purevia · انتخاب روشن برای حال بهتر</span><h1 id="page-title">روتین آگاهانه،<br /><em>انتخاب متمایز</em></h1><p>فضایی آرام برای شناخت محصولات، مقایسه ویژگی‌ها و پیدا کردن انتخابی که با سبک زندگی شما هماهنگ است.</p><div className="hero-actions"><Link className="premium-button" href="#catalog">مشاهده محصولات <span aria-hidden="true">↙</span></Link><Link className="text-link hero-secondary-link" href="#guide">راهنمای انتخاب</Link></div><div className="hero-meta"><span><b>01</b> کاتالوگ شفاف</span><span><b>02</b> مقایسه ساختاریافته</span></div></div>
      <div className="hero-art" aria-label="فضای تصویری هویت Purevia"><div className="hero-art-glow" /><div className="hero-art-card hero-art-card-top"><span>PUREVIA</span><small>WELLNESS EDITION</small></div><div className="hero-art-card hero-art-card-main"><span className="hero-art-monogram">P</span><span className="hero-art-caption">آرامش در انتخاب</span></div><div className="hero-art-stamp">EST.<br />PURE</div></div>
    </section>
    <section id="about" className="editorial-intro shell"><div><span className="section-index">/ درباره ما</span><h2>کمتر، اما <em>دقیق‌تر.</em></h2></div><p>Purevia یک فروشگاه داده‌محور است که تجربه انتخاب را به اندازه خود محصول مهم می‌داند. اطلاعات را روشن می‌کنیم تا شما با زمان و توجه بیشتری انتخاب کنید.</p></section>
    <section id="featured" className="featured-section shell"><div className="section-heading premium-section-heading"><div><span className="section-index">/ انتخاب Purevia</span><h2>محصولات منتخب</h2></div><Link className="text-link" href="#catalog">مشاهده همه ↙</Link></div><FeaturedProducts /></section>
    <section id="catalog" className="catalog-section shell"><div className="catalog-section-head"><span className="section-index">/ کاتالوگ</span><h2>برای انتخابی که <em>قابل مقایسه</em> است.</h2><p>محصولات Forever را با فیلترهای واقعی، اطلاعات ساختاریافته و وضعیت موجودی بررسی کنید.</p></div><CatalogView /></section>
    <section id="guide" className="guide-section shell"><div className="section-heading premium-section-heading"><div><span className="section-index">/ راهنمای انتخاب</span><h2>انتخاب از اینجا شروع می‌شود.</h2></div><span className="stage-pill">تجربه تعاملی</span></div><div className="guide-grid">{guideSteps.map((step) => <article className="guide-card" key={step.number}><span className="guide-number">{step.number}</span><h3>{step.title}</h3><p>{step.text}</p><Link className="text-link" href="#catalog">شروع مسیر ↙</Link></article>)}</div></section>
    <section className="trust-section shell"><div className="trust-copy"><span className="section-index">/ همراه شما</span><h2>شفافیت، از اولین کلیک.</h2><p>در این مرحله، Purevia یک کاتالوگ قابل بررسی است. امکانات حساب کاربری، سفارش و پرداخت پس از آماده‌شدن زیرساخت مربوط فعال خواهند شد.</p></div><div className="trust-list"><span>اطلاعات ساختاریافته</span><span>پشتیبانی انسانی</span><span>طراحی RTL</span></div></section>
    <footer className="storefront-footer shell"><div><Link className="brand storefront-brand" href="/"><span className="brand-mark" aria-hidden="true">PV</span><span className="brand-wordmark">PUREVIA</span></Link><p>فروشگاه اختصاصی برای انتخاب‌های روشن.</p></div><div className="footer-links"><Link href="#about">درباره Purevia</Link><Link href="#guide">راهنمای انتخاب</Link><Link href="/compare">مقایسه محصولات</Link></div><small>Purevia · Stage 1.4 · داده‌های آزمایشی با برچسب روشن</small></footer>
  </main>;
}
