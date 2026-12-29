export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type Product = {
  id: string; nameFa: string; nameEn: string; slug: string; sku: string; brandId: string | null; categoryId: string | null; shortDescription: string; fullDescription: string; priceMinor: number; currency: string; isPublished: number; stockStatus: string; seoTitle: string; seoDescription: string; canonicalUrl: string; brandNameFa: string; categoryTitle: string; primaryMediaId: string | null; attributes: Record<string, string>; updatedAt: string;
};
export type Brand = { id: string; nameFa: string; nameEn: string; slug: string; description: string; isPublished: number };
export type Category = { id: string; title: string; slug: string; description: string; parentId: string | null; displayOrder: number; isPublished: number; seoTitle: string; seoDescription: string };
export type DemoItem = { id: number; name: string; description: string; createdAt: string; updatedAt: string };

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, { ...init, cache: "no-store" });
    if (!response.ok) { const body = await response.json().catch(() => null) as { error?: { message?: string } } | null; throw new Error(body?.error?.message ?? "ارتباط با سرویس برقرار نشد."); }
    return response.json() as Promise<T>;
  } catch (error) {
    if (error instanceof Error && error.message !== "Failed to fetch") throw error;
    throw new Error("ارتباط با سرویس برقرار نشد.");
  }
}

export function getDemo() { return apiRequest<{ data: DemoItem }>("/api/v1/demo"); }
export function updateDemo(id: number, name: string) { return apiRequest<{ data: DemoItem }>(`/api/v1/demo/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) }); }
export function getProducts(query = "") { return apiRequest<{ data: Product[] }>(`/api/v1/products${query ? `?${query}` : ""}`); }
export function getProduct(slug: string) { return apiRequest<{ data: Product }>(`/api/v1/products/${encodeURIComponent(slug)}`); }
export function getBrands() { return apiRequest<{ data: Brand[] }>("/api/v1/brands"); }
export function getCategories() { return apiRequest<{ data: Category[] }>("/api/v1/categories"); }

export type AdminClient = { token: string };
export function adminHeaders(client: AdminClient) { return { "content-type": "application/json", "x-purevia-token": client.token }; }
export function adminGetProducts(client: AdminClient) { return apiRequest<{ data: Product[] }>("/api/v1/admin/products", { headers: adminHeaders(client) }); }
export function adminCreateProduct(client: AdminClient, body: unknown) { return apiRequest<{ data: Product }>("/api/v1/admin/products", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminUpdateProduct(client: AdminClient, id: string, body: unknown) { return apiRequest<{ data: Product }>(`/api/v1/admin/products/${id}`, { method: "PATCH", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminGetBrands(client: AdminClient) { return apiRequest<{ data: Brand[] }>("/api/v1/admin/brands", { headers: adminHeaders(client) }); }
export function adminGetCategories(client: AdminClient) { return apiRequest<{ data: Category[] }>("/api/v1/admin/categories", { headers: adminHeaders(client) }); }
export function adminCreateBrand(client: AdminClient, body: unknown) { return apiRequest<{ data: Brand }>("/api/v1/admin/brands", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminCreateCategory(client: AdminClient, body: unknown) { return apiRequest<{ data: Category }>("/api/v1/admin/categories", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminGetBatches(client: AdminClient) { return apiRequest<{ data: Array<Record<string, unknown>> }>("/api/v1/admin/inventory/batches", { headers: adminHeaders(client) }); }
export function adminCreateBatch(client: AdminClient, body: unknown) { return apiRequest<{ data: Record<string, unknown> }>("/api/v1/admin/inventory/batches", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminCreateMedia(client: AdminClient, body: unknown) { return apiRequest<{ data: Record<string, unknown> }>("/api/v1/admin/media", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }

export function adminCreateMovement(client: AdminClient, body: unknown) { return apiRequest<{ data: Record<string, unknown> }>("/api/v1/admin/inventory/movements", { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
export function adminAttachMedia(client: AdminClient, productId: string, body: unknown) { return apiRequest<{ data: Record<string, unknown> }>(`/api/v1/admin/products/${encodeURIComponent(productId)}/media`, { method: "POST", headers: adminHeaders(client), body: JSON.stringify(body) }); }
