import type { MetadataRoute } from "next";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const entries: MetadataRoute.Sitemap = [{ url: base, changeFrequency: "daily", priority: 1 }, { url: `${base}/compare`, changeFrequency: "weekly", priority: .3 }];
  try {
    const [products, brands, categories] = await Promise.all([
      fetch(`${api}/api/v1/products`, { cache: "no-store" }).then((response) => response.ok ? response.json() as Promise<{ data: Array<{ slug: string }> }> : { data: [] }),
      fetch(`${api}/api/v1/brands`, { cache: "no-store" }).then((response) => response.ok ? response.json() as Promise<{ data: Array<{ slug: string }> }> : { data: [] }),
      fetch(`${api}/api/v1/categories`, { cache: "no-store" }).then((response) => response.ok ? response.json() as Promise<{ data: Array<{ slug: string }> }> : { data: [] })
    ]);
    entries.push(...products.data.map((item) => ({ url: `${base}/products/${encodeURIComponent(item.slug)}`, changeFrequency: "weekly" as const, priority: .8 })));
    entries.push(...brands.data.map((item) => ({ url: `${base}/brand/${encodeURIComponent(item.slug)}`, changeFrequency: "weekly" as const, priority: .6 })));
    entries.push(...categories.data.map((item) => ({ url: `${base}/category/${encodeURIComponent(item.slug)}`, changeFrequency: "weekly" as const, priority: .6 })));
  } catch { /* a local build remains reproducible when the API is offline */ }
  return entries;
}
