import { config } from "./config.js";
import { createDb } from "./db/client.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";
import { seedLocal } from "./db/seed.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationSql = fs.readFileSync(path.join(currentDir, "db/migrations.sql"), "utf8");
const { db, sqlite } = createDb();
sqlite.exec(migrationSql);
const existing = sqlite.prepare("SELECT id FROM demo_items WHERE id = 1").get();
if (!existing) { const now = new Date().toISOString(); sqlite.prepare("INSERT INTO demo_items (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(1, "Purevia demo item", "Synthetic data for stage 1.1", now, now); }
seedLocal(db, config.adminToken);

const app = await buildApp(db, config.corsOrigin);
try {
  await app.listen({ host: config.host, port: config.port });
  console.log(`Purevia API listening on http://${config.host}:${config.port}`);
} catch (error) {
  app.log.error(error);
  sqlite.close();
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  sqlite.close();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
