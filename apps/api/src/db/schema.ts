import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const demoItems = sqliteTable("demo_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export type DemoItem = typeof demoItems.$inferSelect;
