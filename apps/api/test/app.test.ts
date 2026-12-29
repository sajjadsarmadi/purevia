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

describe("Purevia API", () => {
  it("keeps the SQL migration aligned with the Drizzle schema columns", () => {
    const sqlite = new DatabaseSync(":memory:");
    const migration = fs.readFileSync(path.join(currentDir, "../src/db/migrations.sql"), "utf8");
    sqlite.exec(migration);
    const columns = sqlite.prepare("PRAGMA table_info(demo_items)").all().map((row) => String((row as { name: unknown }).name));
    expect(columns).toEqual([...demoItemColumnNames]);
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
});
