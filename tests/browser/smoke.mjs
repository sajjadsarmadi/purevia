import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { chromium, request as playwrightRequest } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const repoRoot = path.resolve(".");
const baseUrl = process.env.PUREVIA_WEB_URL ?? "http://localhost:3000";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const adminToken = process.env.PUREVIA_ADMIN_TOKEN ?? "";
const evidenceDir = path.resolve("docs/evidence/browser");
fs.mkdirSync(evidenceDir, { recursive: true });
for (const file of fs.readdirSync(evidenceDir)) fs.rmSync(path.join(evidenceDir, file), { recursive: true, force: true });
const viewports = [
  { name: "mobile-320x568", width: 320, height: 568 },
  { name: "mobile-360x800", width: 360, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "mobile-430x932", width: 430, height: 932 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "tablet-1024x768", width: 1024, height: 768 },
  { name: "desktop-1366x900", width: 1366, height: 900 },
  { name: "desktop-1920x1080", width: 1920, height: 1080 }
];
const reducedViewports = viewports.filter((item) => ["mobile-390x844", "desktop-1366x900"].includes(item.name));
const results = [];
const browserErrors = [];
let fixture;
let editedProduct;
let apiRestart = null;

function assert(condition, message) { if (!condition) throw new Error(message); }
function nowTag() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
function slugsFromCards(page) { return page.locator("article.product-card h3 a").evaluateAll((links) => links.map((link) => link.getAttribute("href")?.split("/").pop()).filter(Boolean)); }
async function waitForHealth(timeout = 15000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try { const response = await fetch(`${apiUrl}/health`); if (response.ok) return true; } catch { /* expected while starting */ }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`API health did not become ready within ${timeout}ms`);
}
async function waitForHealthDown(timeout = 8000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try { await fetch(`${apiUrl}/health`); } catch { return true; }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("API process did not stop");
}
async function apiCall(context, method, route, body) {
  const response = await context.fetch(route, { method, data: body });
  const json = await response.json().catch(() => null);
  assert(response.ok(), `${method} ${route} failed with ${response.status()}: ${JSON.stringify(json)}`);
  return json.data;
}
async function createFixture() {
  assert(adminToken, "PUREVIA_ADMIN_TOKEN is required for the acceptance fixture");
  const context = await playwrightRequest.newContext({ baseURL: apiUrl, extraHTTPHeaders: { "x-purevia-token": adminToken, "content-type": "application/json" } });
  const tag = nowTag();
  const brandA = await apiCall(context, "POST", "/api/v1/admin/brands", { nameFa: `برند A ${tag}`, nameEn: `Brand A ${tag}`, slug: `qg-final-brand-a-${tag}`, description: "داده آزمایشی QG02", isPublished: true });
  const brandB = await apiCall(context, "POST", "/api/v1/admin/brands", { nameFa: `برند B ${tag}`, nameEn: `Brand B ${tag}`, slug: `qg-final-brand-b-${tag}`, description: "داده آزمایشی QG02", isPublished: true });
  const categoryA = await apiCall(context, "POST", "/api/v1/admin/categories", { title: `دسته A ${tag}`, slug: `qg-final-category-a-${tag}`, description: "داده آزمایشی QG02", isPublished: true });
  const categoryB = await apiCall(context, "POST", "/api/v1/admin/categories", { title: `دسته B ${tag}`, slug: `qg-final-category-b-${tag}`, description: "داده آزمایشی QG02", isPublished: true });
  const makeProduct = (name, slug, brandId, categoryId, priceMinor, attributes) => apiCall(context, "POST", "/api/v1/admin/products", { nameFa: name, nameEn: name, slug, sku: `QG-FINAL-${slug}`, brandId, categoryId, shortDescription: "محصول آزمایشی برای آزمون پذیرش", fullDescription: "این داده فقط برای آزمون است.", attributes, priceMinor, currency: "IRR", isPublished: true });
  const compareA = await makeProduct(`محصول مقایسه A ${tag}`, `qg-final-compare-a-${tag}`, brandA.id, categoryA.id, 1200, { رنگ: "آبی", حجم: "100ml" });
  const compareB = await makeProduct(`محصول مقایسه B ${tag}`, `qg-final-compare-b-${tag}`, brandA.id, categoryA.id, 2400, { رنگ: "قرمز", حجم: "250ml", رایحه: "نعنا" });
  const brandBProduct = await makeProduct(`محصول برند B ${tag}`, `qg-final-brand-b-product-${tag}`, brandB.id, categoryA.id, 3300, { رنگ: "سبز" });
  const categoryBProduct = await makeProduct(`محصول دسته B ${tag}`, `qg-final-category-b-product-${tag}`, brandA.id, categoryB.id, 4400, { رنگ: "زرد" });
  await context.dispose();
  return { tag, brandA, brandB, categoryA, categoryB, compareA, compareB, brandBProduct, categoryBProduct };
}
async function axe(page) { const result = await new AxeBuilder({ page }).analyze(); assert(result.violations.length === 0, `axe violations: ${JSON.stringify(result.violations)}`); return { count: result.violations.length, violations: result.violations }; }
async function viewportContext() { return browser.newContext({ viewport: { width: 360, height: 800 } }); }
async function loginAdmin(page) {
  await page.goto(`${baseUrl}/admin`, { waitUntil: "networkidle" });
  await page.getByPlaceholder("ADMIN_TOKEN").fill(adminToken);
  await page.getByRole("heading", { name: "فهرست محصولات" }).waitFor({ state: "visible" });
}
async function visibleSet(page) { return new Set(await slugsFromCards(page)); }
async function assertNoRootOverflow(page, label) {
  const result = await page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    const candidates = [root, body, ...document.querySelectorAll("main, .shell, [data-layout-root]")];
    return candidates.filter((element) => element.scrollWidth > element.clientWidth + 1).map((element) => ({ tag: element.tagName, className: element.className, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth, children: [...element.children].map((child) => ({ tag: child.tagName, className: child.className, scrollWidth: child.scrollWidth, clientWidth: child.clientWidth, rect: Math.round(child.getBoundingClientRect().width) })).filter((child) => child.scrollWidth > child.clientWidth + 1) }));
  });
  assert(result.length === 0, `root overflow on ${label}: ${JSON.stringify(result)}`);
}
async function selectAndWait(page, selector, value, scope = page) {
  await Promise.all([
    page.waitForResponse((response) => response.url().includes("/api/v1/products?") && response.request().method() === "GET"),
    scope.locator(selector).selectOption(value)
  ]);
  await page.waitForTimeout(100);
}
async function runScenarioA(page, viewport) {
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await assertNoRootOverflow(page, `catalog-${viewport.name}`);
  await page.getByRole("link", { name: new RegExp(fixture.compareA.nameFa) }).waitFor({ state: "visible" });
  const filterScope = viewport.width <= 700 ? (await page.getByRole("button", { name: /فیلترها/ }).click(), page.getByTestId("catalog-filter-drawer")) : page;
  const filterSelector = (selector) => viewport.width <= 700 ? `${selector}-mobile` : selector;
  await selectAndWait(page, filterSelector("#brand-filter"), fixture.brandA.slug, filterScope);
  const brandSlugs = await visibleSet(page);
  assert(brandSlugs.has(fixture.compareA.slug) && brandSlugs.has(fixture.compareB.slug), "brand filter omitted expected Brand A products");
  assert(!brandSlugs.has(fixture.brandBProduct.slug), "brand filter leaked Brand B product");
  await filterScope.locator(filterSelector("#brand-filter")).selectOption("");
  await selectAndWait(page, filterSelector("#category-filter"), fixture.categoryB.slug, filterScope);
  const categorySlugs = await visibleSet(page);
  assert(categorySlugs.has(fixture.categoryBProduct.slug) && !categorySlugs.has(fixture.compareA.slug), "category filter returned an incorrect result set");
  await selectAndWait(page, filterSelector("#brand-filter"), fixture.brandA.slug, filterScope);
  const intersectionSlugs = await visibleSet(page);
  assert(intersectionSlugs.has(fixture.categoryBProduct.slug) && !intersectionSlugs.has(fixture.compareA.slug), "combined filters are not an intersection");
  await filterScope.locator(filterSelector("#catalog-search")).fill("محصول دسته B");
  await page.waitForResponse((response) => response.url().includes("/api/v1/products?") && response.request().method() === "GET").catch(() => undefined);
  await page.getByRole("link", { name: new RegExp(fixture.categoryBProduct.nameFa) }).waitFor({ state: "visible" });
  const searchSlugs = await visibleSet(page);
  assert(searchSlugs.size === 1 && searchSlugs.has(fixture.categoryBProduct.slug), "search + filters did not isolate the expected product");
  await filterScope.locator(filterSelector("#catalog-search")).fill("نامی-که-وجود-ندارد");
  await page.getByText("محصولی با این فیلتر پیدا نشد.").waitFor({ state: "visible" });
  await filterScope.locator(filterSelector("#catalog-search")).fill("");
  await filterScope.locator(filterSelector("#brand-filter")).selectOption("");
  await filterScope.locator(filterSelector("#category-filter")).selectOption("");
  await page.getByRole("link", { name: new RegExp(fixture.compareA.nameFa) }).waitFor({ state: "visible" });
  const cleared = await visibleSet(page);
  assert(cleared.has(fixture.compareA.slug) && cleared.has(fixture.categoryBProduct.slug), "clearing filters did not restore results");
  const a11y = await axe(page);
  await page.screenshot({ path: path.join(evidenceDir, `A-${viewport.name}.png`), fullPage: true });
  return { status: "PASS", viewport: viewport.name, expected: "brand/category/search/intersection/empty/clear", actual: { brandCount: brandSlugs.size, categoryCount: categorySlugs.size, intersectionCount: intersectionSlugs.size, clearedCount: cleared.size }, axe: a11y };
}
async function runScenarioB(page, viewport) {
  await loginAdmin(page);
  await assertNoRootOverflow(page, `admin-${viewport.name}`);
  const tag = nowTag();
  const slug = `qg-final-edit-${tag}`;
  const sku = `QG-FINAL-EDIT-${tag}`;
  await page.getByPlaceholder("نام فارسی").first().fill(`محصول ویرایش اولیه ${tag}`);
  await page.getByPlaceholder("slug انگلیسی").fill(slug);
  await page.getByPlaceholder("SKU").fill(sku);
  await page.getByPlaceholder("قیمت به واحد کوچک").fill("5100");
  await page.getByPlaceholder(/ویژگی‌ها به JSON/).fill('{"رنگ":"سفید","نسخه":"اول"}');
  await page.getByRole("button", { name: "ذخیره محصول" }).click();
  await page.getByText("محصول ایجاد شد.").waitFor({ state: "visible" });
  const row = page.locator("[data-product-id]").filter({ hasText: `محصول ویرایش اولیه ${tag}` }).first();
  await row.waitFor({ state: "visible" });
  const productId = await row.getAttribute("data-product-id");
  assert(productId, "created product row has no stable id");
  await row.getByRole("button", { name: "ویرایش" }).click();
  await page.getByRole("heading", { name: "ویرایش محصول" }).waitFor({ state: "visible" });
  await page.getByPlaceholder("نام فارسی").first().fill(`محصول ویرایش نهایی ${tag}`);
  await page.getByPlaceholder("قیمت به واحد کوچک").fill("6200");
  await page.getByPlaceholder(/ویژگی‌ها به JSON/).fill('{"رنگ":"طلایی","نسخه":"دوم"}');
  await page.getByRole("button", { name: "ذخیره ویرایش" }).click();
  await page.getByText("محصول ویرایش شد.").waitFor({ state: "visible" });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByPlaceholder("ADMIN_TOKEN").fill(adminToken);
  const editedRow = page.locator(`[data-product-id="${productId}"]`);
  await editedRow.getByRole("button", { name: "ویرایش" }).click();
  await page.getByPlaceholder("نام فارسی").first().waitFor({ state: "visible" });
  assert(await page.getByPlaceholder("نام فارسی").first().inputValue() === `محصول ویرایش نهایی ${tag}`, "edited name did not persist after refresh");
  assert(await page.getByPlaceholder("قیمت به واحد کوچک").inputValue() === "6200", "edited price did not persist after refresh");
  assert((await page.getByPlaceholder(/ویژگی‌ها به JSON/).inputValue()).includes("طلایی"), "edited structured attribute did not persist after refresh");
  await page.goto(`${baseUrl}/products/${slug}`, { waitUntil: "networkidle" });
  await assertNoRootOverflow(page, `product-${viewport.name}`);
  await page.getByText(`محصول ویرایش نهایی ${tag}`).waitFor({ state: "visible" });
  assert((await page.locator("body").innerText()).includes("۶٬۲۰۰") || (await page.locator("body").innerText()).includes("6,200"), "updated price is not shown on public detail");
  assert((await page.locator("body").innerText()).includes("طلایی"), "updated attribute is not shown on public detail");
  const independent = await playwrightRequest.newContext({ baseURL: apiUrl });
  const apiProductResponse = await independent.get(`/api/v1/products/${slug}`);
  const apiProduct = await apiProductResponse.json();
  await independent.dispose();
  assert(apiProductResponse.ok() && apiProduct.data.id === productId && apiProduct.data.priceMinor === 6200, "independent API read did not confirm the same edited product");
  editedProduct = { id: productId, slug, name: `محصول ویرایش نهایی ${tag}`, priceMinor: 6200 };
  const a11y = await axe(page);
  await page.screenshot({ path: path.join(evidenceDir, `B-${viewport.name}.png`), fullPage: true });
  return { status: "PASS", viewport: viewport.name, expected: "UI create/edit/refresh/public/API persistence", actual: { id: productId, slug, name: editedProduct.name, priceMinor: editedProduct.priceMinor }, axe: a11y };
}
async function runScenarioC(page, viewport) {
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await assertNoRootOverflow(page, `catalog-compare-${viewport.name}`);
  const first = page.locator("article.product-card").filter({ hasText: fixture.compareA.nameFa }).getByRole("checkbox", { name: "مقایسه" });
  const second = page.locator("article.product-card").filter({ hasText: fixture.compareB.nameFa }).getByRole("checkbox", { name: "مقایسه" });
  await first.check(); await second.check();
  await page.getByRole("link", { name: /مشاهده مقایسه/ }).click();
  await page.waitForURL(/\/compare\?ids=/); await page.waitForLoadState("networkidle");
  await assertNoRootOverflow(page, `compare-${viewport.name}`);
  await page.getByRole("columnheader", { name: fixture.compareA.nameFa }).waitFor({ state: "visible" });
  await page.getByRole("columnheader", { name: fixture.compareB.nameFa }).waitFor({ state: "visible" });
  const headers = await page.getByRole("columnheader").allTextContents();
  const indexA = headers.findIndex((header) => header.includes(fixture.compareA.nameFa));
  const indexB = headers.findIndex((header) => header.includes(fixture.compareB.nameFa));
  assert(indexA >= 0 && indexB >= 0 && indexA !== indexB, "comparison headers did not identify two distinct columns");
  const cellIndexA = indexA - 1;
  const cellIndexB = indexB - 1;
  const priceRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "قیمت" }) });
  const priceCells = await priceRow.getByRole("cell").allTextContents();
  assert((priceCells[cellIndexA] ?? "").includes("۱٬۲۰۰") || (priceCells[cellIndexA] ?? "").includes("1,200"), "first comparison price missing or shifted");
  assert((priceCells[cellIndexB] ?? "").includes("۲٬۴۰۰") || (priceCells[cellIndexB] ?? "").includes("2,400"), "second comparison price missing or shifted");
  const colorRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "رنگ" }) });
  const colorCells = await colorRow.getByRole("cell").allTextContents();
  assert((colorCells[cellIndexA] ?? "").includes("آبی") && (colorCells[cellIndexB] ?? "").includes("قرمز"), `comparison color columns are incorrect: ${JSON.stringify(colorCells)}`);
  const scentRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "رایحه" }) });
  const scentCells = await scentRow.getByRole("cell").allTextContents();
  assert((scentCells[cellIndexA] ?? "").trim() === "—" && (scentCells[cellIndexB] ?? "").includes("نعنا"), "missing comparison value is not rendered as —");
  const a11y = await axe(page);
  await page.screenshot({ path: path.join(evidenceDir, `C-${viewport.name}.png`), fullPage: true });
  return { status: "PASS", viewport: viewport.name, expected: "two real products, prices, aligned attributes, missing value", actual: { products: [fixture.compareA.slug, fixture.compareB.slug], priceCells, colorCells, scentCells }, axe: a11y };
}
function readPid() { const file = path.join(repoRoot, "ci-logs/api.pid"); return fs.existsSync(file) ? Number(fs.readFileSync(file, "utf8").trim()) : null; }
function terminatePid(pid) {
  if (!pid || Number.isNaN(pid)) return;
  try { execFileSync("pkill", ["-TERM", "-f", "dist/src/server.js"]); } catch { /* no matching API process is also acceptable */ }
  try { execFileSync("pkill", ["-TERM", "-P", String(pid)]); } catch { /* no child process is also acceptable */ }
  try { process.kill(pid, "SIGTERM"); } catch { /* already stopped */ }
}
async function restartApi() {
  const log = fs.openSync(path.join(evidenceDir, "api-restart.log"), "a");
  const child = spawn(process.execPath, ["apps/api/dist/src/server.js"], { cwd: repoRoot, env: process.env, stdio: ["ignore", log, log], detached: false });
  await waitForHealth();
  return child;
}
async function runScenarioD(page, viewport) {
  let outageStarted = false;
  try {
    await page.goto(`${baseUrl}/demo`, { waitUntil: "networkidle" });
    await assertNoRootOverflow(page, `demo-${viewport.name}`);
    await page.locator("#demo-name").waitFor({ state: "visible" });
    const apiPid = readPid();
    assert(apiPid, "ci-logs/api.pid is required for isolated API outage test");
    terminatePid(apiPid);
    await waitForHealthDown();
    outageStarted = true;
    const failedRequests = [];
    page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" }));
    await page.locator("#demo-name").fill(`qg-final-outage-${nowTag()}`);
    await page.getByTestId("demo-save").press("Enter");
    const errorNotice = page.locator("div.notice.error");
    const alert = page.getByRole("alert").filter({ hasText: /ارتباط با سرویس برقرار نشد/ });
    await errorNotice.waitFor({ state: "visible" });
    const errorText = await alert.innerText();
    assert(!/stack|TypeError|Error:\s|at \//i.test(errorText), "outage error exposed internal details");
    assert(/ارتباط|سرویس|ذخیره/i.test(errorText), "outage message is not user-readable");
    apiRestart = await restartApi();
    outageStarted = false;
    const retry = errorNotice.getByRole("button", { name: "تلاش مجدد" });
    await retry.focus(); await page.keyboard.press("Enter");
    await page.locator("#demo-name").waitFor({ state: "visible" });
    const recoveredValue = `qg-final-recovered-${nowTag()}`;
    await page.locator("#demo-name").fill(recoveredValue);
    await page.getByTestId("demo-save").press("Enter");
    await page.getByText(/آخرین تغییر:/).waitFor({ state: "visible" });
    await page.reload({ waitUntil: "networkidle" });
    assert(await page.locator("#demo-name").inputValue() === recoveredValue, "retry did not recover and persist data");
    const a11y = await axe(page);
    await page.screenshot({ path: path.join(evidenceDir, `D-${viewport.name}.png`), fullPage: true });
    return { status: "PASS", viewport: viewport.name, expected: "API stop, safe error, restart, keyboard retry, persistence", actual: { apiPid, errorText, recoveredValue, expectedNetworkErrors: failedRequests.length }, axe: a11y };
  } finally {
    if (outageStarted) {
      try { apiRestart = await restartApi(); } catch { /* report the original outage failure */ }
    }
  }
}
async function focusInfo(page) { return page.evaluate(() => { const element = document.activeElement; if (!element) return null; const style = getComputedStyle(element); return { tag: element.tagName, type: element.getAttribute("type"), id: element.id, text: element.textContent?.slice(0, 60), visible: style.visibility !== "hidden" && style.display !== "none", focusVisible: style.outlineStyle !== "none" || style.boxShadow !== "none" }; }); }
async function tabUntil(page, predicate, limit = 80) {
  for (let index = 0; index < limit; index += 1) { await page.keyboard.press("Tab"); const info = await focusInfo(page); if (predicate(info)) return info; }
  throw new Error("keyboard focus target was not reached");
}
async function runScenarioE(page, viewport) {
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await assertNoRootOverflow(page, `keyboard-catalog-${viewport.name}`);
  let searchFocus;
  let brandFocus;
  if (viewport.width <= 700) {
    const filterButton = page.getByRole("button", { name: /فیلترها/ });
    await filterButton.focus();
    assert((await focusInfo(page)).focusVisible, "mobile filter button focus is not visible");
    await page.keyboard.press("Enter");
    const filterScope = page.getByTestId("catalog-filter-drawer");
    const searchInput = filterScope.locator("#catalog-search-mobile");
    await searchInput.focus();
    searchFocus = await focusInfo(page);
    assert(searchFocus?.id === "catalog-search-mobile" && searchFocus.focusVisible, "mobile catalog search focus is not visibly indicated");
    await page.keyboard.type(fixture.categoryBProduct.nameFa);
    await page.getByRole("link", { name: new RegExp(fixture.categoryBProduct.nameFa) }).waitFor({ state: "visible" });
    const brandInput = filterScope.locator("#brand-filter-mobile");
    await brandInput.focus();
    brandFocus = await focusInfo(page);
    assert(brandFocus?.id === "brand-filter-mobile" && brandFocus.focusVisible, "mobile brand filter focus is not visible");
    await page.keyboard.press("Home"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
    await searchInput.fill("");
    await brandInput.selectOption("");
    await page.keyboard.press("Escape");
  } else {
    await page.locator("body").focus();
    searchFocus = await tabUntil(page, (info) => info?.id === "catalog-search");
    assert(searchFocus.focusVisible && searchFocus.visible, "catalog search focus is not visibly indicated");
    await page.keyboard.type(fixture.categoryBProduct.nameFa);
    await page.getByRole("link", { name: new RegExp(fixture.categoryBProduct.nameFa) }).waitFor({ state: "visible" });
    brandFocus = await tabUntil(page, (info) => info?.id === "brand-filter");
    assert(brandFocus.focusVisible, "brand filter focus is not visible");
    await page.keyboard.press("Home"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
    await page.locator("#catalog-search").fill("");
    await page.locator("#brand-filter").selectOption("");
  }
  const firstCheckbox = await tabUntil(page, (info) => info?.tag === "INPUT" && info?.type === "checkbox");
  assert(firstCheckbox.visible, "first compare checkbox is not reachable");
  await page.keyboard.press("Space");
  const secondCheckbox = await tabUntil(page, (info) => info?.tag === "INPUT" && info?.type === "checkbox");
  assert(secondCheckbox.visible, "second compare checkbox is not reachable");
  await page.keyboard.press("Space");
  const compareLink = await tabUntil(page, (info) => info?.text?.includes("مشاهده مقایسه"));
  assert(compareLink.focusVisible, "compare link focus is not visible");
  await page.keyboard.press("Enter"); await page.waitForURL(/\/compare\?ids=/);
  await page.getByRole("heading", { name: "محصولات کنار هم" }).waitFor({ state: "visible" });
  const a11yCatalog = await axe(page);
  await page.screenshot({ path: path.join(evidenceDir, `E-${viewport.name}-catalog.png`), fullPage: true });
  await loginAdmin(page);
  const row = page.locator("[data-product-id]").filter({ hasText: editedProduct?.name ?? "" }).first();
  await row.waitFor({ state: "visible" });
  const editButton = row.getByRole("button", { name: "ویرایش" }); await editButton.focus(); await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "ویرایش محصول" }).waitFor({ state: "visible" });
  const nameInput = page.getByPlaceholder("نام فارسی").first(); await nameInput.focus(); await page.keyboard.press("Control+A"); await page.keyboard.type(`${editedProduct.name} کیبورد`);
  const saveButton = page.getByRole("button", { name: "ذخیره ویرایش" }); await saveButton.focus(); assert((await focusInfo(page)).focusVisible, "save button focus is not visible"); await page.keyboard.press("Enter");
  await page.getByText("محصول ویرایش شد.").waitFor({ state: "visible" });
  const a11yAdmin = await axe(page);
  await page.screenshot({ path: path.join(evidenceDir, `E-${viewport.name}-admin.png`), fullPage: true });
  return { status: "PASS", viewport: viewport.name, expected: "keyboard search/filter/compare/edit/save with visible focus", actual: { searchFocus, brandFocus, firstCheckbox, secondCheckbox, compareLink, a11yCatalog, a11yAdmin } };
}

const chromiumPath = process.env.PUREVIA_CHROMIUM_PATH ?? (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
const browser = await chromium.launch({ headless: true, ...(chromiumPath ? { executablePath: chromiumPath } : {}) });
try {
  await waitForHealth();
  fixture = await createFixture();
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" }));
    for (const [id, scenario] of [["A", runScenarioA], ["B", runScenarioB], ["C", runScenarioC]]) {
      try { const result = await scenario(page, viewport); results.push({ id, ...result, consoleErrors: [...consoleErrors], failedRequests: [...failedRequests] }); }
      catch (error) { results.push({ id, status: "FAIL", viewport: viewport.name, error: error?.stack ?? String(error), consoleErrors: [...consoleErrors], failedRequests: [...failedRequests] }); }
    }
    await context.close();
  }
  for (const viewport of reducedViewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" }));
    for (const [id, scenario] of [["D", runScenarioD], ["E", runScenarioE]]) {
      try { const result = await scenario(page, viewport); results.push({ id, ...result, consoleErrors: [...consoleErrors], failedRequests: [...failedRequests] }); }
      catch (error) { results.push({ id, status: "FAIL", viewport: viewport.name, error: error?.stack ?? String(error), consoleErrors: [...consoleErrors], failedRequests: [...failedRequests] }); }
    }
    await context.close();
  }
} catch (error) {
  browserErrors.push(error?.stack ?? String(error));
} finally {
  if (apiRestart && !apiRestart.killed) apiRestart.kill("SIGTERM");
  await browser.close();
}
const report = { baseUrl, apiUrl, runScope: "Quality Gate 02 final acceptance", fixture: fixture ? { tag: fixture.tag, brandA: fixture.brandA.slug, brandB: fixture.brandB.slug, categoryA: fixture.categoryA.slug, categoryB: fixture.categoryB.slug, products: [fixture.compareA.slug, fixture.compareB.slug, fixture.brandBProduct.slug, fixture.categoryBProduct.slug] } : null, editedProduct, viewports: viewports.map(({ name, width, height }) => ({ name, width, height })), results, browserErrors, generatedAt: new Date().toISOString() };
fs.writeFileSync(path.join(evidenceDir, "browser-run.json"), `${JSON.stringify(report, null, 2)}\n`);
fs.writeFileSync(path.join(evidenceDir, "keyboard-focus.json"), `${JSON.stringify(results.filter((item) => item.id === "E"), null, 2)}\n`);
const failed = browserErrors.length > 0 || results.some((item) => item.status !== "PASS");
if (failed) process.exitCode = 1;
