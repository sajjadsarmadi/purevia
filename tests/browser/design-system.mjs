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
  const tablists = await page.getByRole("tablist").all();
  let firstGroupActive;
  for (const tablist of tablists) {
    const group = tablist.locator('xpath=..');
    const groupTabs = tablist.getByRole("tab");
    assert(await groupTabs.count() >= 2, "each tablist must contain at least two tabs");
    assert(await tablist.locator('[role="tab"][aria-selected="true"]').count() === 1, "each tablist must expose exactly one active tab");
    for (const tab of await groupTabs.all()) {
      const controls = await tab.getAttribute("aria-controls");
      const linkage = await tab.evaluate((element) => { const panelId = element.getAttribute("aria-controls"); const panel = panelId ? document.getElementById(panelId) : null; return { panelId, exists: Boolean(panel), labelledBy: panel?.getAttribute("aria-labelledby") ?? null }; });
      assert(Boolean(controls && linkage.exists), `each tab must control one panel: ${JSON.stringify(linkage)}`);
      assert(linkage.labelledBy === await tab.getAttribute("id"), "tab and panel ARIA linkage must be bidirectional");
    }
    const initial = await group.locator('[role="tabpanel"]:not([hidden])').innerText();
    const activeBefore = await tablists[0].locator('[role="tab"][aria-selected="true"]').getAttribute("id");
    const first = groupTabs.first();
    await first.focus();
    await page.keyboard.press("ArrowRight");
    assert(await tablist.locator('[role="tab"][aria-selected="true"]').count() === 1, "ArrowRight must keep one active tab in the current group");
    assert((await group.locator('[role="tabpanel"]:not([hidden])').innerText()) !== initial, "ArrowRight must change current tab content");
    await page.keyboard.press("ArrowLeft");
    assert(await groupTabs.first().getAttribute("aria-selected") === "true", "ArrowLeft must return to the first tab in RTL");
    await page.keyboard.press("End");
    assert(await groupTabs.last().getAttribute("aria-selected") === "true", "End must select the last tab");
    await page.keyboard.press("Home");
    assert(await groupTabs.first().getAttribute("aria-selected") === "true", "Home must select the first tab");
    if (!firstGroupActive) firstGroupActive = activeBefore;
    if (tablist !== tablists[0]) assert(await tablists[0].locator('[role="tab"][aria-selected="true"]').getAttribute("id") === firstGroupActive, "changing a tab group must not change another group's active tab");
  }
  assert(await page.locator('[data-testid="tabs-invalid-default"] [role="tab"][aria-selected="true"]').count() === 1, "invalid default must fall back to one active tab");
  assert(await page.locator('[data-testid="tabs-empty-demo"]').getByRole("status").count() === 1, "empty tabs must expose an accessible empty state");

  const dialogTrigger = await expectVisible(page, '[data-testid="dialog-demo-trigger"]', "dialog trigger");
  await dialogTrigger.focus();
  await page.keyboard.press("Enter");
  const dialog = await expectVisible(page, '[data-testid="dialog-demo"]', "dialog");
  assert(await dialog.getAttribute("role") === "dialog", "dialog must have role=dialog");
  const activeInside = await page.evaluate(() => { const dialog = document.querySelector('[data-testid="dialog-demo"]'); return Boolean(dialog && dialog.contains(document.activeElement)); });
  assert(activeInside, "focus must move into dialog");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert(await page.evaluate(() => document.querySelector('[data-testid="dialog-demo"]')?.contains(document.activeElement) ?? false), "Tab must stay inside dialog");
  await page.keyboard.press("Shift+Tab");
  assert(await page.evaluate(() => document.querySelector('[data-testid="dialog-demo"]')?.contains(document.activeElement) ?? false), "Shift+Tab must stay inside dialog");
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
  assert(await toast.getAttribute("role") === "status", "success toast must use status role");
  await toast.getByRole("button", { name: /بستن|close/i }).first().press("Enter");
  await toast.waitFor({ state: "hidden" });
  const errorToastTrigger = await expectVisible(page, '[data-testid="toast-error-demo-trigger"]', "error toast trigger");
  await errorToastTrigger.press("Enter");
  const errorToast = await expectVisible(page, '[data-testid="toast-error-demo"]', "error toast");
  assert(await errorToast.getAttribute("role") === "alert", "error toast must use alert role");
  await errorToast.getByRole("button", { name: /بستن|close/i }).press("Enter");
  await errorToast.waitFor({ state: "hidden" });

  const pagination = await expectVisible(page, '[data-testid="pagination-demo"]', "pagination");
  const paginationButtons = pagination.getByRole("button");
  assert(await paginationButtons.count() >= 3, "pagination needs previous, pages, and next controls");
  await pagination.getByRole("button", { name: "صفحه ۲" }).press("Enter");
  assert(await pagination.getByRole("button", { name: "صفحه ۲" }).getAttribute("aria-current") === "page", "pagination must move to page two");
  await pagination.getByRole("button", { name: "بعدی" }).press("Enter");
  assert(await pagination.getByRole("button", { name: "صفحه ۳" }).getAttribute("aria-current") === "page", "pagination must move to page three");
  assert(await pagination.getByRole("button", { name: "بعدی" }).isDisabled(), "next must be disabled on the last page");

  const expiry = await expectVisible(page, '[data-testid="expiry-demo"]', "expiry display");
  assert((await expiry.innerText()).trim().length > 0, "expiry display must contain a readable date/status");
  assert((await page.getByTestId("expiry-past-demo").innerText()).includes("منقضی"), "an expiry less than a day past must be expired");
  assert((await page.getByTestId("expiry-invalid-demo").innerText()).includes("نامعتبر"), "invalid expiry must be announced");
  assert((await page.getByTestId("expiry-unknown-demo").innerText()).includes("نامشخص"), "unknown expiry must be announced");
  assert((await page.getByTestId("price-zero-demo").innerText()).includes("۰"), "zero price must remain visible");
  assert((await page.getByTestId("price-invalid-demo").innerText()).includes("—"), "negative price must be invalid");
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
      const motion = await page.evaluate(() => { const elements = [...document.querySelectorAll("*")]; const durations = elements.flatMap((element) => { const style = getComputedStyle(element); return [style.animationDuration, style.transitionDuration].map((value) => Number.parseFloat(value) || 0); }); return { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, animations: document.getAnimations().length, maxDurationSeconds: Math.max(0, ...durations) }; });
      assert(motion.reduced, "reduced-motion media preference was not applied");
      assert(motion.maxDurationSeconds <= 0.02, `reduced-motion durations must be <=20ms: ${motion.maxDurationSeconds}`);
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
