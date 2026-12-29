import { integer, sqliteTable, text, primaryKey, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const demoItemColumnNames = ["id", "name", "description", "created_at", "updated_at"] as const;

export const demoItems = sqliteTable("demo_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  displayName: text("display_name").notNull(),
  isActive: integer("is_active").notNull().default(1),
  createdAt: text("created_at").notNull()
}, (table) => ({ emailUnique: uniqueIndex("idx_users_email").on(table.email) }));

export const roles = sqliteTable("roles", {
  id: text("id").primaryKey(),
  roleKey: text("role_key").notNull(),
  nameFa: text("name_fa").notNull()
}, (table) => ({ keyUnique: uniqueIndex("idx_roles_key").on(table.roleKey) }));

export const permissions = sqliteTable("permissions", {
  id: text("id").primaryKey(),
  permissionKey: text("permission_key").notNull(),
  nameFa: text("name_fa").notNull()
}, (table) => ({ keyUnique: uniqueIndex("idx_permissions_key").on(table.permissionKey) }));

export const userRoles = sqliteTable("user_roles", {
  userId: text("user_id").notNull(),
  roleId: text("role_id").notNull()
}, (table) => ({ pk: primaryKey({ columns: [table.userId, table.roleId] }) }));

export const rolePermissions = sqliteTable("role_permissions", {
  roleId: text("role_id").notNull(),
  permissionId: text("permission_id").notNull()
}, (table) => ({ pk: primaryKey({ columns: [table.roleId, table.permissionId] }) }));

export const apiTokens = sqliteTable("api_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  tokenHash: text("token_hash").notNull(),
  isActive: integer("is_active").notNull().default(1),
  createdAt: text("created_at").notNull()
}, (table) => ({ hashUnique: uniqueIndex("idx_api_tokens_hash").on(table.tokenHash) }));

export const media = sqliteTable("media", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  storageKey: text("storage_key").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  altText: text("alt_text").notNull().default(""),
  createdAt: text("created_at").notNull()
}, (table) => ({ storageUnique: uniqueIndex("idx_media_storage_key").on(table.storageKey) }));

export const brands = sqliteTable("brands", {
  id: text("id").primaryKey(),
  nameFa: text("name_fa").notNull(),
  nameEn: text("name_en").notNull().default(""),
  slug: text("slug").notNull(),
  description: text("description").notNull().default(""),
  logoMediaId: text("logo_media_id"),
  isPublished: integer("is_published").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
}, (table) => ({ slugUnique: uniqueIndex("idx_brands_slug").on(table.slug) }));

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  description: text("description").notNull().default(""),
  parentId: text("parent_id"),
  displayOrder: integer("display_order").notNull().default(0),
  isPublished: integer("is_published").notNull().default(1),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
}, (table) => ({ slugUnique: uniqueIndex("idx_categories_slug").on(table.slug), parentIndex: index("idx_categories_parent").on(table.parentId) }));

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  nameFa: text("name_fa").notNull(),
  nameEn: text("name_en").notNull().default(""),
  slug: text("slug").notNull(),
  sku: text("sku").notNull(),
  brandId: text("brand_id"),
  categoryId: text("category_id"),
  shortDescription: text("short_description").notNull().default(""),
  fullDescription: text("full_description").notNull().default(""),
  attributesJson: text("attributes_json").notNull().default("{}"),
  priceMinor: integer("price_minor").notNull(),
  currency: text("currency").notNull().default("IRR"),
  isPublished: integer("is_published").notNull().default(0),
  stockStatus: text("stock_status").notNull().default("out_of_stock"),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  canonicalUrl: text("canonical_url").notNull().default(""),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
}, (table) => ({ slugUnique: uniqueIndex("idx_products_slug").on(table.slug), skuUnique: uniqueIndex("idx_products_sku").on(table.sku), brandIndex: index("idx_products_brand").on(table.brandId), categoryIndex: index("idx_products_category").on(table.categoryId) }));

export const productMedia = sqliteTable("product_media", {
  productId: text("product_id").notNull(),
  mediaId: text("media_id").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isPrimary: integer("is_primary").notNull().default(0)
}, (table) => ({ pk: primaryKey({ columns: [table.productId, table.mediaId] }) }));

export const inventoryBatches = sqliteTable("inventory_batches", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  batchNo: text("batch_no").notNull(),
  quantity: integer("quantity").notNull(),
  purchasePriceMinor: integer("purchase_price_minor").notNull(),
  salePriceMinor: integer("sale_price_minor"),
  currency: text("currency").notNull().default("IRR"),
  receivedAt: text("received_at").notNull(),
  expiresAt: text("expires_at"),
  status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull()
}, (table) => ({ productIndex: index("idx_batches_product").on(table.productId), uniqueBatch: uniqueIndex("idx_batches_product_batch").on(table.productId, table.batchNo) }));

export const inventoryMovements = sqliteTable("inventory_movements", {
  id: text("id").primaryKey(),
  batchId: text("batch_id").notNull(),
  deltaQuantity: integer("delta_quantity").notNull(),
  reason: text("reason").notNull(),
  reference: text("reference").notNull().default(""),
  actorUserId: text("actor_user_id"),
  createdAt: text("created_at").notNull()
}, (table) => ({ batchIndex: index("idx_movements_batch").on(table.batchId, table.createdAt) }));

export type DemoItem = typeof demoItems.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type InventoryBatch = typeof inventoryBatches.$inferSelect;
