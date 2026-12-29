import { DemoPanel } from "../components/demo-panel";

export default function HomePage() {
  return (
    <main className="shell">
      <header className="topbar"><div className="brand"><span className="brand-mark" aria-hidden="true">P</span><span>PUREVIA</span></div><span className="stage-pill">مرحله ۱.۱</span></header>
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy"><span className="eyebrow">زیرساختی برای انتخاب بهتر</span><h1 id="page-title">شروع آرام و دقیق<br /><span>پیوریوا</span></h1><p>این پوسته فنی، مسیر واقعی صفحه فارسی تا سرویس مستقل و دیتابیس محلی را نشان می‌دهد.</p></div>
        <div className="hero-orb" aria-hidden="true"><span>PV</span></div>
      </section>
      <DemoPanel />
      <footer><span>داده‌ها آزمایشی هستند.</span><span>Next.js ← Fastify ← SQLite</span></footer>
    </main>
  );
}
