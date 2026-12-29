import Link from "next/link";
import { CatalogView } from "../components/catalog-view";

export default function HomePage() {
  return <main className="shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">P</span><span>PUREVIA</span></Link><nav><Link href="/">کاتالوگ</Link><Link href="/demo">آزمون زنجیره</Link><Link href="/admin">مدیریت</Link></nav></header><section className="hero hero-catalog"><div className="hero-copy"><span className="eyebrow">فروشگاه اختصاصی، داده‌محور و قابل توسعه</span><h1 id="page-title">انتخاب بهتر،<br /><span>با اطلاعات روشن</span></h1><p>کاتالوگ آزمایشی Purevia با مسیر واقعی Next.js ← Fastify ← SQLite. اطلاعات آزمایشی با برچسب روشن نمایش داده می‌شوند.</p></div><div className="hero-orb" aria-hidden="true"><span>PV</span></div></section><CatalogView /><footer><span>Purevia · داده‌های آزمایشی مرحله ۱.۲</span><span>RTL · Fastify · SQLite</span></footer></main>;
}
