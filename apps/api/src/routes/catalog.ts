import type { FastifyInstance } from "fastify";
import type { AppDb } from "../db/client.js";

export async function registerCatalogRoutes(app: FastifyInstance, db: AppDb) {
  app.get<{ Querystring: { search?: string; brand?: string; category?: string } }>("/api/v1/products", async (request) => ({ data: db.listProducts({ search: request.query.search, brandSlug: request.query.brand, categorySlug: request.query.category, publishedOnly: true }) }));
  app.get<{ Params: { slug: string } }>("/api/v1/products/:slug", async (request, reply) => { const product = db.getProductBySlug(request.params.slug); if (!product || !product.isPublished) return reply.code(404).send({ error: { code: "PRODUCT_NOT_FOUND", message: "محصول پیدا نشد." } }); return { data: product }; });
  app.get("/api/v1/brands", async () => ({ data: db.listBrands(true) }));
  app.get<{ Params: { slug: string } }>("/api/v1/brands/:slug", async (request, reply) => { const brand = db.getBrandBySlug(request.params.slug); if (!brand || !brand.isPublished) return reply.code(404).send({ error: { code: "BRAND_NOT_FOUND", message: "برند پیدا نشد." } }); return { data: brand, products: db.listProducts({ brandSlug: request.params.slug, publishedOnly: true }) }; });
  app.get("/api/v1/categories", async () => ({ data: db.listCategories(true) }));
  app.get<{ Params: { slug: string } }>("/api/v1/categories/:slug", async (request, reply) => { const category = db.getCategoryBySlug(request.params.slug); if (!category || !category.isPublished) return reply.code(404).send({ error: { code: "CATEGORY_NOT_FOUND", message: "دسته‌بندی پیدا نشد." } }); return { data: category, products: db.listProducts({ categorySlug: request.params.slug, publishedOnly: true }) }; });
}
