// Opens every work's workbench page in headless Chromium with the network cut off, and checks the
// work starts: no request leaves the local server, no uncaught error, and the author's file runs
// at an opaque origin. Needs a Chromium for playwright-core, so it is not part of `npm test`:
//
//   node --test bazhu/originals.browser.mjs
//
// Set BAZHU_SHOTS=<dir> to also save a screenshot of each page.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { root } from "./build.mjs";
import { works } from "./works.mjs";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
};
const plugins = path.join(root, "plugins");
const shots = process.env.BAZHU_SHOTS;

let server, base, browser;
before(async () => {
  server = createServer(async (request, response) => {
    const rel = decodeURIComponent(new URL(request.url, "http://x").pathname);
    const file = path.join(plugins, rel);
    if (!file.startsWith(plugins + path.sep))
      return response.writeHead(403).end();
    try {
      const body = await readFile(file);
      response.writeHead(200, {
        "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
      });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  if (shots) await mkdir(shots, { recursive: true });
});
after(async () => {
  await browser?.close();
  server?.close();
});

for (const work of works) {
  test(`${work.slug} starts offline in its workbench page`, async () => {
    // No `serviceWorkers: "block"`: Playwright implements it with a script that reads
    // navigator.serviceWorker in every frame, which throws in the opaque-origin frame.
    const context = await browser.newContext({
      viewport: { width: 1280, height: 760 },
    });
    const outside = [];
    const errors = [];
    await context.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || /^(data|blob|about):/.test(url))
        return route.continue();
      outside.push(url);
      return route.abort();
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(String(error)));
    try {
      await page.goto(
        `${base}/${work.slug}/workbenches/${work.slug}/ui/index.html`,
        { waitUntil: "load" },
      );
      await page.waitForTimeout(6000);
      const frame = page
        .frames()
        .find((f) => f.url().endsWith("/original/source.html"));
      assert.ok(frame, "the original is framed");
      assert.equal(await frame.evaluate(() => self.origin), "null");
      await page.mouse.click(640, 420);
      await page.waitForTimeout(2000);
      if (shots)
        await page.screenshot({
          path: path.join(shots, `${work.slug}.png`),
          timeout: 60000,
        });
      assert.deepEqual(outside, []);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
}
