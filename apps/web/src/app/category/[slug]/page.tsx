import { CatalogView } from "../../../components/catalog-view";
import { StorefrontHeader } from "../../../components/storefront-header";
export const dynamic = "force-dynamic";
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <main className="storefront-page"><StorefrontHeader /><main className="shell taxonomy-page"><section className="page-heading premium-page-heading"><span className="section-index">/ دسته‌بندی</span><h1>{slug}</h1><p>محصولات این دسته با اطلاعات موجود در کاتالوگ نمایش داده می‌شوند.</p></section><CatalogView initialCategory={slug} /></main></main>; }
