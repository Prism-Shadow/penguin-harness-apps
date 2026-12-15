// Practice a later phrase offline, repeat it, then return to ranked play.
// The same controls and song clock must work for both kinds of soundtrack.
import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright-core";

for (const [route, rate] of [
  ["rush", "0.7"],
  ["tour", "0.85"],
]) {
  test(
    "practise the second phrase of " + route + " at reduced speed",
    async (t) => {
      const browser = await chromium.launch({ channel: "chromium" });
      t.after(() => browser.close());
      const page = await browser.newPage({
        offline: true,
        locale: "en-US",
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      });
      await page.goto(
        new URL("../workbenches/midnight-rhythm/ui/index.html", import.meta.url)
          .href,
      );
      await page.locator("#" + route).tap();
      await page.locator("#practice").tap();
      await page.locator("#part").selectOption("1");
      await page.locator("#speed").selectOption(rate);
      await page.locator("#run-practice").tap();
      await page.waitForFunction(
        () => phase === "playing" && chartTime() >= notes[0].time,
      );
      const pad = await page.evaluate(() => (notes[0].lane ? "low" : "high"));
      await page.locator("#" + pad).tap();
      assert.equal(await page.evaluate(() => combo), 1);
      assert.ok(
        await page.evaluate(
          () =>
            drill.from > 0 &&
            notes.length < chart.length &&
            notes[0].time === drill.first &&
            (!music || Math.abs(music.playbackRate - tempo()) < 0.001),
        ),
      );
      await page.locator("#pause").tap();
      const paused = await page.evaluate(() => elapsed());
      await page.waitForTimeout(140);
      assert.equal(await page.evaluate(() => elapsed()), paused);
      await page.locator("#start").tap();
      await page
        .getByRole("button", { name: "Repeat phrase" })
        .waitFor({ timeout: 22000 });
      assert.equal(
        await page.evaluate(() => localStorage.getItem(recordKey())),
        null,
      );
      await page.locator("#start").tap();
      await page.waitForFunction(() => phase === "playing");
      assert.ok(
        await page.evaluate(
          () => points === 0 && elapsed() < drill.first && drill.index === 1,
        ),
      );
      await page.locator("#pause").tap();
      await page.locator("#select-song").tap();
      await page.locator("#start").tap();
      await page.waitForFunction(() => phase === "playing");
      assert.ok(
        await page.evaluate(
          () =>
            !drill &&
            tempo() === 1 &&
            notes.length === chart.length &&
            elapsed() < 1,
        ),
      );
    },
  );
}
