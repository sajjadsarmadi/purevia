-- Canonical table shape mirrors demoItems in src/db/schema.ts.
CREATE TABLE IF NOT EXISTS demo_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
