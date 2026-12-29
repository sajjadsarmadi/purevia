import fs from "node:fs";
import path from "node:path";

const baseUrl = process.env.PUREVIA_WEB_URL ?? "http://localhost:3000";
const evidenceDir = path.resolve("docs/evidence/browser");
fs.mkdirSync(evidenceDir, { recursive: true });

let playwright;
try {
  playwright = await import("playwright");
} catch (error) {
  fs.writeFileSync(path.join(evidenceDir, "browser-run.log"), `BLOCKED: Playwright package is not installed. ${String(error)}\n`);
  console.error("BLOCKED: install Playwright and a real Chromium binary before running browser acceptance.");
  process.exitCode = 2;
}

if (playwright) {
  const browser = await playwright.chromium.launch({ headless: true });
  const results = [];
  try {
    for (const viewport of [{ name: "mobile-360x800", width: 360, height: 800 }, { name: "mobile-390x844", width: 390, height: 844 }, { name: "tablet-768x1024", width: 768, height: 1024 }, { name: "desktop-1366x900", width: 1366, height: 900 }, { name: "desktop-1920x1080", width: 1920, height: 1080 }]) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      const consoleErrors = [];
      page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
      await page.goto(`${baseUrl}/demo`, { waitUntil: "networkidle" });
      const before = await page.locator("input").inputValue();
      await page.locator("input").fill(`${before} browser`);
      await page.getByRole("button", { name: /ذخیره|save/i }).click();
      await page.reload({ waitUntil: "networkidle" });
      const after = await page.locator("input").inputValue();
      const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      await page.screenshot({ path: path.join(evidenceDir, `${viewport.name}-demo.png`), fullPage: true });
      results.push({ viewport: viewport.name, before, after, persisted: after.endsWith(" browser"), horizontalOverflow, consoleErrors });
      await page.close();
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(evidenceDir, "browser-run.json"), `${JSON.stringify({ baseUrl, results }, null, 2)}\n`);
  if (results.some((result) => !result.persisted || result.horizontalOverflow || result.consoleErrors.length)) process.exitCode = 1;
}
