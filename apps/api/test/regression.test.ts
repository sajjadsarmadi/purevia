import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { createDb } from "../src/db/client.js";

describe("regression API behavior", () => {
  it("returns 404 for unpublished and missing public products", async () => {
    const { sqlite, db } = createDb(":memory:"); sqlite.exec(fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), "../src/db/migrations.sql"), "utf8"));
    db.createProduct({ id: "hidden", nameFa: "مخفی", nameEn: "Hidden", slug: "hidden", sku: "H-1", brandId: null, categoryId: null, shortDescription: "", fullDescription: "", attributesJson: "{}", priceMinor: 1, currency: "IRR", isPublished: 0, seoTitle: "", seoDescription: "", canonicalUrl: "" });
    const app = await buildApp(db);
    expect((await app.inject({ method: "GET", url: "/api/v1/products/hidden" })).statusCode).toBe(404);
    expect((await app.inject({ method: "GET", url: "/api/v1/products/missing" })).statusCode).toBe(404);
    await app.close(); sqlite.close();
  });
});
