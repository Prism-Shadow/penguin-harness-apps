// Manuscripts stay in the browser until the author chooses to send them.
// Text limits are explicit, and artwork uses the same static SVG parser as generated figures.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const ui = new URL("../workbenches/paperdraw/ui/", import.meta.url);
const root = "http://localhost/bench/ui/";
let browser;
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

async function reader(t) {
  const page = await browser.newPage();
  const unexpected = [];
  const workers = [];
  page.on("worker", (worker) => workers.push(worker.url()));
  t.after(async () => {
    await page.close();
    assert.deepEqual(unexpected, []);
  });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url === root + "index.html")
      return route.fulfill({
        contentType: "text/html",
        body: '<input type="file">',
      });
    const name = url.slice(root.length);
    if (
      url.startsWith(root) &&
      [
        "materials.js",
        "svg.js",
        "vendor/pdf.min.mjs",
        "vendor/pdf.worker.min.mjs",
      ].includes(name)
    )
      return route.fulfill({
        path: fileURLToPath(new URL(name, ui)),
        contentType: "text/javascript",
      });
    unexpected.push(url);
    return route.abort();
  });
  await page.goto(root + "index.html");
  const input = page.locator("input");
  async function read(name, content, lang = "en") {
    await input.setInputFiles({
      name,
      mimeType: "application/octet-stream",
      buffer: Buffer.from(content),
    });
    return input.evaluate(async (input, lang) => {
      const { readMaterial } = await import(
        new URL("./materials.js", location.href).href
      );
      return readMaterial(input.files[0], lang);
    }, lang);
  }
  return { read, workers };
}

test("a bundled worker reads both pages in order and rejects scans and broken PDFs", async (t) => {
  const { read, workers } = await reader(t);
  const printer = await browser.newPage();
  t.after(() => printer.close());
  await printer.setContent(
    '<p>Measured throughput.</p><p style="break-before: page">Paired samples.</p>',
  );
  const { text } = await read("draft.PDF", await printer.pdf());
  assert.match(
    text,
    /\[Page 1\]\s+Measured throughput\.\s+\[Page 2\]\s+Paired samples\./,
  );
  assert.deepEqual(workers, [root + "vendor/pdf.worker.min.mjs"]);
  await printer.setContent(
    '<svg width="60" height="60"><rect width="60" height="60"/></svg>',
  );
  await assert.rejects(read("scan.pdf", await printer.pdf(), "zh"), /OCR/);
  await assert.rejects(read("broken.pdf", "broken"), /unlocked PDF/);
  await printer.setContent("<p>" + "Measurements ".repeat(6000) + "</p>");
  await assert.rejects(read("long.pdf", await printer.pdf()), /60,000/);
});

test("manuscripts and measurements preserve UTF-8, empty fields and line breaks without truncation", async (t) => {
  const { read, workers } = await reader(t);
  const table = "\tTrial 1\tTrial 2\nA\t5\t";
  assert.deepEqual(await read("trial.tsv", table), {
    name: "trial.tsv",
    text: table,
  });
  assert.equal(
    (await read("paper.TeX", "\uFEFF\\section{结果}")).text,
    "\\section{结果}",
  );
  const limit = "A".repeat(60000);
  assert.equal((await read("paper.md", limit)).text, limit);
  await assert.rejects(read("paper.txt", limit + "B", "zh"), /60,000 个字符/);
  await assert.rejects(read("trial.csv", Buffer.from([0xff])), /UTF-8/);
  await assert.rejects(read("empty.txt", "   "), /no text/);
  await assert.rejects(read("image.png", "not a paper"), /static SVG/);
  assert.deepEqual(workers, []);
});

test("SVG material must pass the static figure parser", async (t) => {
  const { read } = await reader(t);
  const svg =
    '<svg width="120" height="60"><text x="4" y="22">Model</text></svg>';
  const { name, figure } = await read("model.svg", svg);
  assert.equal(name, "model.svg");
  assert.match(figure.svg, /Model/);
  assert.equal(figure.width, 120);
  await assert.rejects(
    read("active.svg", svg.replace("Model", "<script/>")),
    /Unsupported SVG/,
  );
});
