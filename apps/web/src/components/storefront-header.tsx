"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getBrands, getCategories, type Brand, type Category } from "../lib/api";

/** Shared storefront navigation. Cart/account links stay visibly inactive until their APIs exist. */
export function StorefrontHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([getBrands(), getCategories()]).then(([brandResult, categoryResult]) => {
      if (!active) return;
      setBrands(brandResult.data);
      setCategories(categoryResult.data);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (menuOpen || megaOpen) {
        setMenuOpen(false);
        setMegaOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen, megaOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = oldOverflow; };
  }, [menuOpen]);

  const closeMenus = () => { setMenuOpen(false); setMegaOpen(false); };
  const categoryLinks = categories.slice(0, 6);
  const brandLinks = brands.slice(0, 4);

  return <header className={`storefront-header ${menuOpen || megaOpen ? "is-open" : ""}`}>
    <div className="storefront-header-inner">
      <Link className="brand storefront-brand" href="/" aria-label="Purevia، صفحه اصلی">
        <span className="brand-mark brand-mark-word" aria-hidden="true">PV</span><span className="brand-wordmark">PUREVIA</span>
      </Link>
      <nav className="storefront-nav" aria-label="منوی اصلی">
        <Link href="/#catalog">فروشگاه</Link>
        <button className="nav-menu-trigger" type="button" aria-expanded={megaOpen} aria-controls="storefront-mega-menu" onClick={() => setMegaOpen((value) => !value)}>محصولات <span aria-hidden="true">⌄</span></button>
        <Link href="/#guide">راهنمای انتخاب</Link>
        <Link href="/#about">درباره Purevia</Link>
        <Link href="/compare">مقایسه</Link>
      </nav>
      <div className="storefront-actions">
        <Link className="header-icon-link" href="/#catalog-search" aria-label="جست‌وجوی محصولات">⌕</Link>
        <Link className="header-icon-link" href="/compare" aria-label="مقایسه محصولات">⇄</Link>
        <span className="header-coming-soon" title="در مرحله سفارش فعال می‌شود">سبد خرید</span>
        <button ref={menuButtonRef} className="ui-button ui-button-ghost ui-button-sm mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-storefront-nav" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? "بستن" : "منو"}</button>
      </div>
    </div>
    <div id="storefront-mega-menu" className="storefront-mega-menu" hidden={!megaOpen}>
      <div className="mega-menu-inner">
        <div><span className="section-index">/ دسته‌بندی</span><h2>محصولات را بر اساس مسیر خود ببینید</h2><Link className="text-link" href="/#catalog" onClick={closeMenus}>مشاهده کاتالوگ ↙</Link></div>
        <div className="mega-menu-column"><strong>نوع محصول</strong>{categoryLinks.length ? categoryLinks.map((item) => <Link key={item.id} href={`/category/${item.slug}`} onClick={closeMenus}>{item.title}</Link>) : <span className="mega-menu-muted">دسته‌بندی معتبر هنوز ثبت نشده است.</span>}</div>
        <div className="mega-menu-column"><strong>برندها</strong>{brandLinks.length ? brandLinks.map((item) => <Link key={item.id} href={`/brand/${item.slug}`} onClick={closeMenus}>{item.nameFa}</Link>) : <span className="mega-menu-muted">برند عمومی هنوز ثبت نشده است.</span>}</div>
      </div>
    </div>
    <div id="mobile-storefront-nav" className="mobile-storefront-nav" hidden={!menuOpen}>
      <Link href="/#catalog" onClick={closeMenus}>فروشگاه</Link>
      <Link href="/#catalog-search" onClick={closeMenus}>جست‌وجوی محصولات</Link>
      {categoryLinks.length > 0 && <div className="mobile-nav-submenu"><strong>دسته‌بندی‌ها</strong>{categoryLinks.map((item) => <Link key={item.id} href={`/category/${item.slug}`} onClick={closeMenus}>{item.title}</Link>)}</div>}
      <Link href="/#guide" onClick={closeMenus}>راهنمای انتخاب</Link>
      <Link href="/#about" onClick={closeMenus}>درباره Purevia</Link>
      <Link href="/compare" onClick={closeMenus}>مقایسه محصولات</Link>
      <span className="mobile-nav-note">حساب کاربری و خرید پس از تکمیل احراز هویت و سفارش فعال می‌شوند.</span>
    </div>
  </header>;
}
