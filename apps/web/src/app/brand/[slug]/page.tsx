import Link from "next/link";
import { CatalogView } from "../../../components/catalog-view";
export const dynamic = "force-dynamic";
export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <main className="shell"><header className="topbar"><Link className="brand" href="/"><span className="brand-mark">P</span><span>PUREVIA</span></Link><Link href="/">کاتالوگ</Link></header><section className="page-heading"><span className="eyebrow">صفحه برند</span><h1>{slug}</h1></section><CatalogView initialBrand={slug} /></main>; }
