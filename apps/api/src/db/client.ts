import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { config } from "../config.js";
import type { DemoItem } from "./schema.js";

function mapDemo(row: Record<string, unknown> | undefined): DemoItem | undefined {
  if (!row) return undefined;
  return {
    id: Number(row.id),
    name: String(row.name),
    description: String(row.description),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

export function createDb(databasePath = config.databasePath) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const sqlite = new DatabaseSync(databasePath);
  sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  const db = {
    getDemo(id: number) {
      return mapDemo(sqlite.prepare("SELECT id, name, description, created_at, updated_at FROM demo_items WHERE id = ?").get(id) as Record<string, unknown> | undefined);
    },
    insertDemo(item: { id: number; name: string; description: string; createdAt: string; updatedAt: string }) {
      sqlite.prepare("INSERT INTO demo_items (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").run(item.id, item.name, item.description, item.createdAt, item.updatedAt);
    },
    updateDemo(id: number, name: string, updatedAt: string) {
      sqlite.prepare("UPDATE demo_items SET name = ?, updated_at = ? WHERE id = ?").run(name, updatedAt, id);
      return mapDemo(sqlite.prepare("SELECT id, name, description, created_at, updated_at FROM demo_items WHERE id = ?").get(id) as Record<string, unknown> | undefined);
    }
  };
  return { sqlite, db };
}

export type AppDb = ReturnType<typeof createDb>["db"];
