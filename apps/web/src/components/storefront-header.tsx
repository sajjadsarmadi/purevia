"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "./ui";

export function StorefrontHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <header className={`storefront-header ${menuOpen ? "is-open" : ""}`}>
    <div className="storefront-header-inner">
      <Link className="brand storefront-brand" href="/" aria-label="Purevia، صفحه اصلی">
        <span className="brand-mark" aria-hidden="true">PV</span><span className="brand-wordmark">PUREVIA</span>
      </Link>
      <nav className="storefront-nav" aria-label="منوی اصلی">
        <Link href="/">فروشگاه</Link>
        <Link href="/#guide">راهنمای انتخاب</Link>
        <Link href="/#about">درباره Purevia</Link>
        <Link href="/compare">مقایسه</Link>
      </nav>
      <div className="storefront-actions">
        <Link className="header-icon-link" href="/#catalog-search" aria-label="جست‌وجوی محصولات">⌕</Link>
        <Link className="header-icon-link" href="/compare" aria-label="مقایسه محصولات">⇄</Link>
        <span className="header-coming-soon" title="در مرحله سفارش فعال می‌شود">سبد خرید</span>
        <Button className="mobile-menu-toggle" variant="ghost" size="sm" aria-expanded={menuOpen} aria-controls="mobile-storefront-nav" onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? "بستن" : "منو"}</Button>
      </div>
    </div>
    <div id="mobile-storefront-nav" className="mobile-storefront-nav" hidden={!menuOpen}>
      <Link href="/" onClick={() => setMenuOpen(false)}>فروشگاه</Link>
      <Link href="/#guide" onClick={() => setMenuOpen(false)}>راهنمای انتخاب</Link>
      <Link href="/#about" onClick={() => setMenuOpen(false)}>درباره Purevia</Link>
      <Link href="/compare" onClick={() => setMenuOpen(false)}>مقایسه محصولات</Link>
      <span className="mobile-nav-note">حساب کاربری و خرید پس از تکمیل احراز هویت و سفارش فعال می‌شوند.</span>
    </div>
  </header>;
}
