"use client";
import { useEffect, useMemo, useState } from "react";
import { getProduct, type Product } from "../lib/api";
import { EmptyState, Price, SectionHeader } from "./ui";

export function CompareView({ slugs }: { slugs: string[] }) {
  const [selectedSlugs, setSelectedSlugs] = useState(slugs.slice(0, 3)); const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { setSelectedSlugs(slugs.slice(0, 3)); }, [slugs.join(",")]);
  useEffect(() => { void Promise.all(selectedSlugs.map((slug) => getProduct(slug).then((result) => result.data))).then(setProducts).catch(() => setProducts([])); }, [selectedSlugs.join(",")]);
  const keys = useMemo(() => Array.from(new Set(products.flatMap((product) => Object.keys(product.attributes)))), [products]);
  if (!selectedSlugs.length) return <EmptyState title="محصولی برای مقایسه انتخاب نشده است">از کاتالوگ حداکثر سه محصول را برای مقایسه انتخاب کنید.</EmptyState>;
  if (!products.length) return <p className="notice" role="status">در حال ساخت جدول مقایسه...</p>;
  const remove = (slug: string) => setSelectedSlugs((current) => current.filter((item) => item !== slug));
  return <div className="compare-table-wrap premium-compare-wrap" tabIndex={0} aria-label="جدول مقایسه محصولات"><SectionHeader eyebrow="مقایسه ساختاریافته" title={`${products.length.toLocaleString("fa-IR")} محصول`} action={<span className="result-count">ویژگی‌ها هم‌تراز شده‌اند</span>} /><table className="compare-table premium-compare-table"><caption>مقایسه محصولات Purevia</caption><thead><tr><th scope="col">ویژگی</th>{products.map((product) => <th scope="col" key={product.id}><span>{product.nameFa}</span><button className="compare-remove" type="button" onClick={() => remove(product.slug)} aria-label={`حذف ${product.nameFa} از مقایسه`}>×</button></th>)}</tr></thead><tbody><tr><th scope="row">برند</th>{products.map((product) => <td key={product.id}>{product.brandNameFa}</td>)}</tr><tr><th scope="row">قیمت</th>{products.map((product) => <td key={product.id}><Price value={product.priceMinor} currency={product.currency} /></td>)}</tr>{keys.map((key) => <tr key={key}><th scope="row">{key}</th>{products.map((product) => <td key={product.id} className={product.attributes[key] ? "" : "is-missing"}>{product.attributes[key] ?? "—"}</td>)}</tr>)}</tbody></table></div>;
}
