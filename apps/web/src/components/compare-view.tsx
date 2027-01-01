"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getProduct, type Product } from "../lib/api";
import { compareUrl, removeCompareSlug, sanitizeCompareSlugs, writeCompareSlugs } from "../lib/compare";
import { Alert, Button, EmptyState, Loading, Price, SectionHeader } from "./ui";

export function CompareView({ slugs }: { slugs: string[] }) {
  const [selectedSlugs, setSelectedSlugs] = useState(() => sanitizeCompareSlugs(slugs));
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(slugs.length ? "loading" : "idle");
  const [error, setError] = useState("");
  useEffect(() => { setSelectedSlugs(sanitizeCompareSlugs(slugs)); writeCompareSlugs(slugs); }, [slugs.join(",")]);
  const load = useCallback(async () => {
    if (!selectedSlugs.length) { setProducts([]); setStatus("idle"); return; }
    setStatus("loading");
    setError("");
    try {
      const responses = await Promise.all(selectedSlugs.map((slug) => getProduct(slug).then((result) => result.data)));
      setProducts(responses);
      setStatus("ready");
    } catch (cause) {
      setProducts([]);
      setError(cause instanceof Error ? cause.message : "دریافت مقایسه انجام نشد.");
      setStatus("error");
    }
  }, [selectedSlugs]);
  useEffect(() => { void load(); }, [load]);
  const keys = useMemo(() => Array.from(new Set(products.flatMap((product) => Object.keys(product.attributes)))), [products]);
  const remove = (slug: string) => {
    const next = removeCompareSlug(slug, selectedSlugs);
    setSelectedSlugs(next);
    window.history.replaceState({}, "", compareUrl(next));
  };
  if (!selectedSlugs.length) return <EmptyState title="محصولی برای مقایسه انتخاب نشده است">از کاتالوگ حداکثر سه محصول را برای مقایسه انتخاب کنید.</EmptyState>;
  if (status === "loading") return <Loading label="در حال ساخت جدول مقایسه..." />;
  if (status === "error") return <div className="compare-error"><Alert title="مقایسه در دسترس نیست">{error || "ارتباط با سرویس برقرار نشد."}</Alert><Button variant="outline" onClick={() => void load()}>تلاش مجدد</Button></div>;
  if (!products.length) return <EmptyState title="محصولی برای مقایسه پیدا نشد">شناسه‌های انتخاب‌شده دیگر در کاتالوگ عمومی در دسترس نیستند.</EmptyState>;
  return <div className="compare-table-wrap premium-compare-wrap" tabIndex={0} aria-label="جدول مقایسه محصولات"><SectionHeader eyebrow="مقایسه ساختاریافته" title={`${products.length.toLocaleString("fa-IR")} محصول`} action={<span className="result-count">ویژگی‌ها هم‌تراز شده‌اند</span>} /><table className="compare-table premium-compare-table"><caption>مقایسه محصولات Purevia</caption><thead><tr><th scope="col">ویژگی</th>{products.map((product) => <th scope="col" key={product.id}><span>{product.nameFa}</span><button className="compare-remove" type="button" onClick={() => remove(product.slug)} aria-label={`حذف ${product.nameFa} از مقایسه`}>×</button></th>)}</tr></thead><tbody><tr><th scope="row">برند</th>{products.map((product) => <td key={product.id}>{product.brandNameFa}</td>)}</tr><tr><th scope="row">قیمت</th>{products.map((product) => <td key={product.id}><Price value={product.priceMinor} currency={product.currency} /></td>)}</tr>{keys.map((key) => <tr key={key}><th scope="row">{key}</th>{products.map((product) => <td key={product.id} className={product.attributes[key] ? "" : "is-missing"}>{product.attributes[key] ?? "—"}</td>)}</tr>)}</tbody></table></div>;
}
