import Link from "next/link";
import { ProductDetail } from "../../../components/product-detail";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return { title: `Purevia | ${slug}`, robots: { index: true, follow: true } }; }
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <main className="shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">P</span><span>PUREVIA</span></Link><Link href="/">بازگشت به کاتالوگ</Link></header><ProductDetail slug={slug} /><footer><span>داده‌های آزمایشی</span><span>صفحه محصول</span></footer></main>; }
