import { StorefrontHeader } from "../../components/storefront-header";
import { CompareView } from "../../components/compare-view";
export const metadata = { title: "Purevia | مقایسه محصولات", robots: { index: false, follow: false } };
export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string }> }) { const params = await searchParams; const slugs = params.ids?.split(",").filter(Boolean) ?? []; return <div className="storefront-page"><StorefrontHeader /><main className="shell compare-page"><section className="page-heading premium-page-heading"><div><span className="section-index">/ مقایسه</span><h1>محصولات کنار هم</h1><p>ویژگی‌های ثبت‌شده و قیمت محصولات را بدون ادعای اضافه مقایسه کنید.</p></div></section><CompareView slugs={slugs} /></main></div>; }
