import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "../src/app.js";
import { createDb } from "../src/db/client.js";
import { demoItemColumnNames } from "../src/db/schema.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

function testDb() {
  const { sqlite, db } = createDb(":memory:");
  sqlite.exec("CREATE TABLE demo_items (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);");
  db.insertDemo({ id: 1, name: "Test item", description: "Synthetic", createdAt: "now", updatedAt: "now" });
  return { sqlite, db };
}

function fullTestDb() {
  const { sqlite, db } = createDb(":memory:");
  const migration = fs.readFileSync(path.join(currentDir, "../src/db/migrations.sql"), "utf8");
  sqlite.exec(migration);
  db.ensureLocalAdmin("test-token");
  db.createBrand({ id: "brand-test", nameFa: "برند تست", nameEn: "Test", slug: "test-brand", description: "Synthetic", isPublished: 1 });
  db.createCategory({ id: "category-test", title: "دسته تست", slug: "test-category", description: "Synthetic", parentId: null, displayOrder: 1, isPublished: 1, seoTitle: "", seoDescription: "" });
  db.createProduct({ id: "product-test", nameFa: "محصول تست", nameEn: "Test product", slug: "test-product", sku: "TEST-001", brandId: "brand-test", categoryId: "category-test", shortDescription: "Synthetic", fullDescription: "Synthetic", attributesJson: JSON.stringify({ رنگ: "آبی" }), priceMinor: 100, currency: "IRR", isPublished: 1, seoTitle: "", seoDescription: "", canonicalUrl: "" });
  return { sqlite, db };
}

describe("Purevia API", () => {
  it("keeps the SQL migration aligned with the Drizzle schema columns", () => {
    const sqlite = new DatabaseSync(":memory:");
    const migration = fs.readFileSync(path.join(currentDir, "../src/db/migrations.sql"), "utf8");
    sqlite.exec(migration);
    const columns = sqlite.prepare("PRAGMA table_info(demo_items)").all().map((row) => String((row as { name: unknown }).name));
    expect(columns).toEqual([...demoItemColumnNames]);
    sqlite.close();
  });

  it("enforces stage 1.2 relational constraints and exact monetary integers", () => {
    const { sqlite, db } = fullTestDb();
    const productColumns = sqlite.prepare("PRAGMA table_info(products)").all() as Array<{ name: string; notnull: number }>;
    expect(productColumns.find((column) => column.name === "price_minor")?.notnull).toBe(1);
    expect(productColumns.find((column) => column.name === "sku")?.notnull).toBe(1);
    const productIndexes = sqlite.prepare("PRAGMA index_list(products)").all() as Array<{ name: string; unique: number }>;
    expect(productIndexes.filter((index) => index.unique === 1).length).toBeGreaterThanOrEqual(3);
    const batchForeignKeys = sqlite.prepare("PRAGMA foreign_key_list(inventory_batches)").all() as Array<{ table: string }>;
    expect(batchForeignKeys.some((key) => key.table === "products")).toBe(true);
    expect(() => sqlite.prepare("INSERT INTO products (id,name_fa,slug,sku,price_minor,created_at,updated_at) VALUES (?,?,?,?,?,?,?)").run("bad", "bad", "bad", "bad", -1, "now", "now")).toThrow();
    expect(db.getProductById("product-test")?.priceMinor).toBe(100);
    sqlite.close();
  });

  it("returns a safe health response", async () => {
    const { sqlite, db } = testDb();
    const app = await buildApp(db);
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok", service: "purevia-api", version: "0.1.0" });
    await app.close();
    sqlite.close();
  });

  it("reads and updates the demo record through the API", async () => {
    const { sqlite, db } = testDb();
    const app = await buildApp(db);
    const before = await app.inject({ method: "GET", url: "/api/v1/demo" });
    expect(before.statusCode).toBe(200);
    expect(before.json().data.name).toBe("Test item");
    const update = await app.inject({ method: "PATCH", url: "/api/v1/demo/1", payload: { name: "Changed item" } });
    expect(update.statusCode).toBe(200);
    expect(update.json().data.name).toBe("Changed item");
    const after = await app.inject({ method: "GET", url: "/api/v1/demo" });
    expect(after.json().data.name).toBe("Changed item");
    await app.close();
    sqlite.close();
  });

  it("hides internal details from invalid requests", async () => {
    const { sqlite, db } = testDb();
    const app = await buildApp(db);
    const response = await app.inject({ method: "PATCH", url: "/api/v1/demo/1", payload: { name: "" } });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: { code: "INVALID_REQUEST", message: "Request data is invalid." } });
    await app.close();
    sqlite.close();
  });

  it("serves the public catalog and enforces admin authorization", async () => {
    const { sqlite, db } = fullTestDb();
    const app = await buildApp(db);
    const publicResponse = await app.inject({ method: "GET", url: "/api/v1/products" });
    expect(publicResponse.statusCode).toBe(200);
    expect(publicResponse.json().data[0].slug).toBe("test-product");
    const blocked = await app.inject({ method: "POST", url: "/api/v1/admin/products", payload: { nameFa: "x", slug: "x", sku: "x", priceMinor: 1 } });
    expect(blocked.statusCode).toBe(401);
    const created = await app.inject({ method: "POST", url: "/api/v1/admin/products", headers: { "x-purevia-token": "test-token" }, payload: { nameFa: "محصول دوم", slug: "second-product", sku: "TEST-002", priceMinor: 200, attributes: { جنس: "آزمایشی" }, isPublished: true } });
    expect(created.statusCode).toBe(201);
    const duplicate = await app.inject({ method: "POST", url: "/api/v1/admin/products", headers: { "x-purevia-token": "test-token" }, payload: { nameFa: "تکراری", slug: "other-product", sku: "TEST-002", priceMinor: 200 } });
    expect(duplicate.statusCode).toBe(409);
    await app.close(); sqlite.close();
  });

  it("keeps inventory non-negative and records batch movements", async () => {
    const { sqlite, db } = fullTestDb();
    const app = await buildApp(db);
    const batch = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "test-token" }, payload: { productId: "product-test", batchNo: "LOT-1", quantity: 3, purchasePriceMinor: 50, receivedAt: "2026-12-29T00:00:00.000Z" } });
    expect(batch.statusCode).toBe(201);
    const batchId = batch.json().data.id as string;
    const negative = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/movements", headers: { "x-purevia-token": "test-token" }, payload: { batchId, deltaQuantity: -4, reason: "invalid" } });
    expect(negative.statusCode).toBe(409);
    const outbound = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/movements", headers: { "x-purevia-token": "test-token" }, payload: { batchId, deltaQuantity: -2, reason: "sale" } });
    expect(outbound.statusCode).toBe(200);
    expect(outbound.json().data.quantity).toBe(1);
    const closed = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "test-token" }, payload: { productId: "product-test", batchNo: "LOT-CLOSED", quantity: 1, purchasePriceMinor: 50, receivedAt: "2026-12-29T00:00:00.000Z", status: "closed" } });
    const closedMovement = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/movements", headers: { "x-purevia-token": "test-token" }, payload: { batchId: closed.json().data.id, deltaQuantity: -1, reason: "invalid" } });
    expect(closedMovement.statusCode).toBe(409);
    const badExpiry = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "test-token" }, payload: { productId: "product-test", batchNo: "LOT-BAD-DATE", quantity: 1, purchasePriceMinor: 50, receivedAt: "2026-12-29T00:00:00.000Z", expiresAt: "2026-12-28T00:00:00.000Z" } });
    expect(badExpiry.statusCode).toBe(400);
    await app.close(); sqlite.close();
  });

  it("returns a controlled error when the database fails", async () => {
    const { sqlite, db } = fullTestDb();
    const app = await buildApp(db);
    sqlite.close();
    const response = await app.inject({ method: "GET", url: "/api/v1/products" });
    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } });
    await app.close();
  });

  it("accepts an authorized local image upload and rejects an invalid media type", async () => {
    const { sqlite, db } = fullTestDb();
    const app = await buildApp(db);
    const invalid = await app.inject({ method: "POST", url: "/api/v1/admin/media", headers: { "x-purevia-token": "test-token" }, payload: { filename: "x.txt", mimeType: "text/plain", dataBase64: "dGVzdC10ZXN0LXRlc3Q=" } });
    expect(invalid.statusCode).toBe(400);
    const uploaded = await app.inject({ method: "POST", url: "/api/v1/admin/media", headers: { "x-purevia-token": "test-token" }, payload: { filename: "pixel.png", mimeType: "image/png", dataBase64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", altText: "تصویر تست" } });
    expect(uploaded.statusCode).toBe(201);
    const mediaId = uploaded.json().data.id as string;
    const fetched = await app.inject({ method: "GET", url: `/api/v1/media/${mediaId}` });
    expect(fetched.statusCode).toBe(200);
    expect(fetched.headers["content-type"]).toContain("image/png");
    await app.close(); sqlite.close(); fs.rmSync(path.join(currentDir, "../data/uploads"), { recursive: true, force: true });
  });
});
