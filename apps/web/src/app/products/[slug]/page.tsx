import { ProductDetail } from "../../../components/product-detail";
import { StorefrontHeader } from "../../../components/storefront-header";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return { title: `Purevia | ${slug}`, robots: { index: true, follow: true } }; }
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <main className="storefront-page"><StorefrontHeader /><main className="shell product-page"><ProductDetail slug={slug} /></main><footer className="storefront-footer shell"><small>Purevia · داده‌های آزمایشی با برچسب روشن</small></footer></main>; }
