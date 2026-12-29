import Link from "next/link";
import { DemoPanel } from "../../components/demo-panel";
export const metadata = { title: "Purevia | آزمون زنجیره داده", robots: { index: false, follow: false } };
export default function DemoPage() { return <main className="shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">P</span><span>PUREVIA</span></Link><Link href="/">بازگشت به کاتالوگ</Link></header><section className="page-heading"><span className="eyebrow">آزمون مرحله ۱.۱</span><h1>زنجیره واقعی داده</h1><p>این صفحه قابلیت قبلی را حفظ می‌کند: Next.js ← Fastify ← SQLite.</p></section><DemoPanel /></main>; }
