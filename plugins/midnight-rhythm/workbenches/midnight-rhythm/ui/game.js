"use strict";

// Script order in index.html allows an unpacked workbench to run on file://.
let phase = "ready",
  frame = 0;
function setPanel(state) {
  phase = state;
  const p = $("panel");
  $("chain").hidden = state !== "playing" || combo < 5;
  if (state !== "playing") p.querySelector(".card").scrollTop = 0;
  $("select-song").textContent = zh ? "换曲" : "Songs";
  $("select-song").hidden = state !== "paused";
  $("mix").textContent = [
    route === 4 ? "Vitalezzz" : route >= 2 ? "MintoDog" : "PenguinHarness",
    $("bpm").textContent + " BPM",
    (drill?.slice ?? chart).length + (zh ? " 音符" : " notes"),
    drill
      ? words.practice +
        " " +
        (drill.index + 1) +
        " · " +
        Math.round(100 * tempo()) +
        "%"
      : words.record + " " + records[route],
  ].join("  /  ");
  $("mix").hidden = state === "done";
  $("settings").hidden = !["ready", "done"].includes(state);
  document.querySelector(".pads").hidden = !$("settings").hidden;
  $("start").disabled = state === "starting";
  p.hidden = state === "playing";
  $("results").hidden = state !== "done";
  $("retry").hidden = state !== "paused";
  $("routes").hidden = $("settings").hidden;
  $("station").hidden = state !== "playing";
  $("pause").disabled = state !== "playing";
  $("high").disabled = $("low").disabled = state !== "playing";
  $("heading").textContent =
    state === "done"
      ? words.complete
      : state === "paused"
        ? words.paused
        : $("track").textContent;
  $("details").textContent =
    state === "done"
      ? words.score + " · " + points.toLocaleString()
      : state === "paused"
        ? words.wait
        : descriptions[modes.indexOf(mode)];
  $("start").textContent =
    state === "done"
      ? words.again
      : state === "paused"
        ? words.resume
        : state === "starting"
          ? words.loading
          : words.play;
  if (drill && state === "done") {
    $("heading").textContent =
      words.practice +
      " " +
      (drill.index + 1) +
      " · " +
      Math.round(100 * tempo()) +
      "%";
    $("start").textContent = zh ? "重练本段" : "Repeat phrase";
  }
  $("full-song").hidden = !(drill && state === "done");
  if (state === "done") {
    const holds = notes.filter((note) => note.length > 0).length;
    const accuracy = Math.round(
      (100 * (counts[0] + 0.7 * counts[1] + 0.5 * heldNotes)) /
        ((drill?.slice ?? chart).length + 0.5 * holds + missedPresses),
    );
    const grade =
      accuracy >= 95
        ? "S"
        : accuracy >= 85
          ? "A"
          : accuracy >= 75
            ? "B"
            : accuracy >= 65
              ? "C"
              : "D";
    $("details").textContent =
      words.routes[route] +
      " · " +
      (accuracy >= 65 ? words.clear : words.practice) +
      " " +
      grade +
      " · " +
      accuracy +
      "% " +
      words.accuracy;
    if (!drill) {
      records[route] = Math.max(records[route], points);
      try {
        localStorage.setItem(recordKey(), JSON.stringify(records));
      } catch {}
    }
    $("panel").dataset.grade = grade;
    $("results").replaceChildren();
    for (const [name, val] of [
      ["Perfect", counts[0]],
      ["Great", counts[1]],
      ["Miss", counts[2]],
      [words.best, best],
      [words.held, heldNotes + "/" + holds],
      ...(drill ? [] : [[words.record, records[route]]]),
      ...(mode === "duet"
        ? [
            [
              zh ? "双押" : "Chords",
              pairs + "/" + notes.filter((n) => n.pair).length / 2,
            ],
          ]
        : []),
      ...(timing.length
        ? [
            [
              zh ? "平均偏差" : "Mean timing",
              formatOffset(
                Math.round(timing.reduce((x, y) => x + y, 0) / timing.length),
              ),
            ],
          ]
        : []),
    ]) {
      const item = document.createElement("span");
      item.textContent = name + " · ";
      const b = document.createElement("b");
      b.textContent = val;
      item.append(b);
      $("results").append(item);
    }
  }
}

function preview(index) {
  drill = null;
  stopSound();
  chooseRoute(index);
  resetScore();
  setPanel("ready");
  draw(0);
}
function playbackError() {
  drill = null;
  stopSound();
  resetScore();
  setPanel("ready");
  draw(0);
  $("details").textContent = words.error;
  $("start").focus({ preventScroll: true });
}
async function start() {
  if (phase === "starting" || phase === "playing") return;
  const resume = phase === "paused";
  setPanel("starting");
  try {
    if (!resume) {
      prepareSound();
      notes = (drill?.slice ?? chart).map((note) => ({ ...note, hit: false }));
      resetScore();
    }
    await resumeSound(resume);
  } catch {
    playbackError();
    return;
  }
  setPanel("playing");
  startSchedule();
  if (document.hidden || !inView) {
    pause();
    return;
  }
  lastAdvance = performance.now();
  lastTime = elapsed();
  tick();
}
function pause() {
  if (phase !== "playing") return;
  activeHold = null;
  setPanel("paused");
  cancelAnimationFrame(frame);
  pauseSound();
  $("start").focus({ preventScroll: true });
}
$("full-song").textContent = zh ? "完整演奏" : "Full track";
$("full-song").onclick = () => {
  drill = null;
  start();
};
$("start").onclick = start;
$("pause").onclick = pause;
$("select-song").onclick = () => {
  if (phase !== "paused") return;
  preview(route);
  $(routes[route]).focus();
};
$("retry").onclick = () => {
  setPanel("ready");
  start();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) void pause();
});

// Use wall time only to detect a stalled decoder. Scoring never advances while
// the audio clock is frozen, including time spent in the pause menu.
let lastAdvance = 0,
  lastTime = 0;
function tick() {
  if (phase !== "playing") return;
  const now = elapsed();
  if (now !== lastTime) {
    lastTime = now;
    lastAdvance = performance.now();
  } else if (performance.now() - lastAdvance > 10000) {
    playbackError();
    return;
  }
  if (music?.error) {
    playbackError();
    return;
  }
  const t = chartTime();
  advanceScore(t);
  draw(t);
  if (music?.ended || now >= trackEnd()) {
    pauseSound();
    setPanel("done");
    $("start").focus();
    return;
  }
  frame = requestAnimationFrame(tick);
}
let inView = true;
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  if (!inView) void pause();
}).observe(canvas);
window.addEventListener("pagehide", pause);

function resize() {
  measureStage();
  draw(phase === "ready" ? 0 : phase === "done" ? duration : chartTime());
}
new ResizeObserver(resize).observe(canvas);
window.addEventListener("resize", resize);
setPanel("ready");
resize();
