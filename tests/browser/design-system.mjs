import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.env.PUREVIA_WEB_URL ?? "http://localhost:3000";
const evidenceDir = path.resolve("docs/evidence/browser");
fs.mkdirSync(evidenceDir, { recursive: true });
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
const results = [];
function assert(value, message) { if (!value) throw new Error(message); }
async function expectVisible(page, selector, name) { const locator = page.locator(selector); await locator.waitFor({ state: "visible" }); assert(await locator.isVisible(), `${name} is not visible`); return locator; }
async function checkOverflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    const candidates = [root, body, ...document.querySelectorAll("main, .shell, [data-layout-root]")];
    const overflowing = candidates.filter((element) => element.scrollWidth > element.clientWidth + 1).map((element) => ({ tag: element.tagName, className: element.className, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth }));
    return { viewportWidth: window.innerWidth, documentScrollWidth: root.scrollWidth, documentClientWidth: root.clientWidth, overflowing };
  });
}
async function checkAdvancedInteractions(page) {
  const tabs = page.getByRole("tab");
  assert(await page.getByRole("tablist").count() >= 2, "gallery must expose multiple independent tab groups");
  assert(await tabs.count() >= 4, "gallery must expose at least two tabs per group");
  const ids = await page.locator("[id]").evaluateAll((elements) => elements.map((element) => element.id));
  assert(new Set(ids).size === ids.length, "all DOM ids must be unique");
  const labels = await page.locator("label[for]").evaluateAll((elements) => elements.map((element) => element.getAttribute("for")));
  assert(labels.every((id) => id && ids.includes(id)), "every label must reference an existing unique control");
  const beforeTab = await page.locator('[role="tabpanel"]').first().innerText();
  await tabs.first().focus();
  await page.keyboard.press("ArrowLeft");
  assert(await page.locator('[role="tab"][aria-selected="true"]').count() === 1, "tab selection must expose one active tab");
  assert((await page.locator('[role="tabpanel"]').first().innerText()) !== beforeTab, "Arrow navigation must change tab content");
  for (const tab of await page.getByRole("tab").all()) assert(await tab.getAttribute("aria-controls") && await page.locator(`#${await tab.getAttribute("aria-controls")}`).count() === 1, "each tab must control one panel");

  const dialogTrigger = await expectVisible(page, '[data-testid="dialog-demo-trigger"]', "dialog trigger");
  await dialogTrigger.focus();
  await page.keyboard.press("Enter");
  const dialog = await expectVisible(page, '[data-testid="dialog-demo"]', "dialog");
  assert(await dialog.getAttribute("role") === "dialog", "dialog must have role=dialog");
  const activeInside = await page.evaluate(() => { const dialog = document.querySelector('[data-testid="dialog-demo"]'); return Boolean(dialog && dialog.contains(document.activeElement)); });
  assert(activeInside, "focus must move into dialog");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert(await page.evaluate(() => document.activeElement?.getAttribute("data-testid") === "dialog-demo-trigger"), "focus must return to dialog trigger");

  const drawerTrigger = await expectVisible(page, '[data-testid="drawer-demo-trigger"]', "drawer trigger");
  await drawerTrigger.focus();
  await page.keyboard.press("Enter");
  const drawer = await expectVisible(page, '[data-testid="drawer-demo"]', "drawer");
  assert(await drawer.getAttribute("role") === "dialog", "drawer must expose a dialog role");
  assert(await page.evaluate(() => { const d = document.querySelector('[data-testid="drawer-demo"]'); return Boolean(d && d.contains(document.activeElement)); }), "focus must move into drawer");
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  assert(await page.evaluate(() => document.activeElement?.getAttribute("data-testid") === "drawer-demo-trigger"), "focus must return to drawer trigger");

  const toastTrigger = await expectVisible(page, '[data-testid="toast-demo-trigger"]', "toast trigger");
  await toastTrigger.focus();
  await page.keyboard.press("Enter");
  const toast = await expectVisible(page, '[data-testid="toast-demo"]', "toast");
  assert(["status", "alert"].includes(await toast.getAttribute("role")), "toast must have status or alert role");
  await toast.getByRole("button", { name: /بستن|close/i }).first().press("Enter").catch(() => undefined);

  const pagination = await expectVisible(page, '[data-testid="pagination-demo"]', "pagination");
  const paginationButtons = pagination.getByRole("button");
  assert(await paginationButtons.count() >= 3, "pagination needs previous, pages, and next controls");
  await paginationButtons.nth(1).focus();
  await page.keyboard.press("Enter");
  assert(await pagination.locator('[aria-current="page"]').count() === 1, "pagination must expose aria-current");

  const expiry = await expectVisible(page, '[data-testid="expiry-demo"]', "expiry display");
  assert((await expiry.innerText()).trim().length > 0, "expiry display must contain a readable date/status");
  const table = await expectVisible(page, '[data-testid="table-demo"]', "table");
  assert(await table.getByRole("columnheader").count() >= 1, "table must expose semantic column headers");
}
async function runViewport(viewport, reducedMotion) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: reducedMotion ? "reduce" : "no-preference" });
  const page = await context.newPage();
  const consoleErrors = [];
  const fontRequests = [];
  page.on("pageerror", (error) => consoleErrors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("request", (request) => { if (request.url().includes("Vazirmatn-wght.woff2")) fontRequests.push(request.url()); });
  try {
    await page.goto(`${baseUrl}/design-system`, { waitUntil: "networkidle" });
    assert(await page.locator("html").getAttribute("dir") === "rtl", "design system must be RTL");
    const overflow = await checkOverflow(page);
    assert(overflow.overflowing.length === 0, `root overflow at ${viewport.name}: ${JSON.stringify(overflow.overflowing)}`);
    const font = await page.evaluate(() => { const family = getComputedStyle(document.body).fontFamily; return { family, fontStatus: document.fonts.status, loadedFaces: Array.from(document.fonts).length, localReady: document.fonts.status === "loaded" && Array.from(document.fonts).length > 0 }; });
    assert(/Vazirmatn/i.test(font.family), "body must use the local Persian font stack");
    assert(font.localReady, "the local Persian font face must be loaded, not merely named in CSS");
    assert(fontRequests.length > 0, "the local Persian font file must be requested by the browser");
    assert(fontRequests.every((url) => new URL(url).hostname === new URL(baseUrl).hostname), "font must not load from an external host");
    const axe = await new AxeBuilder({ page }).analyze();
    assert(axe.violations.length === 0, `axe violations at ${viewport.name}: ${JSON.stringify(axe.violations)}`);
    await checkAdvancedInteractions(page);
    assert(consoleErrors.length === 0, `unexpected browser console errors at ${viewport.name}: ${JSON.stringify(consoleErrors)}`);
    if (reducedMotion) {
      const motion = await page.evaluate(() => ({ reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, animations: document.getAnimations().length }));
      assert(motion.reduced, "reduced-motion media preference was not applied");
    }
    await page.screenshot({ path: path.join(evidenceDir, `DS-${viewport.name}-${reducedMotion ? "reduced" : "normal"}.png`), fullPage: true });
    results.push({ status: "PASS", viewport: viewport.name, reducedMotion, overflow, font, fontRequests, axeViolations: axe.violations.length, consoleErrors });
  } catch (error) {
    await page.screenshot({ path: path.join(evidenceDir, `DS-${viewport.name}-${reducedMotion ? "reduced" : "normal"}-FAIL.png`), fullPage: true }).catch(() => undefined);
    results.push({ status: "FAIL", viewport: viewport.name, reducedMotion, error: String(error), consoleErrors });
    throw error;
  } finally { await context.close(); await browser.close(); }
}
try {
  for (const viewport of viewports) await runViewport(viewport, false);
  for (const viewport of [viewports[1], viewports[3]]) await runViewport(viewport, true);
} finally {
  const payload = { runScope: "Purevia Stage 1.3 design-system final completion", baseUrl, viewports, results, generatedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(evidenceDir, "design-system-run.json"), JSON.stringify(payload, null, 2));
}
