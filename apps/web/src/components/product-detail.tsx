"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { apiBaseUrl, getProduct, getProducts, type Product } from "../lib/api";
import { Alert, Badge, Button, Price } from "./ui";

const compareStorageKey = "purevia.compare.slugs";
function addToCompare(slug: string) {
  try {
    const current = JSON.parse(window.localStorage.getItem(compareStorageKey) ?? "[]") as unknown;
    const values = Array.isArray(current) ? current.filter((value): value is string => typeof value === "string") : [];
    const next = [...values.filter((value) => value !== slug), slug].slice(-3);
    window.localStorage.setItem(compareStorageKey, JSON.stringify(next));
    return next;
  } catch { return [slug]; }
}

export function ProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setProduct(null);
    setError("");
    void getProduct(slug).then(async (result) => {
      if (!active) return;
      setProduct(result.data);
      try {
        const relatedResult = await getProducts();
        if (active) setRelated(relatedResult.data.filter((item) => item.slug !== result.data.slug && item.brandId === result.data.brandId).slice(0, 3));
      } catch { if (active) setRelated([]); }
    }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "محصول پیدا نشد."); });
    return () => { active = false; };
  }, [slug]);
  if (error) return <Alert title="محصول پیدا نشد">{error}</Alert>;
  if (!product) return <p className="notice" role="status">در حال دریافت محصول...</p>;
  const stockTone = product.stockStatus === "out_of_stock" ? "danger" : product.stockStatus === "low_stock" ? "warning" : "success";
  const stockLabel = product.stockStatus === "out_of_stock" ? "ناموجود" : product.stockStatus === "low_stock" ? "موجودی کم" : "موجود";
  const handleCompare = (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); const next = addToCompare(product.slug); window.location.assign(`/compare?ids=${next.join(",")}`); };
  return <article className="product-detail premium-product-detail"><div className="detail-gallery"><div className="detail-visual premium-detail-visual">{product.primaryMediaId ? <img src={`${apiBaseUrl}/api/v1/media/${product.primaryMediaId}`} alt={product.nameFa} /> : <><span className="detail-image-mark" aria-hidden="true">PUREVIA</span><small>تصویر رسمی محصول هنوز ثبت نشده است</small></>}</div><div className="gallery-note"><span>01</span><span>{product.primaryMediaId ? "تصویر اصلی محصول" : "پیش‌نمایش هویت محصول"}</span><span className="gallery-line" /></div></div><div className="detail-copy"><span className="eyebrow">{product.brandNameFa || "برند Purevia"} · {product.categoryTitle || "کاتالوگ"}</span><h1>{product.nameFa}</h1><p className="lead">{product.shortDescription}</p><div className="price-line premium-price-line"><Price value={product.priceMinor} currency={product.currency} /><Badge tone={stockTone}>{stockLabel}</Badge></div><div className="detail-actions"><Link className="premium-button" href={`/compare?ids=${encodeURIComponent(product.slug)}`} onClick={handleCompare}>افزودن به مقایسه ↙</Link><Button variant="outline" disabled title="خرید پس از تکمیل سفارش فعال می‌شود">خرید در مرحله بعد</Button></div><div className="attribute-list premium-attributes">{Object.entries(product.attributes).map(([key, value]) => <div key={key}><span>{key}</span><strong>{value}</strong></div>)}</div><section className="detail-description"><h2>درباره محصول</h2><p>{product.fullDescription}</p></section><section className="batch-preview" aria-labelledby="batch-preview-title"><div><span className="section-index">/ انتخاب سری</span><h2 id="batch-preview-title">قیمت و تاریخ، شفاف.</h2><p>انتخاب سری و تغییر قیمت پس از تکمیل قرارداد عمومی موجودی در API فعال می‌شود.</p></div><div className="batch-preview-state"><span>قابلیت تجاری در نقشه‌راه بعدی</span><small>اطلاعات آزمایشی به‌عنوان موجودی، تخفیف یا قیمت واقعی نمایش داده نمی‌شود.</small></div></section><section className="shipping-support" aria-labelledby="shipping-title"><h2 id="shipping-title">ارسال و پشتیبانی</h2><p>جزئیات ارسال و سفارش پس از تأیید سیاست فروش Purevia در مرحله سفارش تکمیل می‌شود.</p></section><small className="product-sku">شناسه کالا: {product.sku}</small></div>{related.length > 0 && <section className="related-products" aria-labelledby="related-title"><h2 id="related-title">محصولات مرتبط</h2><div className="related-product-links">{related.map((item) => <Link key={item.id} href={`/products/${item.slug}`}>{item.nameFa}<span aria-hidden="true">↗</span></Link>)}</div></section>}</article>;
}
