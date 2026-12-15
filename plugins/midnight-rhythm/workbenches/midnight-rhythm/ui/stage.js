"use strict";

function riderScale(w, h) {
  return Math.max(0.58, Math.min(1.98, w / 470, h / 310));
}

function paintRider(w, h, gate, lanes, t) {
  // The strike owns the pose even before a note arrives. Only judge() owns score and timing.
  const age =
    activeHold && activeHold.note.lane === action?.lane
      ? 0.2
      : action
        ? Math.max(0, t - action.t)
        : Infinity;
  const size = riderScale(w, h);
  const recoil = motion && age < 0.19 ? Math.sin((Math.PI * age) / 0.19) : 0;
  const x = gate - 46 * size + recoil * 6 * size;
  const ground = lanes[1] - 9 * size;
  const high = lanes[0] - 3 * size;
  let y = ground,
    angle = 0,
    pose = "coast";
  if (action?.lane === 0 && age < 0.56) {
    pose = "flight";
    const lift =
      age < 0.13
        ? 0.73 + 0.27 * Math.sin(((age / 0.13) * Math.PI) / 2)
        : age < 0.29
          ? 1
          : 1 - Math.pow((age - 0.29) / 0.27, 1.65);
    y = motion ? ground + (high - ground) * lift : high;
    angle = motion ? -10 + 18 * Math.max(0, (age - 0.29) / 0.27) : -4;
  } else if (action && (action.lane === 1 ? age < 0.43 : age < 0.7)) {
    pose = action.lane === 1 ? "carve" : "land";
    y = ground + (motion ? 7 + 3 * Math.sin(age * 16) : 9) * size;
    angle = -2;
  } else if (motion) {
    y -= (1 - Math.cos((t / beat) * Math.PI * 2)) * 2.1 * size;
  }
  const rider = $("rider");
  if (rider.dataset.pose !== pose) rider.dataset.pose = pose;
  rider.style.transform =
    "translate(" +
    (x - 52) +
    "px," +
    (y - 44) +
    "px) scale(" +
    size * (1 + recoil * 0.08) +
    ") rotate(" +
    angle +
    "deg)";
  $("high").classList.toggle(
    "struck",
    t - padTimes[0] < 0.15 || activeHold?.note.lane === 0,
  );
  $("low").classList.toggle(
    "struck",
    t - padTimes[1] < 0.15 || activeHold?.note.lane === 1,
  );
  if (!motion || !action) return;
  const burst = action.lane === 0 && age >= 0.56 ? age - 0.56 : age;
  if (burst > 0.3) return;
  ctx.save();
  ctx.globalAlpha = (1 - burst / 0.3) * 0.85;
  const originY =
    action.lane === 0 && age < 0.56 ? y + 13 * size : y + 23 * size;
  for (let i = 0; i < 7; i++) {
    const length = (9 + (i % 4) * 5) * size;
    const dx = (28 + burst * (66 + i * 29)) * size;
    const dy = (i - 3) * (2 + burst * 13) * size;
    line(
      x - dx,
      originY + dy,
      x - dx - length,
      originY + dy + 3 * size,
      i % 2 ? "#ffe5ae" : "#a5fff4",
      (2.8 - (i % 3) * 0.5) * size,
    );
  }
  ctx.restore();
}
// Each courier has a different silhouette. The arrow is always upright
// relative to its lane and the face stays right-side-up in both lanes.
function note(x, y, r, lane, charged, phase) {
  const colour = lane ? peach : mint;
  const shade = lane ? "#ff684e" : "#20bfc7";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 24, r / 24);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (motion) {
    motif("M8 -13L41 -5L30 -1L38 3L10 13Z", colour + "50");
    line(19, -3, 33, -3, colour, 2);
    line(21, 4, 28, 4, colour, 1.5);
  }
  if (charged) {
    ellipse(0, 0, 27.6, 27.6, "#ffe968");
    ellipse(0, 0, 25, 25, "#c15a25");
  }
  if (lane) {
    motif(
      "M-19 -11Q-29 -26 -12 -19L-5 -21Q8 -24 12 -17Q28 -24 20 -8Q26 11 12 18L0 25L-13 19Q-24 16 -19 -11",
      colour,
      nightInk,
      3,
    );
    motif("M-18 0Q-3 8 18 0L16 11L0 22L-15 12Z", shade);
  } else {
    motif(
      "M-20 2Q-34 -13 -18 -8L-8 -19L0 -25L9 -19L19 -8Q35 -12 21 2Q25 19 7 21H-9Q-25 19 -20 2",
      colour,
      nightInk,
      3,
    );
    motif("M-18 4Q-14 17 0 17Q13 17 19 3Q21 19 6 20H-8Q-20 17 -18 4", shade);
    motif(
      "M-17 1L-31 -2Q-29 8 -18 9M17 1L31 -2Q29 8 18 9",
      "#fff6cb",
      nightInk,
      2.6,
    );
  }
  const face = lane ? -6 : 6;
  for (const side of [-1, 1]) {
    const eye = side * 7 - 2;
    if (phase > 0.9) line(eye - 2, face, eye + 2, face, nightInk, 2.7);
    else {
      ellipse(eye, face, 2.6, 4.1, nightInk);
      ellipse(eye - 0.5, face - 1.4, 0.85, 1.2, "#fff");
    }
    ellipse(side * 12 - 1, face + 4, 2.8, 1.55, lane ? "#fa525d" : "#ed8cb6");
  }
  ctx.save();
  ctx.translate(-2, face + 2);
  motif("M-2 0Q0 4 2 0", null, nightInk, 1.75);
  ctx.restore();
  ctx.scale(1, lane ? -1 : 1);
  motif("M-10 -6L0 -16L10 -6", null, "#fffadd", 8.5);
  motif("M-10 -6L0 -16L10 -6", null, nightInk, 5.6);
  ctx.restore();
}
function rails(w, y, lane, gate, r, pitch, clock, pulse) {
  const colour = lane ? peach : mint;
  const depth = r * 1.35;
  block(0, y - depth, w, 2 * depth, lane ? "#2b163ddf" : "#111943df");
  block(0, y - depth, w, 2, colour + "46");
  block(0, y + depth, w, 2, colour + "80");
  line(0, y, w, y, colour + "44", 1.4);
  const first = gate - (clock % 1) * pitch;
  for (let x = first; x < w; x += pitch) {
    line(x, y - 3, x, y + 3, colour + "ab", 2);
    block(x - r * 0.32, y + depth - 2, r * 0.64, 3, colour);
  }
  ctx.save();
  ctx.translate(gate, y);
  const size = r * (1.08 + 0.12 * pulse);
  ellipse(0, 0, size, size, nightInk);
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, size, 0, Math.PI * 2);
  ctx.stroke();
  ctx.scale(r / 22, r / 22);
  motif("M0 -16L3 -4L14 0L3 4L0 16L-3 4L-14 0L-3 -4Z", colour);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(1, sign);
    motif("M-7 -35L0 -27L7 -35Z", colour, nightInk, 1.5);
    ctx.restore();
  }
  ctx.restore();
}
function sustain(sx, ex, y, r, lane, progress) {
  const colour = lane ? peach : mint;
  ctx.save();
  ctx.lineCap = "round";
  line(sx, y, ex, y, nightInk, r * 0.91);
  line(sx, y, ex, y, colour, r * 0.66);
  line(sx, y - r * 0.11, ex, y - r * 0.11, "#fff8df", r * 0.135);
  const tail = r * 0.53;
  ellipse(ex, y, tail, tail, nightInk);
  ellipse(ex, y, tail * 0.68, tail * 0.68, colour);
  if (progress !== null) {
    ctx.beginPath();
    ctx.arc(
      sx,
      y,
      r * 1.42,
      -Math.PI / 2,
      -Math.PI / 2 + progress * Math.PI * 2,
    );
    ctx.strokeStyle = "#fff8df";
    ctx.lineWidth = Math.max(3, r * 0.19);
    ctx.stroke();
    if (motion) sparkle(ex, y, r * 0.88, "#fffacd");
  }
  ctx.restore();
}
function linkNotes(x, lanes, r) {
  const gold = "#ffdd60";
  // Either lane can appear first in a chord. Stop at the rims so the link
  // never paints over the other courier, regardless of chart order.
  const top = lanes[0] + r * 1.1,
    bottom = lanes[1] - r * 1.1;
  line(x, top, x, bottom, nightInk, 6);
  line(x, top, x, bottom, gold, 3);
  const steps = Math.max(2, Math.floor((lanes[1] - lanes[0]) / (r * 1.7)));
  for (let i = 1; i < steps; i++) {
    const y = lanes[0] + ((lanes[1] - lanes[0]) * i) / steps;
    const k = r * 0.21;
    shape(
      [
        [x, y - k * 1.4],
        [x + k, y],
        [x, y + k * 1.4],
        [x - k, y],
      ],
      gold,
    );
  }
}
function impact(x, y, r, age, colour) {
  ctx.save();
  ctx.translate(x, y);
  const travel = 1 - (1 - age) * (1 - age);
  const ring = r * (0.98 + travel * 1.55);
  ctx.globalAlpha = 1 - age;
  ctx.lineWidth = Math.max(1, r * (0.26 - 0.24 * travel));
  ctx.strokeStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 0, ring, 0, Math.PI * 2);
  ctx.stroke();
  if (age < 0.44) {
    ctx.save();
    ctx.scale(r / 23, r / 23);
    ctx.rotate(travel * 0.45);
    ctx.globalAlpha = (1 - age / 0.44) * 0.95;
    motif(
      "M-13 -14L-9 -37L1 -18L27 -34L18 -10L46 1L18 8L26 30L5 15L-8 34L-14 11L-39 8L-20 -3L-36 -26Z",
      colour,
    );
    motif(
      "M-7 -6L0 -26L4 -8L23 -5L8 2L11 16L0 9L-19 15L-10 1L-21 -9Z",
      "#fffee4",
    );
    ctx.restore();
  }
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI * 0.25 + 0.32 * travel;
    const d = ring + r * travel * (i % 3 === 0 ? 1.45 : 0.42);
    const px = Math.cos(angle) * d,
      py = Math.sin(angle) * d;
    if (i % 2) sparkle(px, py, r * (0.58 - 0.37 * age), "#fff5b2");
    else
      line(
        px,
        py,
        px + Math.cos(angle) * r * 0.48,
        py + Math.sin(angle) * r * 0.48,
        colour,
        r * 0.14,
      );
  }
  ctx.restore();
}
function judgement(hit, age, w, h, gate, lanes, radius) {
  ctx.save();
  const fade = Math.min(1, (0.65 - age) * 5);
  const punch = motion && age < 0.16 ? Math.sin((Math.PI * age) / 0.16) : 0;
  const ink = hit.miss
    ? "#ff718b"
    : hit.chord
      ? "#ffe060"
      : hit.lane
        ? peach
        : mint;
  const fontSize =
    Math.max(13, Math.min(32, radius * 1.13)) * (1 + punch * 0.075);
  ctx.font = "italic 950 " + fontSize + "px system-ui";
  const label = hit.label === "Miss" ? (zh ? "漏拍" : "Miss") : hit.label;
  // SVG artwork sits above the canvas. Leave room for its widest recoil,
  // the caption outline and the slanted edge, including on narrow phones.
  const start = gate + 44 * riderScale(w, h) + fontSize * 0.91;
  const available = Math.max(1, w - start - fontSize);
  const width = Math.min(available, ctx.measureText(label).width);
  const x = start + width / 2;
  const y = (lanes[0] + lanes[1]) / 2;
  const side = width / 2 + fontSize * 0.38;
  const depth = fontSize * 0.72;
  ctx.translate(x, y);
  ctx.globalAlpha = fade;
  shape(
    [
      [-side, -depth * 0.87],
      [side + depth * 0.45, -depth],
      [side, depth * 0.72],
      [-side - depth * 0.43, depth],
    ],
    nightInk,
  );
  shape(
    [
      [-side - depth * 0.47, depth * 1.04],
      [side, depth * 0.7],
      [side * 0.71, depth * 1.02],
      [-side * 0.54, depth * 1.19],
    ],
    ink,
  );
  if (!hit.miss) {
    sparkle(-side + depth * 0.05, -depth * 0.71, fontSize * 0.38, "#fffce4");
    sparkle(side + depth * 0.08, depth * 0.49, fontSize * 0.28, ink);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.fillText(label, 0, 0, available);
  ctx.restore();
}
let layout;
function measureStage() {
  const box = canvas.getBoundingClientRect(),
    w = box.width,
    h = box.height;
  if (!w || !h) {
    layout = null;
    return;
  }
  const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(1800000 / (w * h)));
  if (
    canvas.width !== Math.round(w * dpr) ||
    canvas.height !== Math.round(h * dpr)
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout = { w, h };
}
function draw(t) {
  if (!layout) return;
  const { w, h } = layout;
  const gate = Math.max(60, w * 0.232);
  const lanes = [h * 0.38, h * 0.685];
  const radius = Math.max(12, Math.min(30, h * 0.052, w * 0.041));
  // Keep the platform immediately under the lower rail on portrait screens.
  // A fixed fraction of height leaves a visible gap under a small rider.
  const platformY =
    lanes[1] +
    Math.min(h * 0.079, Math.max(radius * 1.44, riderScale(w, h) * 29));
  nightRail(w, h, t, platformY);
  // Eighth-note clusters retain room for the wings at phone widths.
  const approach = Math.min(2.45, ((w - gate) * beat) / (radius * 5.95));
  const pitch = ((w - gate) * beat) / approach;
  const clock = motion ? t / beat : 0;
  const pulse = motion ? Math.pow(1 - (clock % 1), 3) : 0;
  if (combo >= 15 && motion) {
    for (let i = 0; i < 12; i++) {
      const x = w * (1 - ((i * 0.618 + t * (0.75 + (i % 3) * 0.18)) % 1));
      const y = h * (i % 2 ? 0.17 + 0.01 * i : 0.867 - 0.004 * i);
      line(x, y, x + w * 0.095, y, i % 2 ? "#ffc398af" : "#a4fbd9b0", 2);
    }
  }
  for (let lane = 0; lane < 2; lane++)
    rails(w, lanes[lane], lane, gate, radius, pitch, clock, pulse);
  const visible = phase === "ready" ? chart : notes;
  for (
    let i = phase === "ready" ? 0 : Math.max(0, cursor - 4);
    i < visible.length;
    i++
  ) {
    const n = visible[i];
    if (n.time > t + approach * 1.1) break;
    const offset = n.time - t;
    const end = offset + (n.length || 0);
    if (
      n.length &&
      end >= 0 &&
      offset < approach &&
      (!n.hit || activeHold?.note === n)
    ) {
      const x1 = gate + (Math.max(0, offset) * (w - gate)) / approach;
      const x2 = gate + (end * (w - gate)) / approach;
      const progress =
        activeHold?.note === n
          ? Math.max(0, Math.min(1, (t - n.time) / n.length))
          : null;
      sustain(x1, x2, lanes[n.lane], radius, n.lane, progress);
    }
    if (n.hit || offset < -0.28 || offset > approach * 1.1) continue;
    const x = gate + (offset * (w - gate)) / approach;
    if (n.pair && n.lane === 0) linkNotes(x, lanes, radius);
    note(
      x,
      lanes[n.lane],
      radius,
      n.lane,
      n.pair,
      motion ? (clock * 0.5 + i * 0.35) % 1 : 0,
    );
  }
  paintRider(w, h, gate, lanes, t);
  // Keep the last eight timing samples visible together, even on dense chords.
  if (phase === "playing" && timing.length && h >= 200) {
    const cx = w * 0.5,
      cy = h * 0.821,
      span = Math.min(115, w * 0.21);
    ctx.save();
    line(cx - span, cy, cx + span, cy, "#17182b", h < 340 ? 6 : 10);
    line(cx - span * 0.61, cy, cx + span * 0.61, cy, "#517577", 5);
    line(cx, cy - 8, cx, cy + 8, "white", 1.5);
    for (let i = Math.max(0, timing.length - 8); i < timing.length; i++) {
      const x = cx + ((timing[i] * tempo()) / 205) * span;
      const current = i === timing.length - 1;
      ctx.globalAlpha = current ? 1 : 0.36;
      line(x, cy - 5, x, cy + 5, current ? "#ffe697" : "#fff", current ? 4 : 2);
    }
    const ms = Math.round(timing.at(-1));
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.font = "bold " + (h < 400 ? 10 : 13) + "px system-ui";
    ctx.strokeStyle = "#161832";
    ctx.lineWidth = 3;
    const caption =
      (ms > 0 ? words.late : ms < 0 ? words.early : "Perfect") +
      " " +
      Math.abs(ms) +
      " ms";
    ctx.strokeText(caption, cx, cy - 11);
    ctx.fillText(caption, cx, cy - 11);
    ctx.restore();
  }
  if (lastHit && t >= lastHit.t && t - lastHit.t < 0.65) {
    const age = t - lastHit.t;
    if (!lastHit.miss && motion && age < 0.32) {
      for (let lane = 0; lane < 2; lane++) {
        if (lastHit.chord || lane === lastHit.lane)
          impact(
            gate,
            lanes[lane],
            radius,
            age / 0.32,
            lastHit.chord ? "#ffe477" : lane ? peach : mint,
          );
      }
    }
    judgement(lastHit, age, w, h, gate, lanes, radius);
  }
  const stop = Math.min(3, Math.max(0, Math.floor((t / duration) * 4)));
  if (drill) {
    const key = "phrase-" + drill.index + "-" + tempo();
    if ($("station").dataset.stop !== key) {
      $("station").dataset.stop = key;
      $("station").textContent =
        words.practice +
        " " +
        (drill.index + 1) +
        " · " +
        Math.round(100 * tempo()) +
        "%";
    }
  } else if ($("station").dataset.stop !== String(stop)) {
    $("station").dataset.stop = String(stop);
    $("station").textContent = stop + 1 + " / 4 · " + words.stations[stop];
  }
  $("meter").style.transform =
    "scaleX(" +
    Math.max(
      0,
      Math.min(1, (t - trackOrigin()) / (trackEnd() - trackOrigin())),
    ) +
    ")";
  const displayTime =
    Math.floor(t / 60) + ":" + String(Math.floor(t) % 60).padStart(2, "0");
  if ($("time").textContent !== displayTime)
    $("time").textContent = displayTime;
}
