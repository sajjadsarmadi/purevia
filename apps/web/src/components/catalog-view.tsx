"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getBrands, getCategories, getProduct, getProducts, type Brand, type Category, type Product } from "../lib/api";
import { compareLimit, readCompareSlugs, removeCompareSlug, writeCompareSlugs } from "../lib/compare";
import { ProductCard } from "./product-card";
import { Alert, Button, Drawer, Input, Select, SectionHeader } from "./ui";

export function CatalogView({ initialBrand, initialCategory }: { initialBrand?: string; initialCategory?: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState(initialBrand ?? "");
  const [category, setCategory] = useState(initialCategory ?? "");
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() => readCompareSlugs());
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const requestVersion = useRef(0);
  const loadProducts = () => {
    const version = ++requestVersion.current;
    setStatus("loading");
    const query = new URLSearchParams();
    if (search.trim()) query.set("search", search.trim());
    if (brand) query.set("brand", brand);
    if (category) query.set("category", category);
    void getProducts(query.toString()).then((result) => {
      if (version !== requestVersion.current) return;
      setProducts(result.data);
      setStatus("ready");
    }).catch(() => { if (version === requestVersion.current) setStatus("error"); });
  };
  useEffect(() => { void Promise.all([getBrands(), getCategories()]).then(([brandResult, categoryResult]) => { setBrands(brandResult.data); setCategories(categoryResult.data); }).catch(() => undefined); }, []);
  useEffect(() => { const timer = window.setTimeout(() => setSearch(searchDraft), 260); return () => window.clearTimeout(timer); }, [searchDraft]);
  useEffect(() => {
    const known = products.filter((product) => compareSlugs.includes(product.slug));
    setCompareProducts((current) => {
      const retained = current.filter((product) => compareSlugs.includes(product.slug));
      return [...retained, ...known.filter((product) => !retained.some((item) => item.slug === product.slug))];
    });
    const missing = compareSlugs.filter((slug) => !known.some((product) => product.slug === slug));
    if (!missing.length) return;
    let active = true;
    void Promise.all(missing.map((slug) => getProduct(slug).then((result) => result.data).catch(() => null))).then((loaded) => {
      if (!active) return;
      setCompareProducts((current) => [...current.filter((product) => compareSlugs.includes(product.slug)), ...loaded.filter((product): product is Product => Boolean(product) && !current.some((item) => item.slug === product?.slug))]);
    });
    return () => { active = false; };
  }, [products, compareSlugs]);
  useEffect(() => { writeCompareSlugs(compareSlugs); }, [compareSlugs]);
  useEffect(() => { loadProducts(); }, [search, brand, category]);
  const clearFilters = () => { setSearchDraft(""); setSearch(""); setBrand(""); setCategory(""); };
  const toggleCompare = (product: Product) => {
    setCompareSlugs((current) => {
      const next = current.includes(product.slug) ? current.filter((item) => item !== product.slug) : current.length < compareLimit ? [...current, product.slug] : current;
      return next;
    });
  };
  const removeCompare = (slug: string) => setCompareSlugs((current) => removeCompareSlug(slug, current));
  const activeFilters = useMemo(() => [{ key: "search", label: search ? `جست‌وجو: ${search}` : "", clear: () => { setSearchDraft(""); setSearch(""); } }, { key: "brand", label: brands.find((item) => item.slug === brand)?.nameFa ?? "", clear: () => setBrand("") }, { key: "category", label: categories.find((item) => item.slug === category)?.title ?? "", clear: () => setCategory("") }].filter((item) => item.label), [search, brand, category, brands, categories]);
  const filterFields = (suffix = "") => <><Input label="جست‌وجوی محصولات" id={`catalog-search${suffix}`} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="نام یا SKU" /><Select label="برند" id={`brand-filter${suffix}`} value={brand} onChange={(event) => setBrand(event.target.value)}><option value="">همه برندها</option>{brands.map((item) => <option key={item.id} value={item.slug}>{item.nameFa}</option>)}</Select><Select label="دسته‌بندی" id={`category-filter${suffix}`} value={category} onChange={(event) => setCategory(event.target.value)}><option value="">همه دسته‌ها</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.title}</option>)}</Select><Button variant="ghost" size="sm" onClick={clearFilters}>پاک کردن فیلترها</Button></>;
  return <div className="catalog-layout premium-catalog-layout">
    <aside className="filters desktop-filters" aria-label="فیلترهای کاتالوگ">{filterFields()}<Link className="text-link" href="/compare">صفحه مقایسه مستقل ←</Link></aside>
    <section className="catalog-results" aria-live="polite">
      <div className="mobile-catalog-toolbar"><Button variant="outline" size="sm" onClick={() => setFilterOpen(true)}>فیلترها {activeFilters.length ? `· ${activeFilters.length.toLocaleString("fa-IR")} فعال` : ""}</Button><span className="result-count">{products.length.toLocaleString("fa-IR")} محصول</span></div>
      {activeFilters.length > 0 && <div className="active-filter-list" aria-label="فیلترهای فعال">{activeFilters.map((item) => <button key={item.key} type="button" className="active-filter-chip" onClick={item.clear}>{item.label} <span aria-hidden="true">×</span></button>)}</div>}
      <SectionHeader eyebrow="کاتالوگ عمومی" title="انتخابی که قابل مقایسه است" action={<div className="catalog-controls"><span className="result-count">{products.length.toLocaleString("fa-IR")} محصول</span><div className="view-toggle" aria-label="نوع نمایش"><Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="sm" aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")}>شبکه</Button><Button variant={viewMode === "list" ? "secondary" : "ghost"} size="sm" aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>فهرست</Button></div></div>} />
      {status === "loading" && <p className="notice" role="status">در حال دریافت کاتالوگ...</p>}
      {status === "error" && <Alert title="دریافت کاتالوگ انجام نشد"><span>ارتباط با سرویس برقرار نشد.</span><Button variant="outline" size="sm" onClick={loadProducts}>تلاش مجدد</Button></Alert>}
      {status === "ready" && products.length === 0 && <div className="catalog-empty"><p className="notice">محصولی با این فیلتر پیدا نشد.</p><Button variant="ghost" onClick={clearFilters}>بازگشت به همه محصولات</Button></div>}
      {status === "ready" && products.length > 0 && <div className={`product-grid ${viewMode === "list" ? "is-list" : ""}`}>{products.map((product) => <ProductCard key={product.id} product={product} selected={compareSlugs.includes(product.slug)} onToggleCompare={() => toggleCompare(product)} />)}</div>}
      {compareSlugs.length > 0 && <div className="compare-dock"><div className="compare-dock-products">{compareSlugs.map((slug) => { const item = compareProducts.find((product) => product.slug === slug); return <button key={slug} type="button" className="compare-dock-item" onClick={() => removeCompare(slug)} aria-label={`حذف ${item?.nameFa ?? slug} از مقایسه`}>{item?.nameFa ?? slug} <span aria-hidden="true">×</span></button>; })}</div><span>{compareSlugs.length.toLocaleString("fa-IR")} محصول برای مقایسه</span><Link href={`/compare?ids=${compareSlugs.map((item) => encodeURIComponent(item)).join(",")}`}>مشاهده مقایسه ↙</Link></div>}
    </section>
    <Drawer open={filterOpen} onClose={() => setFilterOpen(false)} title="فیلترهای کاتالوگ" testId="catalog-filter-drawer">{filterFields("-mobile")}<Link className="text-link" href="/compare" onClick={() => setFilterOpen(false)}>صفحه مقایسه مستقل ←</Link></Drawer>
  </div>;
}
