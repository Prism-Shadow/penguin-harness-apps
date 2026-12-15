"use strict";

const mint = "#a4fbd9",
  peach = "#ffc398",
  canvas = $("scene"),
  ctx = canvas.getContext("2d"),
  motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function ellipse(x, y, rx, ry, colour, rotation = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}
function line(x1, y1, x2, y2, colour, weight) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = weight;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function shape(points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const p of points.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fill();
}
function stars(w, h, t) {
  for (let i = 0; i < 38; i++) {
    const x = (i * 173.1 + 64) % w,
      y = (i * i * 7.3 + 23) % (h * 0.68);
    const glow = 0.35 + 0.3 * Math.sin(i + (motion ? t * 0.6 : 0));
    ctx.fillStyle = "rgba(255,244,213," + glow + ")";
    ctx.fillRect(x, y, i % 5 ? 1.2 : 2, i % 5 ? 1.2 : 2);
  }
}
const daylight = matchMedia("(prefers-color-scheme: light)");
// The night race overlooks an elevated line. Lit windows ride the beat in groups of four.
function skyline(w, h, t) {
  const span = Math.max(36, h * 0.125);
  const travel = t * 22;
  const phase = Math.floor(t / beat) % 4;
  for (let j = -1; j <= w / span + 1; j++) {
    const i = j + Math.floor(travel / span);
    const x = j * span - (travel % span);
    const y = h * (0.35 + 0.24 * Math.abs(Math.sin(7.19 * i)));
    const width = span * 0.86;
    ctx.fillStyle = i % 3 ? "#24254a" : "#382859";
    ctx.fillRect(x, y, width, h * 0.71 - y);
    ctx.fillRect(x + width * 0.3, y - 6, width * 0.4, 6);
    if (i % 3 === 0) {
      line(x + width * 0.5, y - 6, x + width * 0.5, y - 21, "#423661", 2);
      ellipse(x + width * 0.5, y - 22, 2, 2, "#ff9c78");
    }
    ctx.fillStyle = i % 2 ? "#88e9ee90" : "#ff9ecc8a";
    for (let row = 0; row < 6; row++) {
      if (y + row * 8 > h * 0.65) break;
      for (let col = 0; col < 4; col++) {
        if ((i + col * 3 + row) % 4 !== phase)
          ctx.fillRect(
            x + 4 + (col * (width - 6)) / 4,
            y + 6 + 8 * row,
            width * 0.11,
            3,
          );
      }
    }
  }
}
function nightRail(w, h, t) {
  const drift = motion ? t : 0,
    day = daylight.matches;
  const glow = ctx.createLinearGradient(0, h * 0.13, w, h * 0.38);
  glow.addColorStop(0, "#57d6de02");
  glow.addColorStop(0.42, day ? "#fac3df88" : "#66e3e982");
  glow.addColorStop(0.62, day ? "#ffbd8c66" : "#a586fb77");
  glow.addColorStop(1, "#b1d5ff05");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(-w * 0.12, h * 0.34);
  ctx.bezierCurveTo(w * 0.18, h * 0.02, w * 0.29, h * 0.38, w * 0.51, h * 0.19);
  ctx.bezierCurveTo(w * 0.7, -h * 0.04, w * 0.88, h * 0.2, w * 1.1, h * 0.025);
  ctx.bezierCurveTo(w * 0.78, h * 0.38, w * 0.75, h * 0.04, w * 0.53, h * 0.26);
  ctx.bezierCurveTo(w * 0.28, h * 0.5, w * 0.21, h * 0.13, -w * 0.12, h * 0.41);
  ctx.fill();
  const moonX = w * 0.78,
    moonY = h * 0.23,
    radius = Math.min(w * 0.113, h * 0.142);
  const halo = ctx.createRadialGradient(
    moonX,
    moonY,
    radius * 0.75,
    moonX,
    moonY,
    radius * 1.72,
  );
  halo.addColorStop(0, day ? "#ffdbb8c2" : "#fcba9b9c");
  halo.addColorStop(1, "#ffc7b100");
  ctx.fillStyle = halo;
  ctx.fillRect(
    moonX - radius * 1.72,
    moonY - radius * 1.72,
    radius * 3.44,
    radius * 3.44,
  );
  ellipse(moonX, moonY, radius, radius, day ? "#fff1cf" : "#ffe3b8");
  ctx.save();
  ctx.beginPath();
  ctx.arc(moonX, moonY, radius, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 6; i++)
    line(
      moonX - radius,
      moonY + i * radius * 0.15,
      moonX + radius,
      moonY + i * radius * 0.15,
      day ? "#f1bcab" : "#edaeb3",
      1 + i * 0.35,
    );
  ctx.restore();
  for (let layer = 0; layer < 2; layer++) {
    const span = h * (layer ? 0.31 : 0.44),
      speed = drift * (layer ? 9 : 3),
      bottom = h * (layer ? 0.66 : 0.6);
    const shift = speed % span,
      first = Math.floor(speed / span);
    for (let j = -1; j <= w / span + 1; j++) {
      const i = first + j,
        x = j * span - shift,
        peak =
          bottom -
          h * (0.11 + 0.17 * Math.abs(Math.sin(i * 1.73 + 0.8 + layer)));
      shape(
        [
          [x - span * 0.4, bottom],
          [x + span * 0.36, peak],
          [x + span * 1.2, bottom],
        ],
        layer ? "#484f79" : "#656690",
      );
      shape(
        [
          [x + span * 0.36, peak],
          [x + span * 0.49, peak + (bottom - peak) * 0.26],
          [x + span * 0.39, peak + (bottom - peak) * 0.2],
          [x + span * 0.29, peak + (bottom - peak) * 0.28],
        ],
        layer ? "#a2a5bc" : "#c4b6ce",
      );
    }
  }
  const valley = ctx.createLinearGradient(0, h * 0.54, 0, h * 0.87);
  valley.addColorStop(0, "#555675");
  valley.addColorStop(1, "#21334c");
  ctx.fillStyle = valley;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.69);
  ctx.bezierCurveTo(w * 0.18, h * 0.6, w * 0.35, h * 0.72, w * 0.51, h * 0.65);
  ctx.bezierCurveTo(w * 0.66, h * 0.6, w * 0.77, h * 0.71, w, h * 0.59);
  ctx.lineTo(w, h * 0.9);
  ctx.lineTo(0, h * 0.9);
  ctx.fill();
  if (route === 3 || route === 4) skyline(w, h, drift);
  const spacingPine = Math.max(26, h * 0.082),
    treeOffset = drift * 18;
  for (let k = -1; k < w / spacingPine + 2; k++) {
    const n = k + Math.floor(treeOffset / spacingPine),
      x = k * spacingPine - (treeOffset % spacingPine);
    const snowLine = h * (0.745 + Math.sin(n * 1.76) * 0.012),
      tall = h * (0.062 + 0.049 * Math.abs(Math.sin(n * 8.23)));
    const ink = n % 3 ? "#243e53" : "#32475f";
    shape(
      [
        [x, snowLine - tall],
        [x + tall * 0.2, snowLine - tall * 0.49],
        [x + tall * 0.12, snowLine - tall * 0.5],
        [x + tall * 0.31, snowLine],
        [x - tall * 0.32, snowLine],
        [x - tall * 0.12, snowLine - tall * 0.46],
        [x - tall * 0.21, snowLine - tall * 0.46],
      ],
      ink,
    );
  }
  // The lit windows and overhead wire move at separate depths from the playing lanes.
  const rail = h * 0.63,
    unit = Math.max(63, h * 0.25),
    track = w + unit * 4;
  const trainX = w * 0.87 - ((drift * 16) % track);
  for (let copy = -1; copy <= 1; copy++) {
    const front = trainX + copy * track;
    for (let car = 0; car < 3; car++) {
      const x = front - car * (unit + 3);
      if (x < -unit || x > w) continue;
      const top = rail - h * 0.068,
        hood = car === 0 ? unit * 0.14 : 0;
      shape(
        [
          [x, rail],
          [x, top + 4],
          [x + 4, top],
          [x + unit - hood - 3, top],
          [x + unit, top + h * 0.042],
          [x + unit, rail],
        ],
        "#363851",
      );
      line(
        x + 3,
        rail - h * 0.013,
        x + unit - 3,
        rail - h * 0.013,
        "#ed8c78",
        2.4,
      );
      for (let k = 0; k < 7; k++) {
        const wx = x + unit * (0.06 + k * 0.12);
        ctx.fillStyle = k % 3 === 0 ? "#ffdfa3" : "#b0a8aa";
        ctx.fillRect(wx, top + h * 0.018, unit * 0.07, h * 0.018);
      }
      if (car === 0) ellipse(x + unit - 2, rail - h * 0.017, 3, 1.5, "#fff2b8");
    }
  }
  line(0, rail, w, rail, "#272a42", 4);
  const spacing = h * 0.23,
    slide = (drift * 11) % spacing;
  for (let j = -1; j < w / spacing + 1; j++) {
    const x = j * spacing - slide;
    line(x, rail, x + spacing * 0.5, rail + h * 0.09, "#393b55", 3);
    line(x + spacing * 0.5, rail + h * 0.09, x + spacing, rail, "#393b55", 3);
  }
  const base = h * 0.86;
  ctx.fillStyle = "#203047";
  ctx.fillRect(0, base, w, h - base);
  shape(
    [
      [0, base - 3],
      [w, base - 3],
      [w, base + 4],
      [0, base + 7],
    ],
    "#d5dbe8",
  );
  const tie = Math.max(28, h * 0.09);
  for (let x = -tie - ((drift * 66) % tie); x < w + tie; x += tie) {
    line(x, base + 3, x - tie * 0.82, h, "#435068", 3);
  }
  line(0, h * 0.92, w, h * 0.92, "#e69386", 2);
  line(0, h * 0.94, w, h * 0.94, "#1a213b", 3);
}
