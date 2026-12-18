import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

let browser;
const ui = new URL("../workbenches/paperdraw/ui/", import.meta.url);
const root = "http://localhost/bench/ui/";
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

async function assistant(t, api) {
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
  await page.locator("#message:visible").waitFor();
  return page;
}
async function exported(page, format) {
  await page.click("#export");
  const arrives = page.waitForEvent("download");
  await page.click("[data-format=" + format + "]");
  return readFile(await (await arrives).path());
}
const svg = (label) =>
  '<svg width="400" height="200"><text x="30" y="40">' +
  label +
  "</text></svg>";
async function conversation(t, replies) {
  const requests = [];
  const page = await assistant(t, (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      requests.push(body);
      return route.fulfill({ status: 202, json: { key: body.key } });
    }
    return route.fulfill({
      json: { status: "completed", text: "", figures: [], ...replies.shift() },
    });
  });
  const send = async (text) => {
    if (text) await page.fill("#message", text);
    await page.click("#send");
    await page.locator("#message:enabled").waitFor();
  };
  return { page, send, requests };
}

test("clarifies the data, remembers the evidence and revises only the chosen version", async (t) => {
  const csv = "Minutes,Trial\n3,8\n5,10\n11,9";
  const { page, send, requests } = await conversation(t, [
    { text: "Which unit for distance?" },
    {
      text: "Two options",
      figures: [
        {
          spec: {
            kind: "line",
            source: "@observations.csv",
            xLabel: "Minutes",
            yLabel: "Distance (km)",
          },
        },
        { svg: svg("Alternate") },
      ],
    },
    { figures: [{ svg: svg("Restyled") }] },
    { text: "**Caption** <img src=x onerror=alert(1)>" },
  ]);
  await page.setInputFiles("#file", {
    name: "observations.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  await page.locator("#attachments button").waitFor();
  assert.equal(requests.length, 0);
  await send("Graph distance over time.");
  assert.equal(await page.isVisible("#desk"), false);
  assert.match(await page.innerText("#thread"), /Which unit/);
  await send("Use km. Show two options.");
  assert.equal(requests[1].history[1].text, "Which unit for distance?");
  assert.match((await exported(page, "svg")).toString(), /Distance \(km\)/);
  await page.click("#compare");
  await page.locator("#grid button").nth(1).click();
  await send("Restyle this version.");
  assert.match(requests[2].svg, /Alternate/);
  assert.ok(requests[2].materials.includes(csv));
  assert.equal(await page.locator("#versions button").count(), 3);
  assert.match((await exported(page, "svg")).toString(), /Restyled/);
  assert.equal((await exported(page, "png")).readUInt32BE(16), 4205);
  await page.locator("#versions button").first().click();
  await page.reload();
  await page.click("#suggestions button:last-child");
  await send();
  assert.match(requests[3].svg, /Minutes/);
  assert.match(requests[3].brief, /caption/);
  assert.equal(await page.locator(".assistant p img").count(), 0);
  assert.equal(await page.locator("#versions button").count(), 3);
  await page.click("#new");
  assert.equal(await page.isVisible("#desk"), false);
  await page.click("#past");
  await page.click("#sessions button");
  assert.match((await exported(page, "svg")).toString(), /Distance/);
  assert.equal(requests.length, 4);
});

test("starters only fill a draft, and a model failure keeps the message and the file", async (t) => {
  const { page, send, requests } = await conversation(t, [
    { status: "failed", error: "model" },
    { text: "Please share the caption." },
  ]);
  await page.click("#starters button:nth-child(2)");
  assert.match(await page.innerText("#attachments"), /example.csv/);
  assert.equal(requests.length, 0);
  await send();
  assert.match(await page.innerText("#notice"), /default model/);
  assert.equal(await page.inputValue("#message"), requests[0].brief);
  assert.match(requests[0].materials, /Baseline/);
  await send();
  assert.equal(requests[1].materials, requests[0].materials);
  assert.deepEqual(requests[1].history, []);
  await page.click("#new");
  await page.click("#starters button:last-child");
  assert.match(await page.innerText("#attachments"), /example.svg/);
  assert.equal(requests.length, 2);
});

test("rejects unsafe artwork, reopens existing source documents and retains valid alternatives", async (t) => {
  const { page, send, requests } = await conversation(t, [
    { figures: [{ svg: svg("<script/>") }, { svg: svg("Safe") }] },
  ]);
  const attach = (name, text) =>
    page.setInputFiles("#file", {
      name,
      mimeType: "application/octet-stream",
      buffer: Buffer.from(text),
    });
  await attach("bad.svg", svg("<script/>"));
  await page.locator("#notice.problem").waitFor();
  assert.ok(await page.isDisabled("#send"));
  await attach(
    "source.json",
    JSON.stringify({
      paperdraw: 1,
      kind: "svg",
      source: svg("Before"),
      brief: "Methods",
    }),
  );
  await page.locator("#attachments button").waitFor();
  await send("Simplify.");
  assert.match(requests[0].svg, /Before/);
  assert.match(requests[0].materials, /Methods/);
  assert.equal(await page.locator("#versions button").count(), 2);
  assert.match((await exported(page, "svg")).toString(), /Safe/);
  await page.locator("#versions button").first().click();
  assert.match((await exported(page, "svg")).toString(), /Before/);
});

test("a reload resumes an accepted turn without paying for a second request", async (t) => {
  let posted = 0,
    polled = 0;
  const page = await assistant(t, (route) => {
    if (route.request().method() === "POST") {
      posted++;
      return route.fulfill({
        json: { key: route.request().postDataJSON().key },
      });
    }
    return route.fulfill({
      json:
        ++polled === 1
          ? { status: "running" }
          : { status: "completed", text: "Ready", figures: [] },
    });
  });
  await page.click("#starters button:first-child");
  const first = page.waitForResponse((r) => r.url().includes("/jobs/"));
  await page.click("#send");
  await first;
  await page.reload();
  await page.locator(".assistant").waitFor();
  assert.equal(posted, 1);
  assert.equal(polled, 2);
});

test("shows live prose before completion, keeps the skill receipt and replaces the preview once", async (t) => {
  let posted = 0;
  const page = await assistant(t, (route) => {
    if (route.request().method() === "POST") {
      posted++;
      return route.fulfill({
        json: {
          key: route.request().postDataJSON().key,
          live: true,
          skill: { name: "paperdraw", version: "2026.12.18.1" },
        },
      });
    }
    return route.fulfill({
      json: {
        status: "completed",
        text: "Final caption",
        figures: [{ svg: svg("Result") }],
      },
    });
  });
  // Drive an actual ReadableStream. Split a UTF-8 character and a JSON line
  // across reads, then deliver two snapshots in a single chunk.
  await page.evaluate(() => {
    const fetch = window.fetch;
    window.fetch = (url, options) => {
      if (!url.endsWith("/stream")) return fetch(url, options);
      const body = new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          window.sendFrame = (frames) => {
            const bytes = encoder.encode(
              frames.map((frame) => JSON.stringify(frame) + "\n").join(""),
            );
            const split = bytes.findIndex((b) => b > 127) + 1;
            controller.enqueue(bytes.slice(0, split));
            controller.enqueue(bytes.slice(split));
          };
        },
      });
      return Promise.resolve(
        new Response(body, {
          headers: { "content-type": "application/x-ndjson; charset=utf-8" },
        }),
      );
    };
  });
  await page.fill("#message", "Draw both groups.");
  await page.click("#send");
  await page.waitForFunction(() => typeof window.sendFrame === "function");
  await page.click(".pending .skill summary");
  assert.match(
    await page.innerText(".pending .skill"),
    /paperdraw\/SKILL.md.*2026\.12\.18\.1/,
  );
  const push = (frames) =>
    page.evaluate((frames) => window.sendFrame(frames), frames);
  await push([{ type: "progress", text: "**Plan** Δ", drawing: false }]);
  await page.locator(".pending > p").waitFor();
  assert.equal(await page.innerText(".pending > p"), "Plan Δ");
  assert.ok(await page.isDisabled("#send"));
  await push([
    { type: "progress", text: "Plan Δ groups", drawing: false },
    {
      type: "progress",
      text: "Plan Δ groups",
      drawing: true,
      drawingChars: 96,
    },
  ]);
  await page.getByText("96 characters of artwork").waitFor();
  assert.equal(await page.innerText(".pending > p"), "Plan Δ groups");
  assert.ok(await page.isVisible(".pending .skill p"));
  assert.equal(await page.locator("#versions button").count(), 0);
  await push([{ type: "done" }]);
  await page.locator(".assistant").waitFor();
  assert.equal(await page.locator(".pending").count(), 0);
  assert.equal(await page.locator("#versions button").count(), 1);
  assert.match(await page.innerText(".assistant"), /Final caption/);
  assert.doesNotMatch(await page.innerText("#thread"), /Plan Δ/);
  await page.reload();
  await page.locator(".assistant .skill").waitFor();
  assert.equal(posted, 1);
});

test("losing a stream checks the same job without attributing an unconfirmed Skill", async (t) => {
  const requests = [];
  const page = await assistant(t, (route) => {
    const req = route.request();
    requests.push(req);
    if (req.method() === "POST")
      return route.fulfill({
        json: { key: req.postDataJSON().key, live: true },
      });
    if (req.url().endsWith("/stream"))
      return route.fulfill({ status: 404, json: { error: "missing" } });
    return route.fulfill({
      json: {
        status: "completed",
        text: "No more information needed.",
        figures: [],
      },
    });
  });
  await page.fill("#message", "Review these labels.");
  await page.click("#send");
  await page.locator(".assistant").waitFor();
  const key = requests[0].postDataJSON().key;
  assert.deepEqual(
    requests.map((r) => r.method() + " " + r.url().split("/jobs").pop()),
    ["POST ", "GET /" + key + "/stream", "GET /" + key],
  );
  assert.equal(await page.locator(".skill").count(), 0);
});
