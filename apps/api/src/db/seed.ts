import { createDb, type AppDb } from "./client.js";
import { config } from "../config.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function seedLocal(db: AppDb, adminToken = config.adminToken) {
  db.ensureLocalAdmin(adminToken);
  if (!db.getBrandBySlug("forever")) db.createBrand({ id: "brand-forever", nameFa: "Forever", nameEn: "Forever", slug: "forever", description: "داده آزمایشی برند؛ اطلاعات تجاری واقعی هنوز وارد نشده است.", isPublished: 0 });
  if (!db.getCategoryBySlug("sample-products")) db.createCategory({ id: "category-sample-products", title: "محصولات آزمایشی", slug: "sample-products", description: "دسته آزمایشی برای بررسی مسیر کاتالوگ.", parentId: null, displayOrder: 1, isPublished: 0, seoTitle: "محصولات آزمایشی Purevia", seoDescription: "داده آزمایشی کاتالوگ Purevia" });
  if (!db.getProductBySlug("purevia-sample-product")) db.createProduct({ id: "product-sample-001", nameFa: "محصول آزمایشی پیوریوا", nameEn: "Purevia Sample Product", slug: "purevia-sample-product", sku: "PV-SAMPLE-001", brandId: "brand-forever", categoryId: "category-sample-products", shortDescription: "این رکورد کاملاً آزمایشی است و جایگزین اطلاعات واقعی محصول نیست.", fullDescription: "تا زمان دریافت داده معتبر، مشخصات واقعی محصولات وارد نمی‌شود.", attributesJson: JSON.stringify({ وضعیت: "آزمایشی", منبع: "seed محلی" }), priceMinor: 0, currency: "IRR", isPublished: 0, seoTitle: "محصول آزمایشی پیوریوا", seoDescription: "رکورد آزمایشی Purevia", canonicalUrl: "" });
}

export function runSeed() {
  const { db, sqlite } = createDb();
  try { seedLocal(db); console.log("Seed completed."); } finally { sqlite.close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) runSeed();
