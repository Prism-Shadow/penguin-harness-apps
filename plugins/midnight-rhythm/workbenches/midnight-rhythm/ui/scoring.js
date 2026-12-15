"use strict";

// The note cursor and counters belong to one performance. The chart is never mutated.
let missedTimes = new Set(),
  padTimes = [-Infinity, -Infinity],
  cursor = 0,
  timing = [],
  pairs = 0,
  notes = [],
  points = 0,
  combo = 0,
  best = 0,
  counts = [0, 0, 0],
  missedPresses = 0,
  heldNotes = 0,
  activeHold = null,
  lastHit = null,
  action = null;
function resetScore() {
  missedTimes = new Set();
  padTimes.fill(-Infinity);
  timing = [];
  pairs = 0;
  cursor = 0;
  points = combo = best = 0;
  missedPresses = heldNotes = 0;
  activeHold = lastHit = action = null;
  counts = [0, 0, 0];
  scoreView();
}
function scoreView() {
  $("score").textContent = points.toLocaleString();
  $("combo").textContent = combo + "×";
  const chain = $("chain");
  chain.hidden = combo < 5 || phase !== "playing";
  if (!chain.hidden) {
    chain.textContent =
      (combo >= 15 ? (zh ? "高能  " : "FEVER  ") : "") + combo + " ×";
    if (motion)
      chain.animate(
        [{ transform: "scale(1.23) rotate(-4deg)" }, { transform: "scale(1)" }],
        { duration: 170, easing: "ease-out" },
      );
  }
}
function finishHold(t) {
  if (activeHold && t >= activeHold.note.time + activeHold.note.length) {
    const lane = activeHold.note.lane;
    heldNotes++;
    points += 80;
    activeHold = null;
    lastHit = { t, lane, label: words.held + " +80" };
    tone(hz(lane ? 69 : 81), audio.currentTime, 0.13, 0.085);
    scoreView();
  }
}
function release(control) {
  if (activeHold?.control !== control) return;
  if (phase === "playing") {
    const t = chartTime();
    finishHold(t);
    if (activeHold) {
      lastHit = {
        t,
        lane: activeHold.note.lane,
        label: words.released,
        miss: true,
      };
    }
  }
  activeHold = null;
}
function strike(lane, control) {
  if (phase !== "playing") return;
  const t = chartTime();
  action = { lane, t };
  padTimes[lane] = t;
  judge(lane, t, control);
  draw(t);
}
function judge(lane, t, control) {
  let nearest = null,
    diff = 0.205;
  for (let i = cursor; i < notes.length; i++) {
    const n = notes[i];
    if (n.time > t + 0.205) break;
    const d = Math.abs(n.time - t);
    if (!n.hit && n.lane === lane && d <= diff) {
      nearest = n;
      diff = d;
    }
  }
  if (!nearest) {
    if (t >= notes[0].time - 0.205) {
      missedPresses++;
      points = Math.max(0, points - 25);
      combo = 0;
      lastHit = { t, lane, label: words.stray, miss: true };
      scoreView();
    }
    return;
  }
  finishHold(t);
  nearest.hit = true;
  timing.push(((t - nearest.time) * 1000) / tempo());
  const chord =
    nearest.pair &&
    lastHit?.pairTime === nearest.time &&
    Math.abs(lastHit.t - t) <= 0.13 * tempo();
  if (chord) {
    pairs++;
    points += 100;
  }
  const perfect = diff <= 0.125;
  counts[perfect ? 0 : 1]++;
  combo++;
  best = Math.max(best, combo);
  points += (perfect ? 120 : 75) + Math.min(40, (combo - 1) * 2);
  if (nearest.length && control) activeHold = { note: nearest, control };
  lastHit = {
    t,
    lane,
    pairTime: nearest.pair ? nearest.time : null,
    chord,
    label: chord
      ? zh
        ? "双押 +100"
        : "Duet +100"
      : nearest.length
        ? words.hold
        : perfect
          ? "Perfect"
          : t < nearest.time
            ? words.early
            : words.late,
  };
  tone(
    hz(lane ? 62 : 74),
    audio.currentTime,
    0.082,
    perfect ? 0.085 : 0.055,
    "sine",
  );
  scoreView();
}

function advanceScore(t) {
  finishHold(t);
  while (cursor < notes.length && t > notes[cursor].time + 0.205) {
    const n = notes[cursor++];
    if (!n.hit) {
      n.hit = true;
      combo = 0;
      n.missed = true;
      counts[2]++;
      missedTimes.add(n.time);
      lastHit = { t, lane: n.lane, label: "Miss", miss: true };
      scoreView();
    }
  }
}
