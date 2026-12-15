import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright-core";

test("calibrate, reload, then play the first Virtual Rush chord offline", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, locale: "en-US" });
  page.setDefaultTimeout(15000);
  await page.goto(
    new URL("../workbenches/midnight-rhythm/ui/index.html", import.meta.url)
      .href,
  );
  await page.locator("#adjust").click();
  await page.locator("#offset").press("ArrowRight");
  await page.locator("#apply").click();
  await page.reload();
  assert.match(await page.locator("#adjust").innerText(), /\+5 ms/);
  await page.locator("#rush").click();
  await page.locator("#duet").click();
  await page.locator("#start").click();
  const target = await page.evaluate(() => chart.find((n) => n.pair).time);
  await page.waitForFunction(
    (t) => music?.duration > 150 && chartTime() >= t,
    target,
  );
  await page.keyboard.press("f");
  await page.keyboard.press("j");
  assert.equal(await page.evaluate(() => pairs), 1);
  assert.equal(await page.locator("#score").innerText(), "342");
  await page.locator("#pause").click();
  assert.ok(await page.evaluate(() => music.paused));
});
