import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { createDb } from "../src/db/client.js";

const migration = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/db/migrations.sql"), "utf8");

function fixture() {
  const { sqlite, db } = createDb(":memory:");
  sqlite.exec(migration);
  db.ensureLocalAdmin("admin-token");
  db.createProduct({ id: "security-product", nameFa: "محصول امنیتی", nameEn: "Security", slug: "security-product", sku: "SEC-001", brandId: null, categoryId: null, shortDescription: "", fullDescription: "", attributesJson: "{}", priceMinor: 100, currency: "IRR", isPublished: 1, seoTitle: "", seoDescription: "", canonicalUrl: "" });
  sqlite.prepare("INSERT INTO users (id,email,display_name,is_active,created_at) VALUES (?,?,?,?,?)").run("support-user", "support@localhost", "Support", 1, new Date().toISOString());
  sqlite.prepare("INSERT INTO user_roles (user_id,role_id) VALUES (?,?)").run("support-user", "role-support-qa");
  sqlite.prepare("INSERT INTO api_tokens (id,user_id,token_hash,is_active,created_at) VALUES (?,?,?,?,?)").run("token-support", "support-user", crypto.createHash("sha256").update("support-token").digest("hex"), 1, new Date().toISOString());
  sqlite.prepare("INSERT INTO users (id,email,display_name,is_active,created_at) VALUES (?,?,?,?,?)").run("manager-user", "manager@localhost", "Manager", 1, new Date().toISOString());
  sqlite.prepare("INSERT INTO user_roles (user_id,role_id) VALUES (?,?)").run("manager-user", "role-product-inventory");
  sqlite.prepare("INSERT INTO api_tokens (id,user_id,token_hash,is_active,created_at) VALUES (?,?,?,?,?)").run("token-manager", "manager-user", crypto.createHash("sha256").update("manager-token").digest("hex"), 1, new Date().toISOString());
  return { sqlite, db };
}

describe("security and RBAC", () => {
  it("enforces backend permissions for missing, invalid, support and admin tokens", async () => {
    const { sqlite, db } = fixture();
    const app = await buildApp(db);
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/products" })).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/products", headers: { "x-purevia-token": "wrong" } })).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/products", headers: { "x-purevia-token": "support-token" } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/v1/admin/products", headers: { "x-purevia-token": "support-token" }, payload: { nameFa: "غیرمجاز", slug: "forbidden", sku: "FORBIDDEN", priceMinor: 10 } })).statusCode).toBe(403);
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "support-token" } })).statusCode).toBe(403);
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/products", headers: { "x-purevia-token": "admin-token" } })).statusCode).toBe(200);
    const batch = await app.inject({ method: "POST", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "manager-token" }, payload: { productId: "security-product", batchNo: "SEC-LOT", quantity: 2, purchasePriceMinor: 777, receivedAt: "2026-12-29T00:00:00.000Z" } });
    expect(batch.statusCode).toBe(201);
    expect(batch.json().data.purchasePriceMinor).toBeUndefined();
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "manager-token" } })).json().data[0].purchasePriceMinor).toBeUndefined();
    expect((await app.inject({ method: "GET", url: "/api/v1/admin/inventory/batches", headers: { "x-purevia-token": "admin-token" } })).json().data[0].purchasePriceMinor).toBe(777);
    await app.close(); sqlite.close();
  });

  it("rotates the local token on an explicit seed and does not log the raw token", () => {
    const { sqlite, db } = fixture();
    db.ensureLocalAdmin("rotated-token");
    expect(db.authContext("admin-token")).toBeUndefined();
    expect(db.authContext("rotated-token")?.permissions).toContain("catalog.write");
    const hash = String((sqlite.prepare("SELECT token_hash FROM api_tokens WHERE id='token-local-admin'").get() as { token_hash: string }).token_hash);
    expect(hash).not.toContain("rotated-token");
    sqlite.close();
  });

  it("rejects fake image bytes and accepts a real PNG fixture", async () => {
    const { sqlite, db } = fixture();
    const app = await buildApp(db);
    const fake = await app.inject({ method: "POST", url: "/api/v1/admin/media", headers: { "x-purevia-token": "admin-token" }, payload: { filename: "fake.png", mimeType: "image/png", dataBase64: Buffer.from("not-a-png").toString("base64") } });
    expect(fake.statusCode).toBe(400);
    const invalidBase64 = await app.inject({ method: "POST", url: "/api/v1/admin/media", headers: { "x-purevia-token": "admin-token" }, payload: { filename: "fake.png", mimeType: "image/png", dataBase64: "%%%not-base64%%%" } });
    expect(invalidBase64.statusCode).toBe(400);
    const png = await app.inject({ method: "POST", url: "/api/v1/admin/media", headers: { "x-purevia-token": "admin-token" }, payload: { filename: "pixel.png", mimeType: "image/png", dataBase64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", altText: "پیکسل" } });
    expect(png.statusCode).toBe(201);
    const mediaId = String(png.json().data.id);
    expect((await app.inject({ method: "GET", url: `/api/v1/media/${mediaId}` })).statusCode).toBe(200);
    await app.close(); sqlite.close(); fs.rmSync(path.resolve("data/uploads"), { recursive: true, force: true });
  });

  it("does not resolve a database media key outside MEDIA_ROOT", async () => {
    const { sqlite, db } = fixture();
    db.insertMedia({ id: "traversal", filename: "x.png", storageKey: "../outside.png", mimeType: "image/png", sizeBytes: 68, altText: "" });
    const app = await buildApp(db);
    expect((await app.inject({ method: "GET", url: "/api/v1/media/traversal" })).statusCode).toBe(404);
    await app.close(); sqlite.close();
  });
});
