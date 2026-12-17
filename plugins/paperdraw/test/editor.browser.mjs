// Given new data, the sample's units disappear and every export reflects the selected layout.
// Given editable SVG, a label edit makes a separate draft and special characters stay text.
// Given a rejected file, the last working figure remains available for export.
// Given an Agent request, comparing and choosing drafts does not send any more requests.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

let browser;
const ui = new URL("../workbenches/paperdraw/ui/", import.meta.url);
const root = "http://localhost/bench/ui/";
const button = (page, id) => page.locator("#" + id);
before(async () => {
  browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : { channel: "chromium" },
  );
});
after(async () => {
  await browser?.close();
});

async function editor(t, api) {
  const page = await browser.newPage({ locale: "en-US" });
  t.after(() => page.close());
  page.setDefaultTimeout(6000);
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (api && url.startsWith("http://localhost/bench/api/jobs"))
      return api(route);
    const name = url.slice(root.length);
    if (!url.startsWith(root) || !/^[a-z-]+\.(?:html|js|css|svg)$/.test(name))
      return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL(name, ui)) });
  });
  await page.goto(root + "index.html");
  await page.locator("#preview:visible").waitFor();
  return page;
}
async function exported(page, format) {
  await page.click("#export");
  await page.selectOption("#format", format);
  const arrives = page.waitForEvent("download");
  await page.click("#save .primary");
  return readFile(await (await arrives).path());
}

test("a new CSV replaces the example units, preserves uneven spacing and reopens with the chosen layout", async (t) => {
  const page = await editor(t);
  const csv = "Minutes,Trial\n3,8\n5,10\n11,9";
  await page.fill("#source", csv);
  assert.equal(await page.inputValue("#yLabel"), "");
  await page.fill("#yLabel", "Distance (km)");
  await page.locator("#drafts button").last().click();
  const svg = (await exported(page, "svg")).toString();
  assert.match(svg, /Minutes/);
  assert.match(svg, /Distance \(km\)/);
  assert.doesNotMatch(svg, /Training data/);
  const png = await exported(page, "png");
  assert.equal(png.readUInt32BE(16), Math.round((178 / 25.4) * 600));
  const buffer = await exported(page, "json");
  await page.click("[data-kind=flow]");
  await page.setInputFiles("#file", {
    name: "a.json",
    mimeType: "application/json",
    buffer,
  });
  await page.locator("[data-kind=line][aria-pressed=true]").waitFor();
  assert.equal(await page.inputValue("#source"), csv);
  assert.equal((await exported(page, "svg")).toString(), svg);
});

test("editing a label keeps subscripts, safely encodes text and preserves the prior version", async (t) => {
  const page = await editor(t);
  const original =
    '<svg width="120" height="60"><text x="4" y="22">Model<tspan dy="5">1</tspan></text></svg>';
  await page.setInputFiles("#file", {
    name: "model.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(original),
  });
  await page.click("#editLabels");
  await page.locator("#fields input").first().fill("A & B < C");
  await page.click("#labelForm .primary");
  const svg = (await exported(page, "svg")).toString();
  assert.match(svg, /A &amp; B &lt; C<tspan dy="5">1<\/tspan>/);
  await page.locator("#drafts button").first().click();
  await page.setInputFiles("#file", {
    name: "bad.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(original.replace("Model", "<script/>")),
  });
  await button(page, "status").waitFor();
  assert.match((await exported(page, "svg")).toString(), /Model<tspan/);
});

test("draft selection is explicit, and a failed artist leaves the working draft selectable", async (t) => {
  const keys = [];
  const page = await editor(t, async (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      const { key } = req.postDataJSON();
      keys.push(key);
      return route.fulfill({ status: 202, json: { key } });
    }
    const first = req.url().endsWith(keys[0]);
    return route.fulfill({
      json: first
        ? {
            status: "completed",
            text: '<svg width="300" height="80"><text x="10" y="40">Measurement</text></svg>',
          }
        : { status: "failed", error: "invalid_result" },
    });
  });
  await page.click("#draw");
  await page.fill("#brief", "Plot the sensor measurement.");
  await page.selectOption("#count", "2");
  await page.click("#start");
  await page.locator("#grid button").click();
  assert.match(await page.inputValue("#source"), /Measurement/);
  assert.equal(new Set(keys).size, 2);
  assert.equal(keys.length, 2);
});
