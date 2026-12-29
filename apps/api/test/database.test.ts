import fs from "node:fs";
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "../src/db/client.js";
import { seedLocal } from "../src/db/seed.js";

const migration = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/db/migrations.sql"), "utf8");

describe("database integrity", () => {
  it("runs migration and seed repeatedly without duplicate synthetic rows", () => {
    const { sqlite, db } = createDb(":memory:");
    sqlite.exec(migration); seedLocal(db, "db-test-token"); sqlite.exec(migration); seedLocal(db, "db-test-token");
    expect((sqlite.prepare("SELECT COUNT(*) AS count FROM brands").get() as { count: number }).count).toBe(1);
    expect((sqlite.prepare("SELECT COUNT(*) AS count FROM categories").get() as { count: number }).count).toBe(1);
    expect((sqlite.prepare("SELECT COUNT(*) AS count FROM products").get() as { count: number }).count).toBe(1);
    expect((sqlite.prepare("PRAGMA foreign_key_check").all())).toHaveLength(0);
    sqlite.close();
  });

  it("enforces foreign keys and monetary/inventory checks", () => {
    const { sqlite } = createDb(":memory:"); sqlite.exec(migration);
    expect(() => sqlite.prepare("INSERT INTO products (id,name_fa,slug,sku,price_minor,created_at,updated_at) VALUES (?,?,?,?,?,?,?)").run("p", "p", "p", "p", -1, "now", "now")).toThrow();
    expect(() => sqlite.prepare("INSERT INTO inventory_batches (id,product_id,batch_no,quantity,purchase_price_minor,received_at,created_at) VALUES (?,?,?,?,?,?,?)").run("b", "missing", "b", 1, 1, "now", "now")).toThrow();
    expect(() => sqlite.prepare("INSERT INTO inventory_movements (id,batch_id,delta_quantity,reason,created_at) VALUES (?,?,?,?,?)").run("m", "missing", 0, "bad", "now")).toThrow();
    sqlite.close();
  });

  it("keeps every migration table's required columns present", () => {
    const { sqlite } = createDb(":memory:"); sqlite.exec(migration);
    const expected: Record<string, string[]> = {
      users: ["id", "email", "display_name", "is_active", "created_at"],
      roles: ["id", "role_key", "name_fa"],
      permissions: ["id", "permission_key", "name_fa"],
      media: ["id", "filename", "storage_key", "mime_type", "size_bytes", "alt_text", "created_at"],
      brands: ["id", "name_fa", "name_en", "slug", "description", "logo_media_id", "is_published", "created_at", "updated_at"],
      categories: ["id", "title", "slug", "description", "parent_id", "display_order", "is_published", "seo_title", "seo_description", "created_at", "updated_at"],
      products: ["id", "name_fa", "name_en", "slug", "sku", "brand_id", "category_id", "short_description", "full_description", "attributes_json", "price_minor", "currency", "is_published", "stock_status", "seo_title", "seo_description", "canonical_url", "created_at", "updated_at"],
      inventory_batches: ["id", "product_id", "batch_no", "quantity", "purchase_price_minor", "sale_price_minor", "currency", "received_at", "expires_at", "status", "created_at"],
      inventory_movements: ["id", "batch_id", "delta_quantity", "reason", "reference", "actor_user_id", "created_at"]
    };
    for (const [table, columns] of Object.entries(expected)) expect(sqlite.prepare(`PRAGMA table_info(${table})`).all().map((row) => String((row as { name: string }).name))).toEqual(columns);
    sqlite.close();
  });
});
