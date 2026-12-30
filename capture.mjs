import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile("index.html", "utf8");
const browser = await chromium.launch({ headless: true });
try {
  await mkdir("docs", { recursive: true });
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 960 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("https://preview.test/**", (route) =>
      route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
    );
    await page.route("**/type.css", r=>r.fulfill({path:"type.css",contentType:"text/css"}));
    await page.route("**/atlas.webp", r=>r.fulfill({path:"atlas.webp",contentType:"image/webp"}));
    await page.goto("https://preview.test/market-entry-simulator/");
    const capture = async (name) => {
      assert.deepEqual(errors, []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ path: "docs/" + name + "-" + width + ".png", fullPage: true });
    };
    await page.locator("h1").waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await capture("home");
    await page.locator(width === 1440 ? ".pin" : ".route").nth(1).click();
    await page.locator("footer .action").click();
    await page.getByRole("button", { name: "Partner", exact: true }).click();
    const slider = page.getByRole("slider").first();
    for (let k = 0; k < 8; k++) await slider.press("ArrowRight");
    const estimate = page.locator(".channel-value b").last();
    assert.equal(await estimate.innerText(), await page.locator("#net").innerText());
    assert.equal(await page.locator(".sea-route .past").count(), 0);
    await page.locator(".preview button").click();
    assert.equal(await page.locator(".sea-route .past").count(), 1);
    await page.getByText("A new competitor").waitFor();
    await capture("detail");
    const metric = page.getByRole("button",{name:"Customers",exact:true});
    await metric.press("Enter");
    assert.match(await page.locator(".chart svg").getAttribute("aria-label"), /M6 estimate/);
    assert.equal(await metric.getAttribute("aria-pressed"),"true");
    await page.close();
  }
} finally {
  await browser.close();
}
