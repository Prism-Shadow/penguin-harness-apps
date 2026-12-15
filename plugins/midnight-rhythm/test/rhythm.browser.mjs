// A stalled local recording times out without leaving a second audio source on retry.
// The normal routes cover timing, grading, holds, pause, restart and touch controls.
import assert from "node:assert/strict";
import test from "node:test";
import { chromium, devices } from "playwright-core";

const entry = new URL(
  "../workbenches/midnight-rhythm/ui/index.html",
  import.meta.url,
).href;

// Watch the browser's running audio clock. Hits still use the keyboard and the visible pads.
async function atBeat(page, beat) {
  await page.waitForFunction(
    (target) => elapsed() >= (target * 60) / 112,
    beat,
  );
}

test("play the track, pause without losing a note, miss, finish and retry", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1040, height: 710 },
    locale: "en-US",
  });
  await page.goto(entry);
  await page.getByRole("button", { name: "Play track" }).click();
  await atBeat(page, 2);
  await page.keyboard.press("f");
  assert.equal(await page.locator("#score").textContent(), "120");
  const audible = await page.evaluate(async () => {
    const probe = audio.createAnalyser();
    bus.connect(probe);
    await new Promise((resolve) => setTimeout(resolve, 80));
    const samples = new Float32Array(probe.fftSize);
    probe.getFloatTimeDomainData(samples);
    bus.disconnect(probe);
    return samples.some((sample) => Math.abs(sample) > 0.005);
  });
  assert.ok(audible, "the original arrangement reaches the audio output");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await page.evaluate(() => elapsed());
  await page.waitForTimeout(320);
  assert.equal(await page.evaluate(() => elapsed()), paused);
  await page.getByRole("button", { name: "Resume" }).click();
  await atBeat(page, 4.31);
  await page.keyboard.press("j");
  assert.equal(await page.locator("#combo").textContent(), "2×");
  await atBeat(page, 7);
  assert.equal(await page.locator("#combo").textContent(), "0×");
  await page
    .getByRole("heading", { name: "Track complete" })
    .waitFor({ timeout: 44000 });
  const results = await page.locator("#results span").allTextContents();
  assert.match(results[0], /Perfect · 1/);
  assert.match(results[1], /Great · 1/);
  assert.match(results[2], /Miss · [1-9]/);
  assert.match(results[3], /Best combo · 2/);
  await page.getByRole("button", { name: "Play again" }).click();
  assert.equal(await page.locator("#score").textContent(), "0");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Restart", exact: true }).click();
  await atBeat(page, 2);
  await page.keyboard.press("ArrowUp");
  assert.equal(await page.locator("#score").textContent(), "120");
});

test("both touch lanes fit in portrait and landscape", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    ...devices["Pixel 7"],
    locale: "en-US",
  });
  await page.goto(entry);
  await page.getByRole("button", { name: "Play track" }).tap();
  await atBeat(page, 2);
  await page.getByRole("button", { name: /Take flight/ }).tap();
  await page.setViewportSize({ width: 780, height: 360 });
  await atBeat(page, 4);
  await page.getByRole("button", { name: /Ride the board/ }).tap();
  assert.equal(await page.locator("#combo").textContent(), "2×");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
});

async function watchRider(page) {
  await page.evaluate(() => {
    window.moves = [];
    const rider = document.getElementById("rider");
    function sample() {
      const box = rider.getBoundingClientRect();
      return {
        pose: rider.dataset.pose,
        y: box.y + box.height / 2,
        score: document.getElementById("score").textContent,
      };
    }
    window.riderNow = sample;
    for (const type of ["keydown", "pointerdown"]) {
      document.addEventListener(type, (event) => {
        if (type === "pointerdown" && !event.target.closest(".pad")) return;
        const move = { type, first: sample(), next: null };
        window.moves.push(move);
        requestAnimationFrame(() => {
          move.next = sample();
        });
      });
    }
  });
}

test("the first paint follows off-beat keys and touch, including reduced motion", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  for (const mobile of [false, true]) {
    const page = await browser.newPage(
      mobile
        ? {
            ...devices["Pixel 7"],
            locale: "zh-CN",
            reducedMotion: "reduce",
            colorScheme: "light",
          }
        : {
            viewport: { width: 970, height: 710 },
            locale: "en-US",
            colorScheme: "dark",
          },
    );
    await page.goto(entry);
    await watchRider(page);
    await page.locator("#start").click();
    const start = await page.evaluate(() => window.riderNow());
    const cdp = await page.context().newCDPSession(page);
    for (const [i, key] of ["ArrowUp", "ArrowDown", "ArrowUp"].entries()) {
      const lane = i % 2;
      if (mobile) {
        const box = await page.locator(lane ? "#low" : "#high").boundingBox();
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [
            { x: box.x + box.width / 2, y: box.y + box.height / 2 },
          ],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchCancel" : "touchEnd",
          touchPoints: [],
        });
      } else {
        await page.keyboard.down(key);
        await page.keyboard.up(key);
      }
      await page.waitForFunction((index) => window.moves[index]?.next, i);
      const { first, next } = await page.evaluate(
        (index) => window.moves[index],
        i,
      );
      for (const painted of [first, next]) {
        assert.equal(painted.pose, lane ? "carve" : "flight");
        assert.ok(lane ? painted.y > start.y + 2 : painted.y < start.y - 35);
        assert.equal(painted.score, "0");
      }
    }
    // Hold across the first note. Neither key autorepeat nor the touch release can strike it.
    if (mobile) {
      const box = await page.locator("#high").boundingBox();
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
      });
    } else {
      await page.keyboard.down("ArrowUp");
    }
    await atBeat(page, 2);
    if (mobile) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await page.keyboard.down("ArrowUp");
      await page.keyboard.up("ArrowUp");
    }
    assert.equal(await page.locator("#score").textContent(), "0");
    assert.notEqual(
      (await page.evaluate(() => window.riderNow())).pose,
      "flight",
    );
    await page.locator("#pause").click();
    const paused = await page.evaluate(() => window.riderNow());
    await page.keyboard.press("ArrowDown");
    assert.deepEqual(await page.evaluate(() => window.riderNow()), paused);
    await page.locator("#retry").click();
    assert.equal((await page.evaluate(() => window.riderNow())).pose, "coast");
    await page.close();
  }
});

test("authored phrases, sustained notes and route grades reward two different performances", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 970, height: 720 },
    locale: "en-US",
  });
  await page.goto(entry);
  const chart = () =>
    page.evaluate(
      () =>
        window.document.querySelector("#tour").getAttribute("aria-pressed") ===
        "true",
    );
  assert.equal(await chart(), true);
  await page.locator("#encore").click();
  assert.equal(
    await page.locator("#heading").innerText(),
    "Echoes on the Bridge",
  );
  const dense = await page.evaluate(() => chart.length);
  await page.locator("#tour").click();
  const notes = await page.evaluate(() =>
    chart.map((n) => ({
      beat: n.time / beat,
      lane: n.lane,
      length: n.length / beat,
    })),
  );
  assert.ok(dense > notes.length);
  await page.locator("#start").click();
  for (const n of notes) {
    await atBeat(page, n.beat);
    const key = n.lane ? "j" : "f";
    await page.keyboard.down(key);
    if (n.length) await atBeat(page, n.beat + n.length);
    await page.keyboard.up(key);
  }
  await page.locator("#results").waitFor();
  assert.match(await page.locator("#details").innerText(), /Cleared S · 100%/);
  const personal = await page
    .locator("#results span")
    .filter({ hasText: "Route best" })
    .innerText();
  assert.ok(Number(personal.split(" · ")[1]) > 5000);
  await page.reload();
  await page.locator("#start").click();
  await atBeat(page, 2);
  await page.keyboard.press("f");
  await page.keyboard.press("j");
  assert.equal(await page.locator("#score").innerText(), "95");
  assert.equal(await page.locator("#combo").innerText(), "0×");
  await atBeat(page, 10);
  await page.keyboard.press("f");
  assert.equal(await page.evaluate(() => lastHit.label), "Released early");
  await atBeat(page, 12);
  assert.equal(await page.evaluate(() => heldNotes), 0);
  // Hit the first note of phrases 2 and 4. Phrase 3 now has the most
  // misses, even though the first miss is in phrase 1.
  for (const beat of [18, 50]) {
    await atBeat(page, beat);
    await page.keyboard.press("j");
  }
  await page.locator("#results").waitFor({ timeout: 50000 });
  assert.match(await page.locator("#details").innerText(), /Practice D/);
  assert.equal(
    await page
      .locator("#results span")
      .filter({ hasText: "Route best" })
      .innerText(),
    personal,
  );
  const saved = await page.evaluate(() => localStorage.getItem(recordKey()));
  assert.match(
    await page.locator(".rr-clue").innerText(),
    /Phrase 3 · 10 misses/,
  );
  await page.locator("#practice-weakest").click();
  await page.waitForFunction(() => phase === "playing");
  assert.deepEqual(
    await page.evaluate(() => ({
      index: drill.index,
      rate: tempo(),
      firstBeat: Math.round(notes[0].time / beat),
      count: notes.length,
      points,
    })),
    { index: 2, rate: 0.85, firstBeat: 34, count: 10, points: 0 },
  );
  await page.waitForFunction(() => chartTime() >= notes[0].time);
  await page.keyboard.press("f");
  assert.equal(await page.evaluate(() => combo), 1);
  await page
    .getByRole("button", { name: "Repeat phrase" })
    .waitFor({ timeout: 22000 });
  assert.equal(await page.locator("#practice-weakest").count(), 0);
  assert.doesNotMatch(await page.locator("#results").innerText(), /Route best/);
  assert.equal(
    await page.evaluate(() => localStorage.getItem(recordKey())),
    saved,
  );
  await page.locator("#full-song").click();
  await page.waitForFunction(() => phase === "playing");
  assert.ok(
    await page.evaluate(
      () => !drill && tempo() === 1 && notes.length === chart.length,
    ),
  );
});

// Given only the installed files, both recordings advance on their own audio clock.
// A paused recording must stay put; switching songs must stop it and reset score.
test("two offline recordings keep time, pause and hand off without overlapping", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    ...devices["Pixel 7"],
    locale: "en-US",
    offline: true,
  });
  page.setDefaultTimeout(6500);
  const requests = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) requests.push(r.url());
  });
  await page.goto(entry);
  for (const [name, pad, bpm] of [
    ["Plains Stage", "low", 125],
    ["Finish line", "high", 145],
  ]) {
    await page.getByRole("button", { name, exact: true }).tap();
    await page.locator("#start").tap();
    await page.waitForFunction(
      (bpm) => music && music.duration > 55 && music.currentTime >= 240 / bpm,
      bpm,
    );
    await page.locator("#" + pad).tap();
    assert.equal(await page.locator("#score").innerText(), "120");
    await page.locator("#pause").tap();
    const paused = await page.evaluate(() => {
      window.lastRecording = music;
      return music.currentTime;
    });
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    assert.equal(await page.evaluate(() => music.currentTime), paused);
    await page.locator("#start").tap();
    await page.waitForFunction((t) => music.currentTime > t + 0.05, paused);
    await page.locator("#pause").tap();
    await page.getByRole("button", { name: "Songs", exact: true }).tap();
    assert.equal(await page.evaluate(() => window.lastRecording.paused), true);
    assert.equal(await page.locator("#score").innerText(), "0");
  }
  assert.deepEqual(requests, []);
});

test("a stalled recording returns to song selection and retries the same track", async (t) => {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, locale: "en-US" });
  await page.clock.install();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let release;
  const stalled = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/plains.mp3",
    async (route) => {
      await stalled;
      await route.abort().catch(() => {});
    },
    { times: 1 },
  );
  await page.goto(entry);
  await page.locator("#plains").click();
  const start = page.locator("#start");
  await start.click();
  assert.equal(await start.isDisabled(), true);
  await page.clock.fastForward(10500);
  assert.match(await page.locator("#details").textContent(), /Try again/);
  assert.equal(await start.isEnabled(), true);
  release();
  await start.click();
  await page.waitForFunction(() => !document.querySelector("#pause").disabled);
  assert.equal(await page.locator("#track").innerText(), "Plains Stage");
  await page.locator("#pause").click();
  assert.deepEqual(errors, []);
});
