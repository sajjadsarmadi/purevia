"use client";
import { useEffect, useState } from "react";
import { getProducts, type Product } from "../lib/api";
import { ProductCard } from "./product-card";
import { EmptyState, Loading } from "./ui";

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => { void getProducts().then((result) => { setProducts(result.data.slice(0, 4)); setStatus("ready"); }).catch(() => setStatus("error")); }, []);
  if (status === "loading") return <Loading label="در حال آماده‌سازی انتخاب‌های Purevia..." />;
  if (status === "error") return <EmptyState title="انتخاب‌های منتخب در دسترس نیستند">کاتالوگ را از صفحه فروشگاه دوباره بررسی کنید.</EmptyState>;
  if (!products.length) return <EmptyState title="هنوز محصولی برای نمایش نیست">پس از ورود داده معتبر، این بخش به‌صورت خودکار تکمیل می‌شود.</EmptyState>;
  return <div className="product-grid featured-grid">{products.map((product) => <ProductCard key={product.id} product={product} featured />)}</div>;
}
