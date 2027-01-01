import type { Metadata } from "next";
import { ProductDetail } from "../../../components/product-detail";
import { StorefrontHeader } from "../../../components/storefront-header";
import { apiBaseUrl } from "../../../lib/api";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type PublicProduct = { nameFa: string; seoTitle?: string; seoDescription?: string; canonicalUrl?: string; shortDescription?: string; fullDescription?: string; priceMinor: number; currency: string; brandNameFa?: string; isPublished: number; stockStatus?: string; primaryMediaId?: string | null };

async function getPublicProduct(slug: string): Promise<{ status: "ok" | "not-found" | "unavailable"; product?: PublicProduct }> {
  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (response.status === 404) return { status: "not-found" };
    if (!response.ok) return { status: "unavailable" };
    return { status: "ok", product: (await response.json() as { data: PublicProduct }).data };
  } catch { return { status: "unavailable" }; }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicProduct(slug);
  if (result.status !== "ok" || !result.product) return { title: result.status === "not-found" ? "Purevia | محصول پیدا نشد" : "Purevia | محصول موقتاً در دسترس نیست", robots: { index: false, follow: false } };
  const product = result.product;
  const title = product.seoTitle?.trim() || `Purevia | ${product.nameFa}`;
  const description = product.seoDescription?.trim() || `${product.nameFa}، محصولی از ${product.brandNameFa || "کاتالوگ Purevia"}.`;
  const canonical = product.canonicalUrl?.trim() || `/products/${encodeURIComponent(slug)}`;
  return { title, description, alternates: { canonical }, openGraph: { title, description, type: "website", url: canonical }, robots: { index: Boolean(product.isPublished), follow: true } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getPublicProduct(slug);
  if (result.status === "not-found") notFound();
  const product = result.product;
  const availability = product?.stockStatus === "out_of_stock" ? "https://schema.org/OutOfStock" : product?.stockStatus === "in_stock" || product?.stockStatus === "low_stock" || product?.stockStatus === "available" ? "https://schema.org/InStock" : undefined;
  const jsonLd = product && product.isPublished ? { "@context": "https://schema.org", "@type": "Product", name: product.nameFa, description: product.fullDescription || product.shortDescription, image: product.primaryMediaId ? [`${apiBaseUrl}/api/v1/media/${product.primaryMediaId}`] : undefined, brand: product.brandNameFa ? { "@type": "Brand", name: product.brandNameFa } : undefined, offers: Number.isFinite(product.priceMinor) && product.priceMinor >= 0 ? { "@type": "Offer", priceCurrency: product.currency, price: product.priceMinor, availability } : undefined } : null;
  return <div className="storefront-page"><StorefrontHeader /><main className="shell product-page"><ProductDetail slug={slug} /></main>{jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}</div>;
}
