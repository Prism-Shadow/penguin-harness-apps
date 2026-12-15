import { bindControls } from "./controls.js";
import { guidance } from "./coach.js";
import {
  COURSE,
  CHASE,
  KITE,
  POWER,
  REGIONS,
  region,
  LANDING_ZONES,
  STAMPS_TO_CLEAR,
  STEP,
  newRide,
  step,
} from "./ride.js";
import { drawMountain } from "./mountain.js";
import { en, zh } from "./words.js";

function hostLanguage() {
  try {
    return (
      window.parent !== window && window.parent.document.documentElement.lang
    );
  } catch {
    return "";
  }
}
const language =
  new URLSearchParams(location.search).get("lang") ||
  hostLanguage() ||
  navigator.language;
const words = language.toLowerCase().startsWith("zh") ? zh : en;
document.documentElement.lang = words === zh ? "zh" : "en";
const $ = (id) => document.getElementById(id);
for (const node of document.querySelectorAll("[data-i]"))
  node.textContent = words[node.dataset.i];
document.title = words.title;
document.querySelector("h1").textContent = words.title;
const board = document.querySelector("canvas");
board.setAttribute("aria-label", words.course);
$("slope").setAttribute("aria-label", words.course);
document.querySelector(".controls").setAttribute("aria-label", words.controls);

let endless = true,
  longest = 0;
let departure = 0,
  medals = 0,
  chain = 0,
  assist = true;
let r = newRide(endless),
  screen = "ready",
  messageUntil = 0,
  previous = 0,
  lag = 0,
  animation = 0;
let record = 0,
  muted = false,
  audio;
try {
  assist = localStorage.getItem("frostline.coach") !== "false";
  longest = Number(localStorage.getItem("frostline.longest")) || 0;
  medals =
    Number(localStorage.getItem("frostline.medals")) & ((1 << REGIONS) - 1);
  chain = Number(localStorage.getItem("frostline.chain")) || 0;
  record = Number(localStorage.getItem("frostline.best")) || 0;
  muted = localStorage.getItem("frostline.muted") === "true";
} catch {}
const departureMenu = $("departure");
for (const [index, name] of words.areas.entries()) {
  departureMenu.add(new Option(name, String(index)));
}
departureMenu.onchange = () => {
  departure = departureMenu.selectedIndex;
  menu(true);
};
const controls = bindControls({
  board,
  screen: () => screen,
  air: () => r.mode === "air",
  start: () => play(screen !== "paused"),
  togglePause: () => (screen === "paused" ? play(false) : pause()),
  toggleSound: () => $("sound").click(),
  sail: () => $("launch").click(),
});
$("launch").onclick = () => {
  if (screen === "playing" && endless) controls.sail();
};
$("assist").checked = assist;
$("assist").onchange = () => {
  assist = $("assist").checked;
  try {
    localStorage.setItem("frostline.coach", String(assist));
  } catch {}
};
function resetControls() {
  controls.reset();
  r.buffer = 0;
  $("prompt").hidden = true;
  $("slope").classList.remove("jump-now");
}
function unlock() {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
  } catch {}
}
function note(hz, after, duration, type) {
  if (!audio || muted || audio.state !== "running") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + after;
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(hz * 0.76, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.055, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration);
}
function sound(cue) {
  if (cue === "launch") {
    note(497, 0, 0.2, "triangle");
    note(746, 0.08, 0.22, "triangle");
    note(996, 0.16, 0.26, "sine");
  }
  if (cue === "jump") note(370, 0, 0.13, "sine");
  if (cue === "fall") note(89, 0, 0.24, "triangle");
  if (cue?.stamp || cue?.type === "boost") {
    note(784, 0.17, 0.13, "triangle");
    note(988, 0.26, 0.19, "sine");
  }
  if (cue === "finish" || cue?.type === "land") {
    note(450, 0, 0.13, "sine");
    note(640, 0.09, 0.19, "sine");
  }
}
function status() {
  $("slope").dataset.screen = screen;
  $("slope").classList.toggle("endless", endless);
  $("coach-option").hidden = !endless || screen === "playing";
  for (const button of document.querySelectorAll("[data-hold]"))
    button.disabled =
      screen !== "playing" &&
      !(button.dataset.hold === "jump" && screen === "ready");
  $("adventure").hidden = !endless || screen !== "playing";
  $("trip").hidden =
    !endless || screen !== "ready" || !(medals & ((1 << (REGIONS - 1)) - 1));
  for (let i = 1; i < REGIONS; i++)
    departureMenu.options[i].disabled = !(medals & (1 << (i - 1)));
  departureMenu.selectedIndex = departure;
  $("personal").hidden = !endless;
  const recordLine = words.records(
    longest,
    chain,
    words.areas.filter((_, i) => medals & (1 << i)).length,
  );
  $("personal").textContent =
    screen === "paused"
      ? words.stats(r.wins, r.launches) + "\n" + recordLine
      : words.raceGuide + (longest ? "\n" + recordLine : "");
  $("sound").textContent = muted ? words.unmute : words.mute;
  $("sound").setAttribute("aria-pressed", String(muted));
  $("pause").textContent = screen === "paused" ? words.resume : words.pause;
  $("pause").disabled = screen !== "playing" && screen !== "paused";
  $("panel").hidden = screen === "playing";
  $("restart").hidden = screen !== "paused";
  $("restart").textContent = words.restart;
  $("menu").hidden = screen === "ready" || screen === "playing";
  $("modes").hidden = screen !== "ready";
  $("endless").setAttribute("aria-pressed", String(endless));
  $("challenge").setAttribute("aria-pressed", String(!endless));
  document.querySelector(".trail").textContent = endless
    ? words.open
    : words.trail;
  if (screen === "playing") return;
  $("heading").textContent =
    screen === "ready"
      ? words.title
      : screen === "paused"
        ? words.paused
        : r.stamps.length >= STAMPS_TO_CLEAR
          ? words.clear
          : words.missed;
  $("instructions").textContent =
    screen === "ready"
      ? endless
        ? words.longGuide
        : words.guide
      : screen === "paused"
        ? endless
          ? words.summary(r.stars, r.bestStreak, r.wipeouts)
          : words.pauseHint
        : words.result(r.stamps.length, r.score, Math.round(r.time), record);
  $("primary").textContent =
    screen === "ready"
      ? words.start
      : screen === "paused"
        ? words.resume
        : words.restart;
}
function saveRun() {
  if (!endless) return;
  longest = Math.max(longest, Math.floor(r.x));
  medals |= r.medals;
  chain = Math.max(chain, r.bestStreak);
  try {
    localStorage.setItem("frostline.medals", String(medals));
    localStorage.setItem("frostline.chain", String(chain));
    localStorage.setItem("frostline.longest", String(longest));
  } catch {}
}
function menu(mode) {
  saveRun();
  endless = mode;
  screen = "ready";
  r = newRide(endless, endless ? departure : 0);
  $("message").textContent = "";
  status();
  paint();
}
$("menu").onclick = () => menu(endless);
$("endless").onclick = () => menu(true);
$("challenge").onclick = () => menu(false);
window.addEventListener("pagehide", saveRun);
function display(id, value) {
  const e = $(id);
  if (e.textContent !== value) e.textContent = value;
}
function paint() {
  drawMountain(board, r);
  const cue = screen === "playing" ? guidance(r, assist).cue : "";
  const now = cue === "catch" || cue === "clear";
  $("slope").classList.toggle("jump-now", now);
  if ($("prompt").hidden !== !cue) $("prompt").hidden = !cue;
  if (cue) display("prompt", words.hints[cue]);
  const names = r.mode === "air" && r.jumped ? words.tricks : words.edges;
  display("left-label", names[0]);
  display("right-label", names[1]);
  display("jump-label", now ? words.now : words.jump);
  display("distance", Math.floor(r.x) + " m");
  display("score", String(r.score));
  display("speed", Math.round(r.speed * 3.6) + " km/h");
  $("progress").style.transform =
    "scaleX(" + (endless ? r.x % COURSE : r.x) / COURSE + ")";
  if (endless) {
    display(
      "stamps",
      r.ridge + 1 + " · " + words.areas[region(r)] + "  ★ " + r.stars,
    );
    const remaining = Math.ceil((r.ridge + 1) * COURSE - r.x);
    const countdown = remaining - CHASE;
    const near = countdown <= 68;
    if ($("chase").hidden !== !near) $("chase").hidden = !near;
    if (near)
      display(
        "chase",
        r.caught
          ? words.caught
          : r.front === null
            ? words.incoming + " · " + Math.max(1, countdown) + " m"
            : words.storm(Math.min(99, Math.ceil(r.x - r.front)), remaining),
      );
    const available = r.energy === POWER && r.mode !== "tumble";
    if ($("launch").disabled !== !available) $("launch").disabled = !available;
    const pct = r.kite ? r.kite / KITE : r.energy / POWER;
    $("fuel").style.transform = "scaleX(" + pct + ")";
    display(
      "power",
      r.kite
        ? r.kite.toFixed(1) + " s"
        : available
          ? words.launchKey
          : words.launch + " " + r.energy + "/" + POWER,
    );
    const distance = r.next.x - r.x;
    display(
      "target",
      words.next(r.next.rock, Math.ceil(distance)) +
        (r.streak > 1 ? "  ×" + Math.min(5, r.streak) : ""),
    );
    const seconds = distance / Math.max(r.speed, 8);
    $("approach").style.transform =
      "scaleX(" + Math.max(0, 1 - seconds / 2) + ")";
    $("target").classList.toggle("danger", r.next.rock && seconds < 1.3);
    $("speed").classList.toggle("boosting", r.boost > 0);
    return;
  }
  $("speed").classList.remove("boosting");
  $("target").classList.remove("danger");
  display(
    "stamps",
    `${words.stamps} ${r.stamps.length}/${LANDING_ZONES.length}`,
  );
  const next = LANDING_ZONES.findIndex(
    (zone, i) => r.x <= zone.end && !r.stamps.includes(i),
  );
  display(
    "target",
    next < 0
      ? words.flag
      : words.target(next + 1, Math.ceil(LANDING_ZONES[next].start - r.x)),
  );
}
function frame(time) {
  if (screen !== "playing") return;
  lag +=
    Math.min(0.08, Math.max(0, (time - previous) / 1000)) *
    guidance(r, assist).rate;
  previous = time;
  while (lag >= STEP) {
    const previousRidge = r.ridge;
    step(r, controls.sample(r.mode === "air"));
    lag -= STEP;
    if (endless && previousRidge !== r.ridge) {
      const won = r.news === "escaped";
      const unlocked = won && region(r) !== 0 && (r.medals & ~medals) !== 0;
      saveRun();
      $("message").textContent =
        (won ? words.win + " · " : "") +
        (unlocked
          ? words.nextScene(words.areas[region(r)])
          : words.areas[region(r)]);
      messageUntil = r.time + 2;
      note(539, 0, 0.14, "triangle");
      note(808, 0.13, 0.2, "triangle");
    } else if (r.news === "incoming") {
      note(265, 0, 0.26, "triangle");
      note(265, 0.28, 0.26, "triangle");
    }
    if (r.cue) {
      sound(r.cue);
      const text =
        r.cue.type === "boost"
          ? words.reward(r.cue.rock, r.cue.bonus) + " · " + words.boost
          : r.cue === "fall"
            ? words.fall
            : r.cue === "recover"
              ? words.recover
              : r.cue.type === "land"
                ? (r.cue.stamp ? words.stamped + " · " : "") +
                  words.landing(r.cue.points, r.cue.flips)
                : null;
      if (
        text &&
        !(endless && r.x % COURSE < 35 && r.ridge > 0) &&
        !(r.cue.type === "land" && !r.cue.flips && r.burst > 0)
      ) {
        $("message").textContent = text;
        messageUntil = r.time + (r.cue.type === "land" ? 0.85 : 1.35);
      }
    }
    if (r.mode === "finished") {
      screen = "finished";
      record = Math.max(record, r.score);
      try {
        if (record > 0) localStorage.setItem("frostline.best", String(record));
      } catch {}
      resetControls();
      $("message").textContent = "";
      status();
      $("primary").focus();
      break;
    }
    if (r.time > messageUntil && $("message").textContent)
      $("message").textContent = "";
  }
  paint();
  if (screen === "playing") animation = requestAnimationFrame(frame);
}
function play(restart) {
  if (restart) {
    r = newRide(endless, endless ? departure : 0);
    $("message").textContent = "";
    messageUntil = 0;
  }
  resetControls();
  unlock();
  screen = "playing";
  board.focus({ preventScroll: true });
  previous = performance.now();
  lag = 0;
  status();
  cancelAnimationFrame(animation);
  animation = requestAnimationFrame(frame);
}
function pause() {
  if (screen !== "playing") return;
  saveRun();
  screen = "paused";
  paint();
  cancelAnimationFrame(animation);
  resetControls();
  status();
}
$("primary").onclick = () => play(screen !== "paused");
$("restart").onclick = () => play(true);
$("pause").onclick = () => (screen === "paused" ? play(false) : pause());
$("sound").onclick = () => {
  muted = !muted;
  try {
    localStorage.setItem("frostline.muted", String(muted));
  } catch {}
  if (!muted) {
    unlock();
    note(500, 0, 0.11, "sine");
  }
  status();
};
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) pause();
}).observe(board);
new ResizeObserver(paint).observe(board);
status();
paint();
