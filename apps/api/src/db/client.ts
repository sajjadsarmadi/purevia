import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "../config.js";
import type { Brand, Category, DemoItem, InventoryBatch, Product } from "./schema.js";

type Row = Record<string, unknown>;

function mapDemo(row: Row | undefined): DemoItem | undefined {
  if (!row) return undefined;
  return { id: Number(row.id), name: String(row.name), description: String(row.description), createdAt: String(row.created_at), updatedAt: String(row.updated_at) };
}

function parseAttributes(value: unknown): Record<string, string> {
  try {
    const parsed = JSON.parse(String(value ?? "{}"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.fromEntries(Object.entries(parsed).map(([key, item]) => [key, String(item)])) : {};
  } catch { return {}; }
}

function mapProduct(row: Row | undefined): (Product & { brandNameFa: string; categoryTitle: string; primaryMediaId: string | null; attributes: Record<string, string> }) | undefined {
  if (!row) return undefined;
  return {
    id: String(row.id), nameFa: String(row.name_fa), nameEn: String(row.name_en ?? ""), slug: String(row.slug), sku: String(row.sku),
    brandId: row.brand_id ? String(row.brand_id) : null, categoryId: row.category_id ? String(row.category_id) : null,
    shortDescription: String(row.short_description ?? ""), fullDescription: String(row.full_description ?? ""), attributesJson: String(row.attributes_json ?? "{}"),
    priceMinor: Number(row.price_minor), currency: String(row.currency), isPublished: Number(row.is_published), stockStatus: String(row.stock_status),
    seoTitle: String(row.seo_title ?? ""), seoDescription: String(row.seo_description ?? ""), canonicalUrl: String(row.canonical_url ?? ""),
    createdAt: String(row.created_at), updatedAt: String(row.updated_at), brandNameFa: String(row.brand_name_fa ?? ""), categoryTitle: String(row.category_title ?? ""),
    primaryMediaId: row.primary_media_id ? String(row.primary_media_id) : null, attributes: parseAttributes(row.attributes_json)
  } as Product & { brandNameFa: string; categoryTitle: string; primaryMediaId: string | null; attributes: Record<string, string> };
}

const productSelect = `SELECT p.*, b.name_fa AS brand_name_fa, c.title AS category_title,
  (SELECT pm.media_id FROM product_media pm WHERE pm.product_id = p.id AND pm.is_primary = 1 ORDER BY pm.sort_order LIMIT 1) AS primary_media_id
  FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id`;

function mapBrand(row: Row | undefined): Brand | undefined { if (!row) return undefined; return { id: String(row.id), nameFa: String(row.name_fa), nameEn: String(row.name_en ?? ""), slug: String(row.slug), description: String(row.description ?? ""), logoMediaId: row.logo_media_id ? String(row.logo_media_id) : null, isPublished: Number(row.is_published), createdAt: String(row.created_at), updatedAt: String(row.updated_at) } as Brand; }
function mapCategory(row: Row | undefined): Category | undefined { if (!row) return undefined; return { id: String(row.id), title: String(row.title), slug: String(row.slug), description: String(row.description ?? ""), parentId: row.parent_id ? String(row.parent_id) : null, displayOrder: Number(row.display_order), isPublished: Number(row.is_published), seoTitle: String(row.seo_title ?? ""), seoDescription: String(row.seo_description ?? ""), createdAt: String(row.created_at), updatedAt: String(row.updated_at) } as Category; }
function mapBatch(row: Row): InventoryBatch { return { id: String(row.id), productId: String(row.product_id), batchNo: String(row.batch_no), quantity: Number(row.quantity), purchasePriceMinor: Number(row.purchase_price_minor), salePriceMinor: row.sale_price_minor === null ? null : Number(row.sale_price_minor), currency: String(row.currency), receivedAt: String(row.received_at), expiresAt: row.expires_at ? String(row.expires_at) : null, status: String(row.status), createdAt: String(row.created_at) } as InventoryBatch; }

export function createDb(databasePath = config.databasePath) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const sqlite = new DatabaseSync(databasePath);
  sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  const db = {
    getDemo(id: number) { return mapDemo(sqlite.prepare("SELECT id, name, description, created_at, updated_at FROM demo_items WHERE id = ?").get(id) as Row | undefined); },
    insertDemo(item: { id: number; name: string; description: string; createdAt: string; updatedAt: string }) { sqlite.prepare("INSERT INTO demo_items (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(item.id, item.name, item.description, item.createdAt, item.updatedAt); },
    updateDemo(id: number, name: string, updatedAt: string) { sqlite.prepare("UPDATE demo_items SET name = ?, updated_at = ? WHERE id = ?").run(name, updatedAt, id); return mapDemo(sqlite.prepare("SELECT id, name, description, created_at, updated_at FROM demo_items WHERE id = ?").get(id) as Row | undefined); },

    listProducts(filters: { search?: string; brandSlug?: string; categorySlug?: string; publishedOnly?: boolean } = {}) {
      const where: string[] = [];
      const values: string[] = [];
      if (filters.publishedOnly) where.push("p.is_published = 1");
      if (filters.search) { where.push("(p.name_fa LIKE ? OR p.name_en LIKE ? OR p.sku LIKE ?)"); const term = `%${filters.search}%`; values.push(term, term, term); }
      if (filters.brandSlug) { where.push("b.slug = ?"); values.push(filters.brandSlug); }
      if (filters.categorySlug) { where.push("c.slug = ?"); values.push(filters.categorySlug); }
      const sql = `${productSelect}${where.length ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY p.updated_at DESC`;
      return sqlite.prepare(sql).all(...values).map((row) => mapProduct(row as Row));
    },
    getProductBySlug(slug: string) { return mapProduct(sqlite.prepare(`${productSelect} WHERE p.slug = ?`).get(slug) as Row | undefined); },
    getProductById(id: string) { return mapProduct(sqlite.prepare(`${productSelect} WHERE p.id = ?`).get(id) as Row | undefined); },
    createProduct(input: { id: string; nameFa: string; nameEn: string; slug: string; sku: string; brandId: string | null; categoryId: string | null; shortDescription: string; fullDescription: string; attributesJson: string; priceMinor: number; currency: string; isPublished: number; seoTitle: string; seoDescription: string; canonicalUrl: string; }) {
      const now = new Date().toISOString();
      sqlite.prepare(`INSERT INTO products (id,name_fa,name_en,slug,sku,brand_id,category_id,short_description,full_description,attributes_json,price_minor,currency,is_published,stock_status,seo_title,seo_description,canonical_url,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'out_of_stock',?,?,?,?,?)`).run(input.id, input.nameFa, input.nameEn, input.slug, input.sku, input.brandId, input.categoryId, input.shortDescription, input.fullDescription, input.attributesJson, input.priceMinor, input.currency, input.isPublished, input.seoTitle, input.seoDescription, input.canonicalUrl, now, now);
      return mapProduct(sqlite.prepare(`${productSelect} WHERE p.id = ?`).get(input.id) as Row);
    },
    updateProduct(id: string, input: Partial<{ nameFa: string; nameEn: string; slug: string; sku: string; brandId: string | null; categoryId: string | null; shortDescription: string; fullDescription: string; attributesJson: string; priceMinor: number; currency: string; isPublished: number; seoTitle: string; seoDescription: string; canonicalUrl: string }>) {
      const fields: Record<string, unknown> = { name_fa: input.nameFa, name_en: input.nameEn, slug: input.slug, sku: input.sku, brand_id: input.brandId, category_id: input.categoryId, short_description: input.shortDescription, full_description: input.fullDescription, attributes_json: input.attributesJson, price_minor: input.priceMinor, currency: input.currency, is_published: input.isPublished, seo_title: input.seoTitle, seo_description: input.seoDescription, canonical_url: input.canonicalUrl };
      const set = Object.entries(fields).filter(([, value]) => value !== undefined);
      if (set.length) sqlite.prepare(`UPDATE products SET ${set.map(([key]) => `${key} = ?`).join(", ")}, updated_at = ? WHERE id = ?`).run(...set.map(([, value]) => value as string | number | null), new Date().toISOString(), id);
      return mapProduct(sqlite.prepare(`${productSelect} WHERE p.id = ?`).get(id) as Row | undefined);
    },

    listBrands(publishedOnly = false) { return sqlite.prepare(`SELECT * FROM brands${publishedOnly ? " WHERE is_published = 1" : ""} ORDER BY name_fa`).all().map((row) => mapBrand(row as Row)); },
    getBrandBySlug(slug: string) { return mapBrand(sqlite.prepare("SELECT * FROM brands WHERE slug = ?").get(slug) as Row); },
    createBrand(input: { id: string; nameFa: string; nameEn: string; slug: string; description: string; isPublished: number; }) { const now = new Date().toISOString(); sqlite.prepare("INSERT INTO brands (id,name_fa,name_en,slug,description,is_published,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)").run(input.id, input.nameFa, input.nameEn, input.slug, input.description, input.isPublished, now, now); return mapBrand(sqlite.prepare("SELECT * FROM brands WHERE id = ?").get(input.id) as Row); },
    listCategories(publishedOnly = false) { return sqlite.prepare(`SELECT * FROM categories${publishedOnly ? " WHERE is_published = 1" : ""} ORDER BY display_order, title`).all().map((row) => mapCategory(row as Row)); },
    getCategoryBySlug(slug: string) { return mapCategory(sqlite.prepare("SELECT * FROM categories WHERE slug = ?").get(slug) as Row); },
    createCategory(input: { id: string; title: string; slug: string; description: string; parentId: string | null; displayOrder: number; isPublished: number; seoTitle: string; seoDescription: string; }) { const now = new Date().toISOString(); sqlite.prepare("INSERT INTO categories (id,title,slug,description,parent_id,display_order,is_published,seo_title,seo_description,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)").run(input.id, input.title, input.slug, input.description, input.parentId, input.displayOrder, input.isPublished, input.seoTitle, input.seoDescription, now, now); return mapCategory(sqlite.prepare("SELECT * FROM categories WHERE id = ?").get(input.id) as Row); },

    insertMedia(input: { id: string; filename: string; storageKey: string; mimeType: string; sizeBytes: number; altText: string; }) { sqlite.prepare("INSERT INTO media (id,filename,storage_key,mime_type,size_bytes,alt_text,created_at) VALUES (?,?,?,?,?,?,?)").run(input.id, input.filename, input.storageKey, input.mimeType, input.sizeBytes, input.altText, new Date().toISOString()); return sqlite.prepare("SELECT * FROM media WHERE id = ?").get(input.id) as Row; },
    getMedia(id: string) { return sqlite.prepare("SELECT * FROM media WHERE id = ?").get(id) as Row | undefined; },
    deleteMedia(id: string) { const dependency = sqlite.prepare("SELECT 1 FROM product_media WHERE media_id = ? LIMIT 1").get(id); if (dependency) return false; sqlite.prepare("DELETE FROM media WHERE id = ?").run(id); return true; },
    attachMedia(productId: string, mediaId: string, sortOrder: number, isPrimary: number) { if (isPrimary) sqlite.prepare("UPDATE product_media SET is_primary = 0 WHERE product_id = ?").run(productId); sqlite.prepare("INSERT OR REPLACE INTO product_media (product_id,media_id,sort_order,is_primary) VALUES (?,?,?,?)").run(productId, mediaId, sortOrder, isPrimary); },

    listBatches(productId?: string) { return sqlite.prepare(`SELECT b.*, p.name_fa AS product_name FROM inventory_batches b JOIN products p ON p.id = b.product_id${productId ? " WHERE b.product_id = ?" : ""} ORDER BY b.expires_at IS NULL, b.expires_at`).all(...(productId ? [productId] : [])).map((row) => ({ ...mapBatch(row as Row), productName: String((row as Row).product_name) })); },
    createBatch(input: { id: string; productId: string; batchNo: string; quantity: number; purchasePriceMinor: number; salePriceMinor: number | null; currency: string; receivedAt: string; expiresAt: string | null; status: string; actorUserId: string | null; }) {
      const now = new Date().toISOString(); sqlite.exec("BEGIN IMMEDIATE");
      try { sqlite.prepare("INSERT INTO inventory_batches (id,product_id,batch_no,quantity,purchase_price_minor,sale_price_minor,currency,received_at,expires_at,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)").run(input.id,input.productId,input.batchNo,input.quantity,input.purchasePriceMinor,input.salePriceMinor,input.currency,input.receivedAt,input.expiresAt,input.status,now); if (input.quantity) sqlite.prepare("INSERT INTO inventory_movements (id,batch_id,delta_quantity,reason,reference,actor_user_id,created_at) VALUES (?,?,?,?,?,?,?)").run(crypto.randomUUID(),input.id,input.quantity,"initial","batch-create",input.actorUserId,now); this.refreshStockStatus(input.productId); sqlite.exec("COMMIT"); } catch (error) { sqlite.exec("ROLLBACK"); throw error; }
      return mapBatch(sqlite.prepare("SELECT * FROM inventory_batches WHERE id = ?").get(input.id) as Row);
    },
    moveInventory(input: { id: string; batchId: string; deltaQuantity: number; reason: string; reference: string; actorUserId: string | null; }) {
      sqlite.exec("BEGIN IMMEDIATE");
      try { const batch = sqlite.prepare("SELECT product_id, quantity, status FROM inventory_batches WHERE id = ?").get(input.batchId) as Row | undefined; if (!batch) throw new Error("BATCH_NOT_FOUND"); if (String(batch.status) !== "active") throw new Error("BATCH_NOT_ACTIVE"); const next = Number(batch.quantity) + input.deltaQuantity; if (next < 0) throw new Error("NEGATIVE_STOCK"); sqlite.prepare("UPDATE inventory_batches SET quantity = ? WHERE id = ?").run(next,input.batchId); sqlite.prepare("INSERT INTO inventory_movements (id,batch_id,delta_quantity,reason,reference,actor_user_id,created_at) VALUES (?,?,?,?,?,?,?)").run(input.id,input.batchId,input.deltaQuantity,input.reason,input.reference,input.actorUserId,new Date().toISOString()); this.refreshStockStatus(String(batch.product_id)); sqlite.exec("COMMIT"); return sqlite.prepare("SELECT * FROM inventory_batches WHERE id = ?").get(input.batchId) as Row; } catch (error) { sqlite.exec("ROLLBACK"); throw error; }
    },
    refreshStockStatus(productId: string) { const quantity = Number((sqlite.prepare("SELECT COALESCE(SUM(quantity),0) AS total FROM inventory_batches WHERE product_id = ? AND status = 'active'").get(productId) as Row).total); const status = quantity <= 0 ? "out_of_stock" : quantity < 5 ? "low_stock" : "in_stock"; sqlite.prepare("UPDATE products SET stock_status = ?, updated_at = ? WHERE id = ?").run(status,new Date().toISOString(),productId); return status; },

    ensureLocalAdmin(adminToken: string) { if (!adminToken) return; const now = new Date().toISOString(); const permissions = [{ key: "catalog.read", name: "مشاهده کاتالوگ" }, { key: "catalog.write", name: "مدیریت کاتالوگ" }, { key: "inventory.read", name: "مشاهده انبار" }, { key: "inventory.write", name: "مدیریت انبار" }, { key: "cost.read", name: "مشاهده قیمت خرید" }, { key: "media.write", name: "مدیریت رسانه" }]; const roles = [{ id: "role-super-admin", key: "super_admin", name: "مدیر کل", grants: permissions.map((permission) => permission.key) }, { id: "role-product-inventory", key: "product_inventory_manager", name: "مدیر محصول و انبار", grants: ["catalog.read", "catalog.write", "inventory.read", "inventory.write", "media.write"] }, { id: "role-support-qa", key: "support_qa", name: "کارشناس پاسخ‌گویی و آزمون‌ها", grants: ["catalog.read"] }]; sqlite.prepare("INSERT OR IGNORE INTO users (id,email,display_name,is_active,created_at) VALUES (?,?,?,?,?)").run("local-admin","admin@localhost","مدیر محلی",1,now); for (const role of roles) sqlite.prepare("INSERT OR IGNORE INTO roles (id,role_key,name_fa) VALUES (?,?,?)").run(role.id,role.key,role.name); for (const permission of permissions) sqlite.prepare("INSERT OR IGNORE INTO permissions (id,permission_key,name_fa) VALUES (?,?,?)").run(`perm-${permission.key}`,permission.key,permission.name); for (const role of roles) for (const grant of role.grants) sqlite.prepare("INSERT OR IGNORE INTO role_permissions (role_id,permission_id) VALUES (?,?)").run(role.id,`perm-${grant}`); sqlite.prepare("INSERT OR IGNORE INTO user_roles (user_id,role_id) VALUES (?,?)").run("local-admin","role-super-admin"); sqlite.prepare("INSERT INTO api_tokens (id,user_id,token_hash,is_active,created_at) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET token_hash=excluded.token_hash,is_active=1").run("token-local-admin","local-admin",crypto.createHash("sha256").update(adminToken).digest("hex"),1,now); },
    authContext(token: string | undefined) { if (!token) return undefined; const hash = crypto.createHash("sha256").update(token).digest("hex"); const user = sqlite.prepare("SELECT u.id,u.email,u.display_name FROM api_tokens t JOIN users u ON u.id=t.user_id WHERE t.token_hash=? AND t.is_active=1 AND u.is_active=1").get(hash) as Row | undefined; if (!user) return undefined; const permissions = sqlite.prepare("SELECT DISTINCT p.permission_key FROM permissions p JOIN role_permissions rp ON rp.permission_id=p.id JOIN user_roles ur ON ur.role_id=rp.role_id WHERE ur.user_id=?").all(String(user.id)).map((row) => String((row as Row).permission_key)); return { userId: String(user.id), email: String(user.email), displayName: String(user.display_name), permissions }; }
  };
  return { sqlite, db };
}

export type AppDb = ReturnType<typeof createDb>["db"];
