"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getCategories, getProducts, type Category, type Product } from "../lib/api";
import { Alert, Button, EmptyState, Loading } from "./ui";

const goals = [
  { value: "شناخت کلی محصولات", label: "می‌خواهم اول شناخت کلی پیدا کنم" },
  { value: "مقایسه چند انتخاب", label: "می‌خواهم چند انتخاب را مقایسه کنم" },
  { value: "شروع از یک دسته مشخص", label: "می‌دانم از کدام دسته شروع کنم" }
];
const preferences = [
  { value: "اطلاعات ساختاریافته", label: "ویژگی‌های ساختاریافته برایم مهم‌تر است" },
  { value: "قیمت و موجودی", label: "قیمت و وضعیت موجودی را در اولویت می‌گذارم" },
  { value: "خواندن توضیحات محصول", label: "می‌خواهم توضیحات محصول را دقیق‌تر بخوانم" }
];

type Recommendation = { product: Product; reason: string };

function rankProducts(products: Product[], goal: string, preference: string, categoryId?: string): Recommendation[] {
  const eligible = products.filter((product) => product.isPublished && (!categoryId || product.categoryId === categoryId));
  return eligible.map((product) => {
    let score = 0;
    const text = `${product.shortDescription} ${product.fullDescription} ${Object.values(product.attributes).join(" ")}`.toLocaleLowerCase();
    if (goal === "مقایسه چند انتخاب") score += Object.keys(product.attributes).length * 2;
    if (goal === "شناخت کلی محصولات") score += product.fullDescription.trim().length > 0 ? 2 : 0;
    if (preference === "اطلاعات ساختاریافته") score += Object.keys(product.attributes).length * 3;
    if (preference === "قیمت و موجودی") score += Number.isFinite(product.priceMinor) ? 2 : 0;
    if (product.stockStatus === "in_stock") score += 2;
    if (product.stockStatus === "out_of_stock") score -= 1;
    if (preference === "خواندن توضیحات محصول") score += text.length > 80 ? 3 : 0;
    return { product, score };
  }).sort((a, b) => b.score - a.score || a.product.priceMinor - b.product.priceMinor).slice(0, 3).map(({ product, score }) => ({
    product,
    reason: product.stockStatus === "out_of_stock" ? "این محصول در کاتالوگ هست؛ وضعیت موجودی را پیش از انتخاب بررسی کنید." : score > 3 ? "بر اساس اطلاعات واقعی همین کاتالوگ انتخاب شده است." : "اطلاعات موجود برای یک انتخاب اولیه کافی است؛ جزئیات را بررسی کنید."
  }));
}

export function PurchaseGuide() {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [category, setCategory] = useState("");
  const [preference, setPreference] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const [categoryResult, productResult] = await Promise.all([getCategories(), getProducts()]);
      setCategories(categoryResult.data.filter((item) => item.isPublished));
      setProducts(productResult.data);
      setStatus("ready");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "دریافت اطلاعات راهنما انجام نشد.");
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const selectedCategory = categories.find((item) => item.slug === category);
  const recommendations = useMemo(() => rankProducts(products, goal, preference, selectedCategory?.id), [products, goal, preference, selectedCategory?.id]);
  const reset = () => { setStep(1); setGoal(""); setCategory(""); setPreference(""); };
  const chooseCategory = (value: string) => { setCategory(value); setPreference(""); setStep(3); };

  return <section className="purchase-guide" aria-labelledby="purchase-guide-title">
    <div className="purchase-guide-head"><div><span className="section-index">/ مسیر راهنمای خرید</span><h2 id="purchase-guide-title">از نیاز خود شروع کنید.</h2><p>این راهنما فقط بر داده‌های عمومی کاتالوگ تکیه دارد؛ تشخیص پزشکی یا پیشنهاد درمانی انجام نمی‌دهد.</p></div><div className="guide-progress" aria-label={`مرحله ${step.toLocaleString("fa-IR")} از ۳`}><span className={step >= 1 ? "is-active" : ""}>۱</span><i /><span className={step >= 2 ? "is-active" : ""}>۲</span><i /><span className={step >= 3 ? "is-active" : ""}>۳</span></div></div>
    {status === "loading" && <Loading label="در حال آماده‌سازی راهنما..." />}
    {status === "error" && <Alert title="راهنما در دسترس نیست"><span>{error || "ارتباط با سرویس برقرار نشد."}</span><Button variant="outline" onClick={() => void loadData()}>تلاش مجدد</Button></Alert>}
    {status === "ready" && categories.length === 0 && <EmptyState title="دسته‌بندی عمومی هنوز ثبت نشده است">می‌توانید مستقیماً کاتالوگ را ببینید.</EmptyState>}
    {status === "ready" && categories.length > 0 && <>
      {step === 1 && <div className="wizard-step"><h3>هدف شما چیست؟</h3><div className="wizard-options">{goals.map((item) => <button key={item.value} type="button" className={goal === item.value ? "is-selected" : ""} onClick={() => { setGoal(item.value); setStep(2); }}>{item.label}<span aria-hidden="true">↙</span></button>)}</div><Link className="text-link" href="#catalog">انتخاب مستقیم از کاتالوگ ↙</Link></div>}
      {step === 2 && <div className="wizard-step"><h3>از کدام دسته شروع کنیم؟</h3><div className="wizard-options">{categories.map((item) => <button key={item.id} type="button" className={category === item.slug ? "is-selected" : ""} onClick={() => chooseCategory(item.slug)}>{item.title}<span aria-hidden="true">↙</span></button>)}</div><Button className="wizard-back" variant="ghost" onClick={() => setStep(1)}>→ مرحله قبل</Button></div>}
      {step === 3 && <div className="wizard-step"><h3>چه چیزی برای شما مهم‌تر است؟</h3><div className="wizard-options">{preferences.map((item) => <button key={item.value} type="button" className={preference === item.value ? "is-selected" : ""} onClick={() => setPreference(item.value)}>{item.label}<span aria-hidden="true">✓</span></button>)}</div><div className="wizard-result"><strong>مسیر پیشنهادی شما آماده است</strong><span>{goal} · {selectedCategory?.title ?? "همه دسته‌ها"} · {preference || "انتخاب عمومی"}</span>{preference && <div className="wizard-result-links">{recommendations.length ? recommendations.map(({ product, reason }) => <Link key={product.id} href={`/products/${product.slug}`}><b>{product.nameFa}</b><small>{reason}</small></Link>) : <EmptyState title="نتیجه‌ای با این انتخاب پیدا نشد">فیلترها را تغییر دهید یا مستقیماً کاتالوگ را ببینید.</EmptyState>}</div>}<div className="wizard-actions"><Link className="premium-button" href={selectedCategory ? `/category/${selectedCategory.slug}` : "#catalog"}>مشاهده نتایج</Link><Button className="wizard-back" variant="ghost" onClick={() => setStep(2)}>→ مرحله قبل</Button><Button variant="ghost" onClick={reset}>شروع دوباره</Button></div></div></div>}
    </>}
  </section>;
}
