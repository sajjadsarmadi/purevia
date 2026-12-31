import type { Metadata } from "next";
import { ProductDetail } from "../../../components/product-detail";
import { StorefrontHeader } from "../../../components/storefront-header";
import { apiBaseUrl } from "../../../lib/api";

export const dynamic = "force-dynamic";

async function getPublicProduct(slug: string) {
  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json() as { data: { nameFa: string; seoTitle?: string; seoDescription?: string; canonicalUrl?: string; priceMinor: number; currency: string; brandNameFa?: string; isPublished: number } }).data;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) return { title: "Purevia | محصول پیدا نشد", robots: { index: false, follow: false } };
  const title = product.seoTitle?.trim() || `Purevia | ${product.nameFa}`;
  const description = product.seoDescription?.trim() || `${product.nameFa}، محصولی از ${product.brandNameFa || "کاتالوگ Purevia"}.`;
  const canonical = product.canonicalUrl?.trim() || `/products/${encodeURIComponent(slug)}`;
  return { title, description, alternates: { canonical }, openGraph: { title, description, type: "website", url: canonical }, robots: { index: Boolean(product.isPublished), follow: true } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  const jsonLd = product ? { "@context": "https://schema.org", "@type": "Product", name: product.nameFa, brand: product.brandNameFa ? { "@type": "Brand", name: product.brandNameFa } : undefined, offers: { "@type": "Offer", priceCurrency: product.currency, price: product.priceMinor, availability: "https://schema.org/InStock" } } : null;
  return <div className="storefront-page"><StorefrontHeader /><main className="shell product-page"><ProductDetail slug={slug} /></main>{jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}</div>;
}
