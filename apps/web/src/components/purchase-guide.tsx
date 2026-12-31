"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCategories, getProducts, type Category, type Product } from "../lib/api";
import { Button, EmptyState } from "./ui";

const goals = ["شناخت کلی محصولات", "مقایسه چند انتخاب", "شروع از یک دسته مشخص"];
const preferences = ["اطلاعات ساختاریافته", "قیمت و موجودی", "خواندن توضیحات محصول"];

export function PurchaseGuide() {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [category, setCategory] = useState("");
  const [preference, setPreference] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { void Promise.all([getCategories(), getProducts()]).then(([categoryResult, productResult]) => { setCategories(categoryResult.data); setProducts(productResult.data); }).catch(() => undefined); }, []);
  const selectedCategory = categories.find((item) => item.slug === category);
  const resultProducts = useMemo(() => selectedCategory ? products.filter((item) => item.categoryId === selectedCategory.id).slice(0, 3) : products.slice(0, 3), [products, selectedCategory]);
  const reset = () => { setStep(1); setGoal(""); setCategory(""); setPreference(""); };
  return <section className="purchase-guide" aria-labelledby="purchase-guide-title"><div className="purchase-guide-head"><div><span className="section-index">/ مسیر راهنمای خرید</span><h2 id="purchase-guide-title">از نیاز خود شروع کنید.</h2><p>این راهنما به شما کمک می‌کند در کاتالوگ واقعی حرکت کنید؛ تشخیص پزشکی یا پیشنهاد درمانی انجام نمی‌دهد.</p></div><div className="guide-progress" aria-label={`مرحله ${step.toLocaleString("fa-IR")} از ۳`}><span className={step >= 1 ? "is-active" : ""}>۱</span><i /><span className={step >= 2 ? "is-active" : ""}>۲</span><i /><span className={step >= 3 ? "is-active" : ""}>۳</span></div></div>{step === 1 && <div className="wizard-step"><h3>هدف شما چیست؟</h3><div className="wizard-options">{goals.map((item) => <button key={item} type="button" className={goal === item ? "is-selected" : ""} onClick={() => { setGoal(item); setStep(2); }}>{item}<span aria-hidden="true">↙</span></button>)}</div></div>}{step === 2 && <div className="wizard-step"><h3>از کدام دسته شروع کنیم؟</h3>{categories.length ? <div className="wizard-options">{categories.map((item) => <button key={item.id} type="button" className={category === item.slug ? "is-selected" : ""} onClick={() => { setCategory(item.slug); setStep(3); }}>{item.title}<span aria-hidden="true">↙</span></button>)}</div> : <EmptyState title="دسته‌بندی عمومی هنوز ثبت نشده است">می‌توانید مستقیم کاتالوگ را ببینید.</EmptyState>}<button type="button" className="wizard-back" onClick={() => setStep(1)}>→ مرحله قبل</button></div>}{step === 3 && <div className="wizard-step"><h3>چه چیزی برای شما مهم‌تر است؟</h3><div className="wizard-options">{preferences.map((item) => <button key={item} type="button" className={preference === item ? "is-selected" : ""} onClick={() => setPreference(item)}>{item}<span aria-hidden="true">✓</span></button>)}</div><div className="wizard-result"><strong>مسیر پیشنهادی شما آماده است</strong><span>{goal} · {selectedCategory?.title ?? "همه دسته‌ها"} · {preference || "انتخاب عمومی"}</span>{resultProducts.length > 0 && <div className="wizard-result-links">{resultProducts.map((item) => <Link key={item.id} href={`/products/${item.slug}`}>{item.nameFa} ↗</Link>)}</div>}<div className="wizard-actions"><Link className="premium-button" href={selectedCategory ? `/category/${selectedCategory.slug}` : "#catalog"}>مشاهده نتایج</Link><Button variant="ghost" onClick={() => setStep(2)}>→ مرحله قبل</Button><Button variant="ghost" onClick={reset}>شروع دوباره</Button></div></div></div>}</section>;
}
