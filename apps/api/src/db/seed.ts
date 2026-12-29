import { createDb } from "./client.js";

const { db, sqlite } = createDb();
try {
  if (!db.getDemo(1)) {
    const now = new Date().toISOString();
    db.insertDemo({ id: 1, name: "Purevia demo item", description: "Synthetic data for stage 1.1", createdAt: now, updatedAt: now });
    console.log("Seed record inserted.");
  } else {
    console.log("Seed record already exists; no changes made.");
  }
} finally {
  sqlite.close();
}
