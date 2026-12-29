import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "./client.js";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(currentDir, "migrations.sql"), "utf8");
const { sqlite } = createDb();
try {
  sqlite.exec(sql);
  console.log("Database migration completed.");
} finally {
  sqlite.close();
}
