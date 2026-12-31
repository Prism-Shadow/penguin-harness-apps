// CHROMIUM_PATH=/path/to/chrome node --test plugins/recall-lab/test/scope.browser.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import workbench from "../workbenches/recall-lab/index.ts";

test("switching courses and deleting a selection never expand practice scope", async (t) => {
  const dataDir = await mkdtemp(path.join(tmpdir(), "recall-ui-"));
  t.after(() => rm(dataDir, { recursive: true, force: true }));
  const host = { dataPaths: () => ({ dataDir }) };
  const { api } = workbench.modules.Workbench.create({
    use: { host },
    effect: () => {},
  });
  const call = (method, path, body) =>
    api.main.handle({ method, path, body, query: {} });
  async function create(name, files) {
    const {
      body: { course },
    } = await call("POST", "courses", { name });
    for (const fileName of files)
      await call("POST", "materials/upload", {
        courseId: course.id,
        fileName,
        fileText: "叶绿体利用光能合成有机物，光合作用的原料是水和二氧化碳。",
      });
    return course.id;
  }
  const b = await create("B", ["first.txt", "second.txt"]);
  const a = await create("A", ["only.txt"]);
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : { channel: "chromium" },
  );
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  const ui = new URL("../workbenches/recall-lab/ui/", import.meta.url);
  const scopes = [];
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== "http://localhost") return route.abort();
    if (/^\/ui\/[a-z.]+$/.test(url.pathname))
      return route.fulfill({
        path: fileURLToPath(new URL(url.pathname.slice(4), ui)),
      });
    if (!url.pathname.startsWith("/api/")) return route.abort();
    const endpoint = url.pathname.slice(5);
    const body = request.postDataJSON();
    const response = await call(request.method(), endpoint, body);
    if (endpoint === "practice/preview-range") {
      scopes.push(body);
      if (body.courseId === a) await held;
    }
    return route.fulfill({
      status: response.status || 200,
      json: response.body,
    });
  });
  await page.goto("http://localhost/ui/index.html");
  const practice = page.locator('[data-tab="practice"]');
  const checks = page.locator(".scope-mat-checkbox");
  const launch = page.locator("#btn-launch-practice");
  await page
    .locator("#course-select option")
    .first()
    .waitFor({ state: "attached" });
  await practice.click();
  await page.locator(".scope-mat-card").first().click();
  await page.fill("#input-practice-page-range", "1");
  await page.waitForRequest("**/practice/preview-range");
  await page.selectOption("#course-select", b);
  await checks.nth(1).waitFor({ state: "attached" });
  const finished = page.waitForResponse("**/practice/preview-range");
  release();
  await finished;
  assert.equal(await page.inputValue("#input-practice-page-range"), "");
  assert.equal(await page.locator(".scope-mat-checkbox:checked").count(), 0);
  assert.equal(await launch.isDisabled(), true);
  await page.locator(".scope-mat-card").first().click();
  await page.locator("#btn-launch-practice:enabled").waitFor();
  assert.equal(scopes.length, 2);
  assert.deepEqual(scopes[1].materialIds, [await checks.first().inputValue()]);
  await page.click('[data-tab="materials"]');
  await page.locator(".btn-mat-del").first().click();
  await page.click("#btn-execute-confirm-del");
  await page.locator(".btn-mat-del").nth(1).waitFor({ state: "detached" });
  await practice.click();
  assert.equal(await checks.count(), 1);
  assert.equal(await checks.first().isChecked(), false);
  assert.equal(await launch.isDisabled(), true);
});
