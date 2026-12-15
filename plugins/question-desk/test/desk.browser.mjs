import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { desk } from "./desk-fixture.mjs";

test("search, pin, inspect a source and export the selected conversation", async (t) => {
  const { handle } = desk();
  await handle("/tickets", { text: "Install an app" });
  await handle("/tickets", { text: "Switch models" });
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    locale: "zh-CN",
    viewport: { width: 390, height: 844 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== "http://desk.test") return route.abort();
    if (url.pathname.startsWith("/api/")) {
      const { body, status } = await handle(
        url.pathname.slice(4),
        req.postDataJSON(),
      );
      return route.fulfill({ status: status || 200, json: body });
    }
    if (url.pathname === "/workbench-ui.css")
      return route.fulfill({
        contentType: "text/css",
        body: "[hidden]{display:none!important}",
      });
    if (!url.pathname.startsWith("/ui/")) return route.fulfill({ status: 404 });
    return route.fulfill({
      path: new URL(
        "../workbenches/question-desk" + url.pathname,
        import.meta.url,
      ).pathname,
    });
  });
  await page.goto("http://desk.test/ui/index.html");
  await page.locator("#search").fill("install");
  await page.locator("#list button").click();
  await page.locator("#pin").click();
  await page.locator("#pin[aria-pressed=true]").waitFor();
  assert.equal(await page.locator("#messages img").count(), 0);
  await page.locator("summary").click();
  assert.equal(
    await page.locator(".answer-tools a").first().getAttribute("href"),
    "https://penguin.ooo/docs/",
  );
  const dl = page.waitForEvent("download");
  await page.locator("#download").click();
  const saved = await readFile(await (await dl).path(), "utf8");
  assert.match(saved, /Install an app/);
  assert.match(saved, /penguin.ooo/);
  assert.doesNotMatch(saved, /session-1|Switch models/);
  await page.reload();
  assert.match(
    await page.locator("#list button").first().innerText(),
    /Install an app/,
  );
  assert.deepEqual(errors, []);
});
