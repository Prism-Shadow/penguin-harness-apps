// Given a static diagram, importing it preserves editable labels, arrowheads and bounds.
// Given each built-in layout, the exported SVG is also accepted as an imported figure.
// Given an active, malformed or unbounded document, no external request or export is made.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const ui = new URL("../workbenches/paperdraw/ui/", import.meta.url);
const requests = [];
let browser, page;

before(async () => {
  browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : { channel: "chromium" },
  );
  page = await browser.newPage();
  await page.route("**/*", (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  for (const file of ["svg.js", "figures.js"]) {
    const source = await readFile(new URL(file, ui), "base64");
    await page.evaluate(async (code) => {
      Object.assign(
        window,
        await import("data:text/javascript;base64," + code),
      );
    }, source);
  }
});
after(async () => {
  await browser?.close();
  assert.deepEqual(requests, []);
});

test("a standalone export preserves labels and local arrowheads at the requested size", async () => {
  const diagram = `<?xml version="1.0"?>
    <svg width="320px" viewBox="-5,0,160,80">
      <defs><marker id="tip" markerWidth="5" markerHeight="5" refX="4" refY="2" orient="auto"><path d="M0,0 L4,2 0,4Z" /></marker></defs>
      <line x1="10" y1="20" x2="80" y2="20" stroke="black" marker-end="url(#tip)" />
      <text y="60" font-family="Georgia, serif">A &amp; B<tspan dy="2"><![CDATA[<1]]></tspan></text>
    </svg>`;
  const result = await page.evaluate(async (source) => {
    const { svg, warnings } = readFigure(source);
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const image = new Image();
    image.src = "data:image/svg+xml," + encodeURIComponent(svg);
    await image.decode();
    return {
      size: [image.naturalWidth, image.naturalHeight],
      text: doc.querySelector("text").textContent,
      marker: doc.querySelector("line").getAttribute("marker-end"),
      target: doc.getElementById("tip").localName,
      warnings,
    };
  }, diagram);
  assert.deepEqual(result, {
    size: [320, 160],
    text: "A & B<1",
    marker: "url(#tip)",
    target: "marker",
    warnings: [],
  });
});

test("editable plots and diagrams round-trip in each language and layout", async () => {
  const failures = await page.evaluate(() => {
    const broken = [];
    for (const lang of ["en", "zh"]) {
      for (const kind of ["line", "bar", "flow"]) {
        for (let variant = 0; variant < 3; variant++) {
          const spec = {
            ...sampleFigure(kind, lang),
            variant,
            font: variant === 2 ? "serif" : "sans",
          };
          const figure = renderFigure(spec, lang);
          try {
            const { svg, width, height } = readFigure(figure.svg, lang);
            if (
              figure.width !== width ||
              figure.height !== height ||
              !svg.includes("<text")
            )
              broken.push(spec);
          } catch (error) {
            broken.push({ kind, lang, variant, message: error.message });
          }
        }
      }
    }
    return broken;
  });
  assert.deepEqual(failures, []);
});

test("rejects unsupported elements, stylesheet directives, external paints and recursive markers", async () => {
  const wrap = (body) => `<svg width="100" height="60">${body}</svg>`;
  const invalid = [
    wrap("<script>alert(1)</script>"),
    wrap("<style>text {color:black}</style>"),
    wrap("<foreignObject/>"),
    wrap('<image href="https://example.invalid/chart"/>'),
    wrap('<path onload="alert(1)"/>'),
    wrap('<text style="fill:red">label</text>'),
    wrap('<rect fill="&#117;rl(https://example.invalid/paint)"/>'),
    wrap('<g xmlns="urn:other"/>'),
    wrap('<path marker-end="url(#missing)"/>'),
    wrap('<marker id="tip"><line marker-end="url(#tip)"/></marker>'),
    wrap('<rect id="a"/><rect id="a"/>'),
    wrap('<line marker-start="url(https://example.invalid/marker)"/>'),
    wrap('<circle stroke="var(--color)"/>'),
    '<?xml-stylesheet href="https://example.invalid/style.css"?>' + wrap(""),
    '<!DOCTYPE svg SYSTEM "https://example.invalid/dtd">' + wrap(""),
    wrap("<line>"),
    '<svg width="100%" height="80%"/>',
    '<svg viewBox="0 0 10 0"/>',
    '<svg viewBox="0 0 1 200"/>',
    '<svg width="11000" height="1200"/>',
    wrap("<g>".repeat(60) + "</g>".repeat(60)),
    wrap("<text>" + "z".repeat(120000) + "</text>"),
  ];
  const accepted = await page.evaluate(
    (cases) =>
      cases.filter((source) => {
        try {
          readFigure(source);
          return true;
        } catch (error) {
          if (!error.message || error.name !== "Error") throw error;
          return false;
        }
      }),
    invalid,
  );
  assert.deepEqual(accepted, []);
});
