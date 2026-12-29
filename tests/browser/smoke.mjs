import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.env.PUREVIA_WEB_URL ?? "http://localhost:3000";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const adminToken = process.env.PUREVIA_ADMIN_TOKEN ?? "";
const evidenceDir = path.resolve("docs/evidence/browser");
fs.mkdirSync(evidenceDir, { recursive: true });
fs.rmSync(path.join(evidenceDir, "browser-run.log"), { force: true });
process.on("uncaughtException", (error) => { fs.writeFileSync(path.join(evidenceDir, "browser-run-error.log"), `${error?.stack ?? error}\n`); process.exitCode = 1; });
process.on("unhandledRejection", (error) => { fs.writeFileSync(path.join(evidenceDir, "browser-run-error.log"), `${error?.stack ?? error}\n`); process.exitCode = 1; });
const viewports = [
  { name: "mobile-360x800", width: 360, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "desktop-1366x900", width: 1366, height: 900 },
  { name: "desktop-1920x1080", width: 1920, height: 1080 }
];

const browser = await chromium.launch({ headless: true });
const results = [];
let productSlug = "";
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText ?? "unknown" }));
    const checks = {};

    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    checks.rtl = await page.locator("html[dir='rtl']").count() === 1;
    checks.homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-catalog.png`), fullPage: true });
    const axeHome = await new AxeBuilder({ page }).analyze();
    checks.homeAxeViolations = axeHome.violations.length; checks.homeAxeDetails = axeHome.violations;

    await page.goto(`${baseUrl}/demo`, { waitUntil: "networkidle" });
    const demoInput = page.locator("#demo-name");
    await demoInput.waitFor({ state: "visible" });
    await page.getByTestId("demo-save").waitFor({ state: "visible" });
    await page.waitForTimeout(500);
    const before = await demoInput.inputValue();
    const marker = ` qg02-${viewport.name}`;
    await demoInput.fill(`${before.replace(/ qg02-.*$/, "")}${marker}`);
    const demoUpdate = page.waitForResponse((response) => response.url().endsWith("/api/v1/demo/1") && response.request().method() === "PATCH");
    await demoInput.press("Enter");
    const demoResponse = await Promise.race([demoUpdate, page.waitForTimeout(5000).then(() => null)]);
    if (!demoResponse) checks.demoUpdateObserved = false;
    else if (!demoResponse.ok()) { checks.demoUpdateObserved = false; checks.demoUpdateStatus = demoResponse.status(); }
    else checks.demoUpdateObserved = true;
    await page.waitForTimeout(100);
    await page.reload({ waitUntil: "networkidle" });
    const after = await demoInput.inputValue();
    checks.demoPersisted = after.endsWith(marker);
    checks.demoOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-demo.png`), fullPage: true });

    await page.goto(`${baseUrl}/admin`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-admin-shell.png`), fullPage: true });
    if (adminToken) {
      await page.getByPlaceholder("ADMIN_TOKEN").fill(adminToken);
      await page.getByRole("heading", { name: "فهرست محصولات" }).waitFor({ state: "visible" });
      const slug = `qg02-${Date.now()}-${viewport.name}`;
      productSlug = slug;
      await page.getByPlaceholder("نام فارسی").first().fill("محصول آزمون مرورگر");
      await page.getByPlaceholder("slug انگلیسی").fill(slug);
      await page.getByPlaceholder("SKU").fill(`QG02-${Date.now()}`);
      await page.getByPlaceholder("قیمت به واحد کوچک").fill("1250");
      await page.getByPlaceholder(/ویژگی‌ها به JSON/).fill('{"رنگ":"آبی"}');
      await page.getByRole("button", { name: "ذخیره محصول" }).click();
      await page.getByText("محصول ایجاد شد.").waitFor({ state: "visible" });
      checks.adminProductCreated = true;
      const brandForm = page.locator("form").filter({ has: page.getByRole("heading", { name: "برند", exact: true }) }).first();
      await brandForm.getByPlaceholder("نام فارسی").fill("برند آزمون مرورگر");
      await brandForm.getByPlaceholder("نام انگلیسی").fill("Browser QA Brand");
      await brandForm.getByPlaceholder("slug").fill(`qg02-brand-${Date.now()}`);
      await brandForm.getByRole("button", { name: "ذخیره برند" }).click();
      await page.getByText("برند ایجاد شد.").waitFor({ state: "visible" });
      checks.brandCreated = true;
      const categoryForm = page.locator("form").filter({ has: page.getByRole("heading", { name: "دسته‌بندی", exact: true }) }).first();
      await categoryForm.getByPlaceholder("عنوان").fill("دسته آزمون مرورگر");
      await categoryForm.getByPlaceholder("slug").fill(`qg02-category-${Date.now()}`);
      await categoryForm.getByRole("button", { name: "ذخیره دسته‌بندی" }).click();
      await page.getByText("دسته‌بندی ایجاد شد.").waitFor({ state: "visible" });
      checks.categoryCreated = true;
      const productId = await page.locator("[data-product-id]").filter({ hasText: "محصول آزمون مرورگر" }).first().getAttribute("data-product-id");
      const batchForm = page.locator("form").filter({ hasText: "سری انبار" }).first();
      await batchForm.getByPlaceholder("شناسه محصول").fill(productId ?? "product-sample-001");
      await batchForm.getByPlaceholder("Batch / Lot").fill(`QG02-LOT-${Date.now()}`);
      await batchForm.getByPlaceholder("تعداد").fill("3");
      await batchForm.getByPlaceholder("قیمت خرید").fill("10");
      const batchResponsePromise = page.waitForResponse((response) => response.url().endsWith("/api/v1/admin/inventory/batches") && response.request().method() === "POST");
      await batchForm.getByRole("button", { name: "ثبت سری" }).click();
      const batchResponse = await batchResponsePromise;
      const batchPayload = await batchResponse.json();
      const batchId = String(batchPayload.data?.id ?? "");
      const movementForm = page.locator("form").filter({ hasText: "گردش موجودی" }).first();
      await movementForm.getByPlaceholder("شناسه سری برای گردش").fill(batchId);
      await movementForm.getByPlaceholder("تغییر تعداد (مثبت/منفی)").fill("-1");
      await movementForm.getByPlaceholder("دلیل گردش").fill("خروج آزمون مرورگر");
      const movementResponsePromise = page.waitForResponse((response) => response.url().endsWith("/api/v1/admin/inventory/movements") && response.request().method() === "POST");
      await movementForm.getByRole("button", { name: "ثبت گردش موجودی" }).click();
      const movementResponse = await movementResponsePromise;
      await page.getByRole("heading", { name: "رسانه", exact: true }).waitFor({ state: "visible" });
      await page.locator("input[type=file]").setInputFiles(path.resolve("tests/fixtures/pixel.png"));
      await page.getByRole("button", { name: "بارگذاری تصویر" }).click();
      await page.getByText(/شناسه رسانه:/).waitFor({ state: "visible" });
      const mediaText = await page.getByText(/شناسه رسانه:/).innerText();
      const mediaId = mediaText.replace("شناسه رسانه:", "").trim();
      const attachForm = page.locator("form").filter({ hasText: "اتصال رسانه" }).first();
      await attachForm.getByPlaceholder("شناسه محصول برای اتصال رسانه").fill(productId ?? "");
      await attachForm.getByPlaceholder("شناسه رسانه برای اتصال").fill(mediaId);
      await attachForm.getByRole("button", { name: "اتصال تصویر به محصول" }).click();
      await page.getByText("رسانه به محصول متصل شد.").waitFor({ state: "visible" });
      checks.mediaUploadAttempted = true;
      checks.batchCreated = Boolean(batchId);
      checks.inventoryMovementRecorded = movementResponse.ok();
      checks.mediaAttached = true;
      await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-admin.png`), fullPage: true });
      await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
      const publicSearch = page.getByLabel("جست‌وجوی محصولات");
      await publicSearch.fill("محصول آزمون مرورگر");
      await page.getByText("محصول آزمون مرورگر").first().waitFor({ state: "visible" });
      checks.publicSearch = true;
      const compareBox = page.getByLabel("مقایسه").first();
      await compareBox.check();
      await page.getByRole("link", { name: /مشاهده مقایسه/ }).click();
      await page.waitForURL(/\/compare/);
      await page.waitForLoadState("networkidle");
      checks.comparePage = await page.getByText("محصولات کنار هم").count() > 0;
      await page.goto(`${baseUrl}/products/${encodeURIComponent(slug)}`, { waitUntil: "networkidle" });
      checks.productPageLoaded = await page.getByText("محصول آزمون مرورگر").count() > 0;
      await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-product.png`), fullPage: true });
    }

    await page.keyboard.press("Tab");
    checks.focusVisibleCandidate = await page.evaluate(() => Boolean(document.activeElement && document.activeElement !== document.body));
    const axeFinal = await new AxeBuilder({ page }).analyze();
    checks.finalAxeViolations = axeFinal.violations.length; checks.finalAxeDetails = axeFinal.violations;
    const meaningfulFailedRequests = failedRequests.filter((request) => request.error !== "net::ERR_ABORTED");
    results.push({ viewport: viewport.name, checks, before, after, consoleErrors, failedRequests: meaningfulFailedRequests });
    await context.close();
  }
} finally { await browser.close(); }

const report = { baseUrl, apiUrl, adminFlow: Boolean(adminToken), productSlug, results, generatedAt: new Date().toISOString() };
fs.writeFileSync(path.join(evidenceDir, "browser-run.json"), `${JSON.stringify(report, null, 2)}\n`);
const failed = results.some(({ checks, consoleErrors, failedRequests }) => checks.rtl !== true || checks.demoUpdateObserved !== true || checks.demoPersisted !== true || checks.adminProductCreated !== true || checks.brandCreated !== true || checks.categoryCreated !== true || checks.batchCreated !== true || checks.inventoryMovementRecorded !== true || checks.mediaAttached !== true || checks.publicSearch !== true || checks.comparePage !== true || checks.productPageLoaded !== true || checks.focusVisibleCandidate !== true || checks.homeOverflow === true || checks.demoOverflow === true || checks.homeAxeViolations > 0 || checks.finalAxeViolations > 0 || consoleErrors.length > 0 || failedRequests.length > 0);
if (failed) process.exitCode = 1;
