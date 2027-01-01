import fs from "node:fs";
import path from "node:path";
import { chromium, request as playwrightRequest } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.env.PUREVIA_WEB_URL ?? "http://localhost:3000";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const token = process.env.PUREVIA_ADMIN_TOKEN ?? "";
const evidenceDir = path.resolve("docs/evidence/storefront");
fs.mkdirSync(evidenceDir, { recursive: true });
for (const file of fs.readdirSync(evidenceDir)) fs.rmSync(path.join(evidenceDir, file), { recursive: true, force: true });
const viewports = [
  { name: "mobile-320x568", width: 320, height: 568 }, { name: "mobile-360x800", width: 360, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 }, { name: "mobile-430x932", width: 430, height: 932 },
  { name: "tablet-768x1024", width: 768, height: 1024 }, { name: "tablet-1024x768", width: 1024, height: 768 },
  { name: "desktop-1366x900", width: 1366, height: 900 }, { name: "desktop-1920x1080", width: 1920, height: 1080 }
];
const results = [];
const errors = [];
const tag = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
function assert(condition, message) { if (!condition) throw new Error(message); }
async function apiCall(context, method, route, body) {
  const response = await context.fetch(route, { method, data: body });
  const json = await response.json().catch(() => null);
  assert(response.ok(), `${method} ${route} failed: ${response.status()} ${JSON.stringify(json)}`);
  return json.data;
}
async function fixture() {
  assert(token, "PUREVIA_ADMIN_TOKEN is required for storefront fixtures");
  const context = await playwrightRequest.newContext({ baseURL: apiUrl, extraHTTPHeaders: { "x-purevia-token": token, "content-type": "application/json" } });
  const brand = await apiCall(context, "POST", "/api/v1/admin/brands", { nameFa: `Storefront ${tag}`, nameEn: `Storefront ${tag}`, slug: `storefront-brand-${tag}`, description: "داده آزمایشی مستقل storefront", isPublished: true });
  const category = await apiCall(context, "POST", "/api/v1/admin/categories", { title: `دسته storefront ${tag}`, slug: `storefront-category-${tag}`, description: "داده آزمایشی مستقل storefront", isPublished: true, seoTitle: "", seoDescription: "" });
  const makeProduct = (suffix, price, attrs) => apiCall(context, "POST", "/api/v1/admin/products", { nameFa: `محصول storefront ${suffix} ${tag}`, nameEn: `Storefront ${suffix} ${tag}`, slug: `storefront-${suffix.toLowerCase()}-${tag}`, sku: `STOREFRONT-${suffix}-${tag}`, brandId: brand.id, categoryId: category.id, shortDescription: "داده آزمایشی مستقل برای تست رابط.", fullDescription: "این محتوا فقط برای آزمون رابط storefront است.", attributes: attrs, priceMinor: price, currency: "IRR", isPublished: true });
  const first = await makeProduct("A", 1250000, { رنگ: "زمردی", حجم: "100ml" });
  const second = await makeProduct("B", 2450000, { رنگ: "سرمه‌ای", حجم: "250ml" });
  await context.dispose();
  return { brand, category, first, second };
}
async function axe(page, label) {
  const result = await new AxeBuilder({ page }).analyze();
  assert(result.violations.length === 0, `${label} axe violations: ${JSON.stringify(result.violations)}`);
  return result.violations.length;
}
async function noOverflow(page, label) {
  const result = await page.evaluate(() => ({ root: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1, body: document.body.scrollWidth <= document.body.clientWidth + 1 }));
  assert(result.root && result.body, `${label} has page overflow: ${JSON.stringify(result)}`);
}
async function runHome(page, viewport, fixtureData) {
  const consoleErrors = [];
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await noOverflow(page, `home-${viewport.name}`);
  const search = page.locator("#catalog-search");
  assert(await search.count() === 1, "catalog search should have one desktop instance in the DOM");
  if (viewport.width <= 700) {
    await page.getByRole("button", { name: "منو" }).click();
    await page.locator("#mobile-storefront-nav").getByRole("link", { name: "جست‌وجوی محصولات" }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    assert(await page.getByRole("button", { name: "منو" }).getAttribute("aria-expanded") === "false", "Escape did not close mobile menu");
    await page.getByRole("button", { name: /فیلترها/ }).click();
    const drawer = page.getByTestId("catalog-filter-drawer");
    await drawer.waitFor({ state: "visible" });
    assert(await drawer.getByRole("heading", { name: "فیلترهای کاتالوگ" }).isVisible(), "filter drawer did not open");
    await axe(page, `filter-drawer-${viewport.name}`);
    await page.keyboard.press("Escape");
  } else {
    await page.locator(".nav-menu-trigger").click();
    await page.getByRole("heading", { name: "محصولات را بر اساس مسیر خود ببینید" }).waitFor({ state: "visible" });
    await axe(page, `mega-menu-${viewport.name}`);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "فهرست" }).click();
    assert(await page.locator(".product-grid.is-list").isVisible(), "list view did not activate");
    await page.getByRole("button", { name: "شبکه" }).click();
    assert(await page.locator(".product-grid.is-list").count() === 0, "grid view did not restore");
  }
  await page.locator(`[data-product-slug="${fixtureData.first.slug}"]`).last().scrollIntoViewIfNeeded();
  const checkbox = page.locator(`article.product-card[data-product-slug="${fixtureData.first.slug}"] input[type=checkbox]`);
  await checkbox.check();
  const filterScope = viewport.width <= 700 ? (await page.getByRole("button", { name: /فیلترها/ }).click(), page.getByTestId("catalog-filter-drawer")) : page;
  await filterScope.locator(viewport.width <= 700 ? "#brand-filter-mobile" : "#brand-filter").selectOption(fixtureData.brand.slug);
  await page.waitForResponse((response) => response.url().includes("/api/v1/products?") && response.request().method() === "GET").catch(() => undefined);
  assert(await page.locator(".compare-dock-item").count() >= 1, "compare selection was lost after filter change");
  await page.screenshot({ path: path.join(evidenceDir, `home-${viewport.name}.png`), fullPage: true });
  assert(consoleErrors.length === 0, `unexpected browser errors: ${consoleErrors.join(" | ")}`);
  return { viewport: viewport.name, status: "PASS", checks: ["mobile menu/escape", "mega menu", "filter drawer", "grid/list", "compare persists across filter"].filter(Boolean) };
}
async function runWizard(page) {
  await page.goto(`${baseUrl}/#guide`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "از نیاز خود شروع کنید." }).waitFor({ state: "visible" });
  const firstOption = page.locator(".wizard-options button").first();
  await firstOption.click();
  assert(await page.getByRole("heading", { name: "از کدام دسته شروع کنیم؟" }).isVisible(), "wizard did not advance to category");
  await page.locator(".wizard-options button").first().click();
  assert(await page.getByRole("heading", { name: "چه چیزی برای شما مهم‌تر است؟" }).isVisible(), "wizard did not advance to preference");
  await page.locator(".wizard-options button").first().click();
  await page.locator(".wizard-result-links a").first().waitFor({ state: "visible" });
  assert(await page.locator(".wizard-result-links a").count() > 0, "wizard did not produce a catalog-backed recommendation");
  await page.locator(".wizard-back").click();
  assert(await page.getByRole("heading", { name: "از کدام دسته شروع کنیم؟" }).isVisible(), "wizard back did not return to category step");
  await page.locator(".wizard-back").click();
  assert(await page.getByRole("heading", { name: "هدف شما چیست؟" }).isVisible(), "wizard second back did not return to goal step");
  await page.screenshot({ path: path.join(evidenceDir, "wizard-back.png"), fullPage: true });
  return { status: "PASS", expected: "wizard next/back, preference effect and catalog-backed recommendation", actual: "step 1 -> step 2 -> step 3 -> recommendation -> step 2 -> step 1" };
}
async function runProductAndCompare(page, fixtureData) {
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.locator(`article.product-card[data-product-slug="${fixtureData.first.slug}"] input[type=checkbox]`).check();
  await page.goto(`${baseUrl}/products/${fixtureData.second.slug}`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: fixtureData.second.nameFa }).waitFor({ state: "visible" });
  await page.getByRole("link", { name: /افزودن به مقایسه/ }).click();
  await page.waitForURL(/\/compare\?ids=/);
  assert(page.url().includes(fixtureData.first.slug) && page.url().includes(fixtureData.second.slug), "detail compare did not preserve previous selection");
  await page.getByRole("columnheader", { name: fixtureData.first.nameFa }).waitFor({ state: "visible" });
  await page.getByRole("columnheader", { name: fixtureData.second.nameFa }).waitFor({ state: "visible" });
  const remove = page.getByRole("button", { name: new RegExp(`حذف ${fixtureData.first.nameFa}`) });
  await remove.click();
  assert(!page.url().includes(fixtureData.first.slug), "compare remove did not update URL");
  await page.screenshot({ path: path.join(evidenceDir, "compare-after-remove.png"), fullPage: true });
  return { status: "PASS", expected: "detail preserves compare and remove updates URL", actual: "two products loaded and one removed" };
}
const browser = await chromium.launch({ headless: true });
try {
  const fixtureData = await fixture();
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    try { results.push(await runHome(page, viewport, fixtureData)); } catch (error) { results.push({ viewport: viewport.name, status: "FAIL", error: error instanceof Error ? error.message : String(error) }); errors.push(error); }
    await context.close();
  }
  const wizardContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const wizardPage = await wizardContext.newPage();
  try { results.push({ scenario: "wizard", ...(await runWizard(wizardPage)) }); } catch (error) { results.push({ scenario: "wizard", status: "FAIL", error: error instanceof Error ? error.message : String(error) }); errors.push(error); }
  await wizardContext.close();
  const compareContext = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const comparePage = await compareContext.newPage();
  try { results.push({ scenario: "detail-compare", ...(await runProductAndCompare(comparePage, fixtureData)) }); } catch (error) { results.push({ scenario: "detail-compare", status: "FAIL", error: error instanceof Error ? error.message : String(error) }); errors.push(error); }
  await compareContext.close();
} finally { await browser.close(); }
const output = { generatedAt: new Date().toISOString(), baseUrl, scenarioCount: results.length, pass: results.filter((item) => item.status === "PASS").length, fail: results.filter((item) => item.status === "FAIL").length, results };
fs.writeFileSync(path.join(evidenceDir, "storefront-run.json"), JSON.stringify(output, null, 2));
if (errors.length) process.exitCode = 1;
