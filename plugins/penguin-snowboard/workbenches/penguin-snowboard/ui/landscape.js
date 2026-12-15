import { COURSE, region } from "./ride.js";
export const jitter = (i) => {
  const n = Math.sin(i * 127.1 + 31.7) * 4314.23;
  return n - Math.floor(n);
};

export function polygon(ctx, color, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
export function oval(ctx, color, x, y, rx, ry, turn = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}
// Draw a broken alpine silhouette once per shape, then reuse it across layers.
// Peak positions stay in world space while the camera passes between ridges.
const peaks = new Map();
function relief(variant) {
  if (peaks.has(variant)) return peaks.get(variant);
  const path = (points) => {
    const p = new Path2D();
    for (const [x, y] of points) p.lineTo(x, y);
    p.closePath();
    return p;
  };
  const left = 0.35 + jitter(variant) * 0.22;
  const right = 0.41 + jitter(21 + variant) * 0.25;
  const spine = [
    [-0.7, 1],
    [-0.63, 0.86],
    [-left, 0.68],
    [-left + 0.065, 0.51],
    [-0.28, 0.45],
    [-0.23, 0.28],
    [-0.18, 0.24],
    [-0.14, 0.27],
    [-0.06, 0.08],
    [0, 0],
    [0.11, 0.135],
    [0.15, 0.115],
    [0.22, 0.24],
    [0.3, 0.34],
    [right - 0.065, 0.55],
    [right, 0.52],
    [0.63, 0.75],
    [0.86, 1],
  ];
  const edge = path(spine);
  const shade = path([
    [0, 0],
    [0.065, 0.28],
    [0.02, 0.3],
    [0.14, 0.67],
    [0.055, 0.61],
    [0.22, 1],
    [0.86, 1],
    ...spine.slice(10).reverse(),
  ]);
  const ice = path([
    ...spine.slice(4, 14),
    [0.28, 0.37],
    [0.195, 0.27],
    [0.185, 0.32],
    [0.1, 0.215],
    [0.155, 0.405],
    [0.01, 0.18],
    [-0.04, 0.3],
    [-0.065, 0.22],
    [-0.16, 0.43],
    [-0.135, 0.3],
    [-0.2, 0.32],
    [-0.29, 0.48],
  ]);
  const shelf = path([
    [-0.48, 0.87],
    [-0.23, 0.36],
    [-0.22, 0.49],
    [-0.11, 0.32],
    [-0.33, 0.78],
    [-0.26, 0.57],
  ]);
  const snow = path([
    [0.13, 0.47],
    [0.24, 0.62],
    [0.31, 0.54],
    [0.55, 0.86],
    [0.32, 0.64],
    [0.33, 0.76],
  ]);
  const rock = path([
    [-0.18, 0.77],
    [-0.04, 0.33],
    [-0.045, 0.57],
    [0.08, 0.82],
    [-0.04, 0.69],
    [-0.14, 0.96],
  ]);
  const set = { edge, shade, ice, shelf, snow, rock };
  peaks.set(variant, set);
  return set;
}
function ridge(ctx, w, h, travel, spacing, base, amp, face, shadow, cap, seed) {
  const start = Math.floor(travel / spacing) - 2;
  for (let i = start; i < start + w / spacing + 4; i++) {
    const center = (i + 0.36 + jitter(i + seed) * 0.32) * spacing - travel;
    const height = h * amp * (0.67 + 0.38 * jitter(i - seed));
    const y = h * base - height;
    const shape = relief(Math.abs((i + seed) % 9));
    ctx.save();
    ctx.translate(center, y);
    ctx.scale(spacing * (1.12 + jitter(i + 20) * 0.23), height + h * 0.09);
    ctx.fillStyle = face;
    ctx.fill(shape.edge);
    ctx.fillStyle = shadow;
    ctx.fill(shape.shade);
    ctx.fillStyle = cap;
    ctx.fill(shape.ice);
    ctx.globalAlpha *= 0.39;
    ctx.fill(shape.shelf);
    ctx.fill(shape.snow);
    ctx.fillStyle = shadow;
    ctx.fill(shape.rock);
    ctx.restore();
  }
}

function cloudBank(ctx, w, h, x, color) {
  const span = Math.max(270, h * 0.77);
  const start = Math.floor(x / span) - 1;
  ctx.fillStyle = color;
  for (let i = start; i <= start + w / span + 2; i++) {
    const left = i * span - x,
      y = h * (0.16 + 0.21 * jitter(i + 123));
    const size = span * (0.17 + jitter(i) * 0.16);
    ctx.beginPath();
    ctx.moveTo(left - size, y);
    ctx.quadraticCurveTo(
      left - size * 0.8,
      y - size * 0.1,
      left - size * 0.55,
      y - size * 0.09,
    );
    ctx.bezierCurveTo(
      left - size * 0.43,
      y - size * 0.25,
      left - size * 0.27,
      y - size * 0.23,
      left - size * 0.14,
      y - size * 0.2,
    );
    ctx.bezierCurveTo(
      left + size * 0.04,
      y - size * 0.43,
      left + size * 0.4,
      y - size * 0.35,
      left + size * 0.45,
      y - size * 0.13,
    );
    ctx.quadraticCurveTo(
      left + size * 0.61,
      y - size * 0.16,
      left + size * 0.78,
      y - size * 0.05,
    );
    ctx.lineTo(left + size, y);
    ctx.fill();
    ctx.fillRect(left - size * 0.54, y + 6, size * 1.32, 2);
    ctx.fillRect(left + size * 0.6, y + 11, size * 0.65, 2);
  }
}
function ropeway(ctx, w, h, distance, time) {
  const span = Math.max(235, Math.min(w * 0.56, 520));
  const travel = distance * 4;
  const start = Math.floor(travel / span) - 1;
  const high = h * 0.405;
  const sag = h * 0.085;
  const cableY = (t) => high + 4 * sag * t * (1 - t);
  const size = Math.max(0.6, Math.min(1.55, h / 530));
  for (let i = start; i < start + w / span + 2; i++) {
    const x = i * span - travel;
    ctx.strokeStyle = "#476e83";
    ctx.lineWidth = Math.max(1.2, size * 1.55);
    ctx.beginPath();
    ctx.moveTo(x, high);
    ctx.quadraticCurveTo(x + span / 2, high + 2 * sag, x + span, high);
    ctx.moveTo(x - 13, high);
    ctx.lineTo(x + 13, high);
    ctx.moveTo(x, high);
    ctx.lineTo(x - 12, h * 0.7);
    ctx.moveTo(x, high);
    ctx.lineTo(x + 12, h * 0.7);
    ctx.stroke();
    const t = (0.43 + time * 0.065) % 1;
    const cx = x + span * t,
      cy = cableY(t);
    if (cx < -40 || cx > w + 40) continue;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(size, size);
    ctx.rotate(0.022 * Math.sin(time * 3.7));
    ctx.strokeStyle = "#385e72";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 9);
    ctx.stroke();
    ctx.fillStyle = "#a44039";
    ctx.beginPath();
    ctx.roundRect(-14, 8, 28, 20, 5);
    ctx.fill();
    ctx.fillStyle = "#ef9d6f";
    ctx.fillRect(-13, 21, 26, 2);
    ctx.fillStyle = "#294c61";
    ctx.fillRect(-11, 11, 10, 8);
    ctx.fillRect(1, 11, 10, 8);
    ctx.fillStyle = "#fffde2";
    ctx.fillRect(-11, 7, 22, 2);
    ctx.restore();
  }
}

export const quiet = globalThis.matchMedia?.(
  "(prefers-reduced-motion: reduce)",
).matches;
// Independent layers retain the same tree positions when revisiting the route.
function spruce(ctx, w, h, distance) {
  const span = Math.max(38, h * 0.107);
  const drift = distance * 5;
  const base = (x) =>
    h * (0.656 + 0.032 * Math.sin(((x + drift) / span) * 0.6));
  ctx.beginPath();
  for (let x = -8; x <= w + 8; x += 8) ctx.lineTo(x, base(x));
  ctx.lineTo(w + 8, h);
  ctx.lineTo(-8, h);
  ctx.fillStyle = "#83aab6";
  ctx.fill();
  for (let i = Math.floor(drift / span) - 1; i < (drift + w) / span + 1; i++) {
    if (jitter(i + 84) < 0.35) continue;
    const x = i * span - drift;
    const y = base(x) + h * 0.02;
    const height = h * (0.08 + 0.13 * jitter(i + 142));
    for (let n = 0; n < 3; n++) {
      const top = y - height * (1 - n * 0.22),
        width = height * (0.14 + n * 0.035);
      polygon(ctx, n === 0 ? "#537989" : "#456e7c", [
        [x, top],
        [x - width, top + height * 0.5],
        [x + width, top + height * 0.5],
      ]);
      polygon(ctx, "#d1e6e3", [
        [x, top],
        [x - width * 0.64, top + height * 0.32],
        [x, top + height * 0.24],
        [x + width * 0.66, top + height * 0.33],
      ]);
    }
    ctx.fillStyle = "#456e7c";
    ctx.fillRect(x - 2, y - height * 0.12, 4, height * 0.15);
  }
}

// Dawn on the ropeway, a turquoise ice shelf, polar night, then sunset on the railway.
const skies = [
  [0x84c9e9, 0xc3e7f0, 0xffe194, 0x7595a3],
  [0x48afd8, 0xabe3e7, 0xfffbe0, 0x2c8ca4],
  [0x101936, 0x3b6490, 0xe0f8fe, 0x1b2c5d],
  [0xe68977, 0xffc07c, 0xffe6ba, 0x923952],
];
function mix(a, b, t) {
  const channel = (shift) => {
    const v = (a >> shift) & 255;
    return Math.round(v + (((b >> shift) & 255) - v) * t);
  };
  return "rgb(" + channel(16) + "," + channel(8) + "," + channel(0) + ")";
}

function aurora(ctx, w, h, time) {
  ctx.save();
  for (let layer = 0; layer < 2; layer++) {
    const top = h * (0.08 + layer * 0.12);
    const wave = (x) =>
      top +
      h *
        (0.096 * Math.sin((x / w) * 6 + time * 0.38 + layer) +
          0.038 * Math.cos((x / w) * 13 + time * 0.42));
    const span = h * 0.052;
    for (let band = 0; band < 4; band++) {
      ctx.fillStyle =
        (layer ? "#aad0ff" : "#74f6ca") + ["19", "38", "5c", "24"][band];
      ctx.beginPath();
      for (let x = -16; x <= w + 16; x += 18)
        ctx.lineTo(x, wave(x) + band * span);
      for (let x = w + 16; x >= -16; x -= 18)
        ctx.lineTo(x, wave(x) + (band + 1) * span);
      ctx.fill();
    }
  }
  ctx.restore();
}

function lagoon(ctx, w, h, travel, time) {
  const water = h * 0.48;
  ctx.fillStyle = "#318da7";
  ctx.fillRect(0, water, w, h);
  const span = Math.max(210, h * 0.52);
  for (
    let i = Math.floor(travel / span) - 1;
    i <= (w + travel) / span + 1;
    i++
  ) {
    const x = i * span - travel;
    const y = water + h * (0.03 + 0.09 * jitter(i + 3));
    const height = h * (0.08 + 0.11 * jitter(i + 5));
    const width = span * (0.34 + 0.35 * jitter(i));
    polygon(ctx, "#93e1e7", [
      [x, y],
      [x + width * 0.16, y - height],
      [x + width * 0.74, y - height * 0.94],
      [x + width, y],
    ]);
    polygon(ctx, "#4baecf", [
      [x + width * 0.55, y],
      [x + width * 0.64, y - height * 0.97],
      [x + width * 0.74, y - height * 0.94],
      [x + width, y],
    ]);
    polygon(ctx, "#f0ffff", [
      [x + width * 0.09, y - height * 0.61],
      [x + width * 0.16, y - height],
      [x + width * 0.74, y - height * 0.94],
      [x + width * 0.87, y - height * 0.48],
      [x + width * 0.52, y - height * 0.72],
      [x + width * 0.45, y - height * 0.57],
      [x + width * 0.31, y - height * 0.75],
    ]);
    ctx.fillStyle = "#dcf9f3";
    ctx.fillRect(x - 6, y, width + 12, 3);
    if (i % 2 === 0) {
      // White and red bands identify the harbour beacon above the ice.
      ctx.save();
      ctx.translate(x + width * 0.36, y - height * 0.95);
      ctx.scale(h / 600, h / 600);
      polygon(ctx, "#fff1d3", [
        [-14, 1],
        [-8, -74],
        [8, -74],
        [14, 1],
      ]);
      ctx.fillStyle = "#cc5948";
      ctx.fillRect(-12, -32, 24, 13);
      ctx.fillRect(-10, -59, 20, 10);
      ctx.fillStyle = "#244c6b";
      ctx.fillRect(-12, -88, 24, 18);
      ctx.fillRect(-18, -73, 36, 4);
      ctx.fillStyle = "#ffea90";
      ctx.fillRect(-7, -85, 14, 11);
      polygon(ctx, "#cc5948", [
        [-15, -88],
        [0, -99],
        [15, -88],
      ]);
      ctx.restore();
    }
  }
  for (let i = 0; i < 56; i++) {
    const px =
      ((((w * jitter(i + 51) - travel * 1.18) % (w + 80)) + w + 80) %
        (w + 80)) -
      50;
    const py = water + h * (0.045 + jitter(i + 115) * 0.29);
    ctx.fillStyle = i % 3 ? "#9bdade" : "#eef8ef";
    ctx.fillRect(px, py, 15 + jitter(i) * 48, i % 3 ? 1.5 : 4);
  }
  // A half-submerged tail rocks in front of the shelf.
  ctx.save();
  ctx.translate(w * 0.65 + Math.cos(time * 0.42) * w * 0.11, h * 0.599);
  ctx.scale(h / 620, h / 620);
  ctx.rotate(Math.sin(time * 0.97) * 0.16);
  ctx.fillStyle = "#1c536f";
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.bezierCurveTo(-12, -24, -37, -9, -53, -45);
  ctx.quadraticCurveTo(-20, -46, 0, -27);
  ctx.quadraticCurveTo(32, -52, 53, -43);
  ctx.bezierCurveTo(30, -7, 12, -26, 9, 0);
  ctx.fill();
  oval(ctx, "#c7f1eb", 0, 2, 33, 3);
  ctx.restore();
}

function observatory(ctx, w, h, travel) {
  const y = h * 0.585,
    span = Math.max(230, h * 0.57);
  ctx.fillStyle = "#41618a";
  ctx.fillRect(0, y, w, h);
  for (
    let i = Math.floor(travel / span) - 1;
    i <= (w + travel) / span + 1;
    i++
  ) {
    const x = i * span - travel;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(h / 530, h / 530);
    ctx.fillStyle = "#233c62";
    ctx.fillRect(-65, -41, 133, 42);
    ctx.fillStyle = "#7eabc1";
    ctx.fillRect(-71, -43, 145, 4);
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = j % 4 === 0 ? "#5380a1" : "#ffce82";
      ctx.fillRect(-54 + j * 15, -32, 9, 10);
    }
    if (i % 2) {
      ctx.fillStyle = "#afcad0";
      ctx.beginPath();
      ctx.arc(0, -43, 39, Math.PI, Math.PI * 2);
      ctx.fill();
      polygon(ctx, "#365578", [
        [-8, -43],
        [3, -82],
        [14, -78],
        [6, -43],
      ]);
      ctx.strokeStyle = "#29476e";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(4, -63);
      ctx.lineTo(40, -94);
      ctx.stroke();
    } else {
      polygon(ctx, "#223956", [
        [-16, -43],
        [0, -86],
        [16, -43],
      ]);
      ctx.translate(0, -104);
      ctx.rotate(-0.59);
      ctx.fillStyle = "#99bacc";
      ctx.beginPath();
      ctx.arc(0, 0, 49, 0, Math.PI);
      ctx.fill();
      oval(ctx, "#c5dae0", 0, 0, 49, 8);
      ctx.strokeStyle = "#3f5473";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(0, -34);
      ctx.lineTo(42, 0);
      ctx.stroke();
      oval(ctx, "#eb815d", 0, -34, 5, 5);
    }
    ctx.restore();
  }
}

function viaduct(ctx, w, h, travel, time) {
  const y = h * 0.502,
    span = Math.max(120, h * 0.31);
  ctx.fillStyle = "#803d45";
  ctx.fillRect(0, y, w, 9);
  ctx.strokeStyle = "#78364b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = Math.floor(travel / span) - 1; i <= (w + travel) / span; i++) {
    const x = i * span - travel;
    ctx.moveTo(x, h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + span * 0.5, y + h * 0.13);
    ctx.lineTo(x + span, y);
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + span * 0.5, y + h * 0.23);
    ctx.lineTo(x + span, y + 7);
  }
  ctx.stroke();
  const wagon = h * 0.18,
    run = w + 7 * wagon;
  const front = quiet ? w * 0.8 : (time * 72 + run * 0.72) % run;
  for (let i = 0; i < 6; i++) {
    const x = front - i * wagon;
    if (x < 0 || x > w + wagon) continue;
    ctx.fillStyle = "#87394e";
    ctx.fillRect(x - wagon, y - wagon * 0.34, wagon - 3, wagon * 0.34);
    ctx.fillStyle = "#faab74";
    ctx.fillRect(x - wagon, y - wagon * 0.34, wagon - 3, 4);
    ctx.fillStyle = "#ffe4a2";
    for (let n = 1; n <= 5; n++)
      ctx.fillRect(
        x - wagon * n * 0.17,
        y - wagon * 0.25,
        wagon * 0.093,
        wagon * 0.102,
      );
    if (!i) {
      polygon(ctx, "#c45146", [
        [x - 12, y],
        [x - 12, y - wagon * 0.34],
        [x, y - wagon * 0.34],
        [x + wagon * 0.22, y - 3],
      ]);
      oval(ctx, "#fff1be", x + wagon * 0.13, y - wagon * 0.11, 4, 3);
    }
  }
}

function setting(ctx, w, h, id, distance, time) {
  if (id === 0) {
    ropeway(ctx, w, h, distance, time);
    spruce(ctx, w, h, distance);
  } else if (id === 1) lagoon(ctx, w, h, distance * 2.5, time);
  else if (id === 2) observatory(ctx, w, h, distance * 3.2);
  else viaduct(ctx, w, h, distance * 3, time);
}

export function landscape(ctx, w, h, r) {
  const x = quiet ? 0 : r.x,
    time = quiet ? 0 : r.time;
  const id = r.endless ? region(r) : 0;
  const next = (id + 1) % skies.length;
  const fade = r.endless ? Math.max(0, 1 - (COURSE - (r.x % COURSE)) / 66) : 0;
  const tint = (i) => mix(skies[id][i], skies[next][i], fade);
  ctx.fillStyle = tint(0);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = tint(1);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.33);
  ctx.bezierCurveTo(w * 0.4, h * 0.43, w * 0.7, h * 0.25, w, h * 0.29);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  const night = id === 2 ? 1 - fade : next === 2 ? fade : 0;
  if (night > 0) {
    ctx.globalAlpha = night;
    ctx.fillStyle = "#e1f3ff";
    for (let i = 0; i < 70; i++)
      ctx.fillRect(
        (((jitter(i) * w - x * 0.2) % w) + w) % w,
        jitter(i + 135) * h * 0.39,
        1.8,
        1.8,
      );
    aurora(ctx, w, h, time);
    ctx.globalAlpha = 1;
  }
  const sx = w * 0.71,
    sy = h * 0.224,
    disk = Math.min(w, h) * 0.087;
  oval(ctx, "#fff3d028", sx, sy, disk * 1.3, disk * 1.3);
  oval(ctx, tint(2), sx, sy, disk, disk);
  cloudBank(
    ctx,
    w,
    h,
    x * 0.42 + time * 2.5,
    night > 0.5 ? "#a8c3f128" : "#fff6e2b8",
  );
  const palette = [
    [
      0xd9ebef, 0xafd5e0, 0xfff9ef, 0x9fc5d5, 0x6395b4, 0xe7fafc, 0x6299ad,
      0x48748b,
    ],
    [
      0xbceaf1, 0x72c8de, 0xfaffff, 0x89cfde, 0x418faf, 0xeefffd, 0x568da6,
      0x296989,
    ],
    [
      0x566b9f, 0x334575, 0xc2e0f1, 0x374e83, 0x223258, 0x95bade, 0x224568,
      0x182e50,
    ],
    [
      0xfabda6, 0xc9777d, 0xffead7, 0xc7797c, 0x8d506d, 0xffcfb7, 0x784864,
      0x593f60,
    ],
  ];
  const tone = (i) => mix(palette[id][i], palette[next][i], fade);
  ctx.fillStyle = tone(7);
  ctx.fillRect(0, h * 0.64, w, h * 0.36);
  const span = Math.min(Math.max(200, h * 0.5), w * 0.73);
  ridge(
    ctx,
    w,
    h,
    x * 0.58,
    span * 1.23,
    0.49,
    0.25,
    tone(0),
    tone(1),
    tone(2),
    8,
  );
  ridge(ctx, w, h, x * 1.26, span, 0.59, 0.29, tone(3), tone(4), tone(5), 42);
  ridge(
    ctx,
    w,
    h,
    x * 2.25,
    span * 0.92,
    0.7,
    0.22,
    tone(6),
    tone(7),
    tone(3),
    13,
  );
  if (!r.endless) {
    ropeway(ctx, w, h, x, time);
    spruce(ctx, w, h, x);
    return;
  }
  ctx.globalAlpha = 1 - fade;
  setting(ctx, w, h, id, x, time);
  if (fade > 0) {
    ctx.globalAlpha = fade;
    setting(ctx, w, h, next, x, time);
  }
  ctx.globalAlpha = 1;
  if (!quiet && night > 0.05) {
    ctx.fillStyle = "#f1fbffae";
    for (let i = 0; i < 85 * night; i++) {
      const px =
        (((jitter(i) * w - time * (41 + jitter(i + 417) * 87)) % w) + w) % w;
      const py = (jitter(i + 81) * h + time * (25 + jitter(i + 277) * 53)) % h;
      ctx.fillRect(px, py, 2.5, 2.5);
    }
  }
}
