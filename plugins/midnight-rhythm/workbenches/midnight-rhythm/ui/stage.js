"use strict";

function riderScale(w, h) {
  return Math.max(0.68, Math.min(1.44, w / 620, h / 290));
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
  const x = gate - 36 * size + recoil * 10 * size;
  const ground = lanes[1] - 18 * size;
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
    y -= (1 - Math.cos((t / beat) * Math.PI * 2)) * 1.5 * size;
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
function note(x, y, r, lane) {
  ctx.save();
  ctx.translate(x, y);
  const colour = lane ? peach : mint;
  ctx.lineJoin = "round";
  // Directional comets keep their dark rim against both the sky and the rails.
  if (motion)
    shape(
      [
        [r * 0.25, -r * 0.8],
        [r * 2.35, 0],
        [r * 0.25, r * 0.8],
      ],
      colour + "72",
    );
  ellipse(0, 1, r * 1.17, r * 1.17, "#151331");
  ellipse(0, 0, r, r, colour);
  ellipse(0, 0, r * 0.83, r * 0.83, lane ? "#ed8957" : "#32bfa0");
  // Each note carries the arrow from its pad, including in monochrome.
  shape(
    [
      [0, -r],
      [r, 0],
      [0, r],
      [-r, 0],
    ],
    colour,
  );
  ctx.scale(1, lane ? -1 : 1);
  line(-r * 0.43, r * 0.18, 0, -r * 0.32, "#142338", 2.5);
  line(0, -r * 0.32, r * 0.43, r * 0.18, "#142338", 2.5);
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
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  const palette =
    route === 4
      ? ["#072d42", "#3e568d", "#f58f60"]
      : route === 3
        ? ["#17113d", "#7e397c", "#ff9968"]
        : route === 2
          ? ["#11364c", "#26848c", "#c0f0a3"]
          : daylight.matches
            ? ["#646ea2", "#d6a7b4", "#ffcb97"]
            : ["#171b42", "#545b91", "#c485a0"];
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.55, palette[1]);
  sky.addColorStop(1, palette[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  stars(w, h, t);
  nightRail(w, h, t);
  if (combo >= 15 && motion) {
    for (let i = 0; i < 16; i++) {
      const x = w * (1 - ((i * 0.618 + t * (0.8 + (i % 3) * 0.16)) % 1)),
        y = h * (i % 2 ? 0.04 + 0.015 * i : 0.98 - 0.009 * i);
      line(x, y, x + w * 0.09, y, i % 2 ? "#ffc3989c" : "#a4fbd9a6", 2);
    }
  }
  // A streak lights the windows of a passing sound desk, four beats per bar.
  if (combo >= 4) {
    const lit = Math.min(8, Math.floor(combo / 4) + 1);
    const step = motion ? Math.floor(t / beat) % 4 : 0;
    const x = Math.max(12, w - 72);
    for (let i = 0; i < 8; i++) {
      const height = i < lit ? 5 + 3 * ((i + step) % 4) : 3;
      ctx.fillStyle = i < lit ? (route ? "#ffd09e" : "#afffe0") : "#445073";
      ctx.fillRect(x + i * 7, 24 - height, 4, height);
    }
  }
  const gate = Math.max(54, w * 0.2),
    lanes = [h * 0.42, h * 0.76],
    scale = Math.min(h / 230, w / 440, 1.65);
  // Allow a visible gap even between same-lane eighths on a narrow phone.
  const radius = Math.max(11, 13 * scale);
  const approach = Math.min(2.45, ((w - gate) * beat) / (radius * 5.8));
  const pitch = ((w - gate) * beat) / approach;
  for (let lane = 0; lane < 2; lane++) {
    const y = lanes[lane],
      ink = lane ? peach : mint;
    ctx.fillStyle = lane ? "#221b34c9" : "#192439bd";
    ctx.fillRect(0, y - h * 0.057, w, h * 0.115);
    line(0, y, w, y, ink + "90", 1.3);

    for (
      let xx = gate + (motion ? ((-t / beat) % 1) * pitch : 0);
      xx < w;
      xx += pitch
    ) {
      line(xx, y - 2, xx, y + 2, ink + "99", 1.5);
    }
    const pulse = motion ? Math.max(0, 1 - ((t / beat) % 1) * 3) : 0;
    line(
      gate - 11 * scale,
      y + 12 * scale,
      gate + 10 * scale,
      y + 12 * scale,
      ink,
      1.8,
    );
    ellipse(
      gate,
      y,
      13 * scale + pulse * 3,
      13 * scale + pulse * 3,
      ink + "32",
    );
    ctx.save();
    ctx.translate(gate, y);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(-6 * scale, -6 * scale, 12 * scale, 12 * scale);
    ctx.restore();
  }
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
      const ink = n.lane ? peach : mint;
      line(
        x1,
        lanes[n.lane],
        x2,
        lanes[n.lane],
        ink + "b8",
        Math.max(5, 7 * scale),
      );
      line(x2, lanes[n.lane] - 6, x2, lanes[n.lane] + 6, ink, 3);
      if (activeHold?.note === n) {
        const progress = Math.max(0, Math.min(1, (t - n.time) / n.length));
        ctx.beginPath();
        ctx.arc(
          gate,
          lanes[n.lane],
          17 * scale,
          -Math.PI / 2,
          -Math.PI / 2 + progress * Math.PI * 2,
        );
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
    if (n.hit) continue;
    if (offset < -0.28 || offset > approach * 1.1) continue;
    if (n.pair) {
      const center = gate + (offset * (w - gate)) / approach;
      if (n.lane === 0) line(center, lanes[0], center, lanes[1], "#ffdb71", 3);
      ctx.beginPath();
      ctx.arc(center, lanes[n.lane], radius + 3, 0, 2 * Math.PI);
      ctx.strokeStyle = "#ffdb71";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    note(
      gate + (offset * (w - gate)) / approach,
      lanes[n.lane],
      radius,
      n.lane,
    );
  }
  paintRider(w, h, gate, lanes, t);
  // Keep the last eight timing samples visible together, even on dense chords.
  if (phase === "playing" && timing.length && h >= 200) {
    const cx = w * 0.5,
      cy = h * 0.925,
      span = Math.min(115, w * 0.24);
    ctx.save();
    line(cx - span, cy, cx + span, cy, "#17182b", 10);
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
    ctx.font = "bold 12px system-ui";
    ctx.strokeStyle = "#161832";
    ctx.lineWidth = 3;
    const caption =
      (ms > 0 ? words.late : ms < 0 ? words.early : "Perfect") +
      " " +
      Math.abs(ms) +
      " ms";
    ctx.strokeText(caption, cx, cy - 12);
    ctx.fillText(caption, cx, cy - 12);
    ctx.restore();
  }
  if (lastHit && t - lastHit.t < 0.65) {
    const dt = t - lastHit.t;
    ctx.save();
    const opacity = Math.min(1, (0.65 - dt) * 5);
    ctx.globalAlpha = opacity;
    if (lastHit.chord && motion && dt < 0.32) {
      ctx.globalAlpha = 1 - dt / 0.32;
      for (let i = 0; i < 12; i++) {
        const x = gate + Math.sin(i * 2.4) * dt * 320;
        const y = lanes[i % 2] + (i % 2 ? 1 : -1) * dt * (120 + 9 * i);
        line(
          x,
          y,
          x + Math.sin(i * 2.4) * 7,
          y + (i % 2 ? 8 : -8),
          "#ffe890",
          3,
        );
      }
    }
    if (!lastHit.miss && motion && dt < 0.34) {
      ctx.strokeStyle = lastHit.lane ? peach : mint;
      ctx.lineWidth = Math.max(1, 3 * (1 - dt / 0.34));
      ctx.beginPath();
      ctx.arc(
        gate,
        lanes[lastHit.lane],
        (11 + dt * 68) * scale,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const angle = (k * Math.PI) / 3,
          r = (13 + dt * 83) * scale;
        line(
          gate + Math.cos(angle) * r,
          lanes[lastHit.lane] + Math.sin(angle) * r,
          gate + Math.cos(angle) * (r + 6),
          lanes[lastHit.lane] + Math.sin(angle) * (r + 6),
          lastHit.lane ? peach : mint,
          2,
        );
      }
    }
    // The SVG rider is composited above the canvas. Keep the judgement
    // between the two lanes, just beyond its furthest point during recoil.
    ctx.globalAlpha = opacity;
    ctx.font = "bold " + Math.max(14, 16 * scale) + "px system-ui";
    ctx.fillStyle = lastHit.miss ? "#f8c2c6" : lastHit.lane ? peach : mint;
    ctx.textAlign = "center";
    const label =
      lastHit.label === "Miss" ? (zh ? "漏拍" : "Miss") : lastHit.label;
    const start = gate + 44 * riderScale(w, h) + 6;
    const available = Math.max(1, w - start - 8);
    const width = Math.min(available, ctx.measureText(label).width);
    const labelX = start + width / 2;
    const labelY = (lanes[0] + lanes[1]) / 2;
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#192236";
    ctx.strokeText(label, labelX, labelY, available);
    ctx.fillText(label, labelX, labelY, available);
    ctx.restore();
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
  const clock =
    Math.floor(t / 60) + ":" + String(Math.floor(t) % 60).padStart(2, "0");
  if ($("time").textContent !== clock) $("time").textContent = clock;
}
