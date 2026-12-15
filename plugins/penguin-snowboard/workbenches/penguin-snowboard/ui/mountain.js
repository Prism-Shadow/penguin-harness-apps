import {
  crossing,
  COURSE,
  LANDING_ZONES,
  snow,
  jumpWindow,
  incline,
  KITE,
  region,
} from "./ride.js";

const colors = {
  ink: "#142d43",
  cream: "#fff6df",
  red: "#ea533d",
  ice: "#b9e3e2",
};
import { jitter, quiet, polygon, oval, landscape } from "./landscape.js";
import { drawRider } from "./rider.js";

function sparks(ctx, x, y, remaining) {
  const f = 1 - remaining / 0.42;
  ctx.save();
  ctx.globalAlpha = 1 - f;
  for (let k = 0; k < 12; k++) {
    const angle = (Math.PI * 2 * k) / 12;
    const radius = 26 + f * (58 + jitter(k) * 32);
    const px = x + Math.cos(angle) * radius,
      py = y + Math.sin(angle) * radius;
    polygon(ctx, k % 2 ? "#f89a23" : "#fff5b6", [
      [px, py - 7],
      [px + 3, py],
      [px, py + 7],
      [px - 3, py],
    ]);
  }
  ctx.restore();
}
function sail(ctx, anchor, y, size, r) {
  ctx.save();
  ctx.translate(anchor, y);
  const k = size / 84;
  ctx.scale(k, k);
  const open = Math.min(1, r.kite / 0.18, (KITE - r.kite) / 0.2);
  ctx.scale(open, open);
  ctx.rotate(quiet ? 0 : Math.sin(r.time * 4) * 0.04);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#19354a";
  ctx.beginPath();
  ctx.moveTo(-6, -32);
  ctx.lineTo(-67, -105);
  ctx.moveTo(5, -33);
  ctx.lineTo(63, -112);
  ctx.moveTo(5, -33);
  ctx.lineTo(2, -128);
  ctx.stroke();
  // A narrow segmented airfoil. Each cell flattens into the next at the leading edge.
  const arc = (u) => -135 + u * u * 27 - 4 * u;
  for (let n = 0; n < 8; n++) {
    const a = (n - 4) / 4,
      b = a + 0.25;
    polygon(ctx, n % 2 ? "#ffbf56" : "#e74636", [
      [a * 76, arc(a) - 24],
      [b * 76, arc(b) - 24],
      [b * 67, arc(b)],
      [a * 67, arc(a)],
    ]);
    polygon(ctx, n % 2 ? "#ee8b3c" : "#a93129", [
      [a * 67, arc(a) - 7],
      [b * 67, arc(b) - 7],
      [b * 67, arc(b)],
      [a * 67, arc(a)],
    ]);
  }
  ctx.restore();
}
function powder(ctx, w, h, anchor, r) {
  const gap = r.front === null ? Infinity : r.x - r.front;
  if (gap > 50 || r.caught) return;
  const leading = anchor * (1 - Math.min(1, gap / 50)) * 0.93;
  const t = quiet ? 0 : r.time;
  ctx.save();
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer ? "#f0f9fc" : "#a6cfdd";
    ctx.beginPath();
    const diameter = Math.min(106, h * 0.18);
    for (let i = 0; i < 14; i++) {
      const pct = i / 13;
      const cy = h * (0.275 + 0.73 * pct);
      const radius = diameter * (0.23 + jitter(i + 14) * 0.37);
      const cx =
        leading * (0.32 + 0.72 * Math.sin(pct * Math.PI)) -
        layer * 14 +
        Math.sin(7 * t + i) * 6 -
        radius * 0.62;
      ctx.moveTo(0, cy - radius);
      ctx.lineTo(cx, cy - radius);
      ctx.arc(cx, cy, radius, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(0, cy + radius);
    }
    ctx.fill();
  }
  ctx.restore();
}
// Keep the run readable while zooming out for speed. Only the camera is
// smoothed, not the contact point, collision geometry, or simulation clock.
const cameras = new WeakMap();
function follow(r, w, h) {
  const speed = Math.max(13, Math.min(40, r.viewSpeed));
  const lead = 0.69 + 0.007 * speed;
  const anchor = Math.max(60, w * (w < 530 ? 0.266 : 0.275));
  const scale = Math.min(
    31,
    h * 0.053,
    (w - anchor) / Math.max(22, speed * lead + 4),
  );
  const floor = snow(r.x);
  const rise = Math.max(0, floor - r.y);
  const aspect = Math.max(scale, Math.min(33, h * 0.05));
  const ahead = Math.min(16, speed * 0.51);
  // Preview both the shoulder of the hill and the grade beyond it. A single
  // look-ahead sample can jerk the horizon as it crosses a ridge.
  const grade =
    (snow(r.x + ahead * 0.48) * 0.44 +
      snow(r.x + ahead) * 0.36 +
      snow(r.x + ahead * 1.5) * 0.2 -
      floor) *
    scale;
  const y =
    h * 0.705 -
    Math.min(h * 0.11, Math.max(-h * 0.06, grade * 0.44)) +
    Math.min(h * 0.12, rise * aspect * 0.2);
  let cam = cameras.get(r);
  const dt = cam ? r.time - cam.time : 0;
  if (
    !cam ||
    cam.w !== w ||
    cam.h !== h ||
    dt > 0.2 ||
    dt < 0 ||
    Math.abs(cam.x - r.x) > 9
  ) {
    cam = { y, scale, aspect, w, h };
    cameras.set(r, cam);
  } else {
    const blend = 1 - Math.exp(-dt * 6.8);
    cam.y += (y - cam.y) * blend;
    cam.scale += (scale - cam.scale) * blend;
    cam.aspect += (aspect - cam.aspect) * blend;
  }
  cam.time = r.time;
  cam.x = r.x;
  // On a narrow screen the horizon is compressed horizontally. Keep airborne
  // height and target height in the same larger scale, so a jump stays visible.
  return {
    anchor,
    scale: cam.scale,
    aspect: cam.aspect,
    floor,
    contact: cam.y,
    rise,
  };
}

function surface(ctx, zone, wx, wy, left, right, w, h, scale) {
  const edge = new Path2D();
  const stride = Math.max(0.25, 5 / scale);
  for (let x = left; x < right + stride; x += stride)
    edge.lineTo(wx(x), wy(snow(x)));
  const field = new Path2D(edge);
  field.lineTo(w + 80, h + 2);
  field.lineTo(-80, h + 2);
  ctx.fillStyle = ["#b1d8e6", "#89d8e0", "#819ec8", "#e2b5b0"][zone];
  ctx.fill(field);
  ctx.save();
  ctx.clip(field);
  // Broken planes of ice and smooth white ridges move at the terrain's speed.
  for (let i = Math.floor(left / 5) - 1; i <= right / 5; i++) {
    const x = i * 5,
      px = wx(x),
      py = wy(snow(x));
    const dx = scale * (4 + 2 * jitter(i + 9));
    const dy = h * (0.13 + 0.24 * jitter(i + 55));
    polygon(ctx, i % 2 ? "#ffffff27" : "#19436c0e", [
      [px, py + 9],
      [px + dx, py + 34],
      [px + dx * 0.16, py + dy * 0.5],
      [px + dx * 0.62, py + dy * 0.69],
      [px - dx * 0.5, py + dy],
    ]);
  }
  ctx.lineCap = "round";
  for (const [depth, color] of [
    [h * 0.077, "#ffffff49"],
    [h * 0.053, "#eaf7fd"],
    [h * 0.029, "#fffef5"],
  ]) {
    ctx.lineWidth = Math.max(24, depth * 2);
    ctx.strokeStyle = color;
    ctx.stroke(edge);
  }
  ctx.restore();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = "#fffff8";
  ctx.stroke(edge);
  for (let i = Math.floor(left / 1.65); i <= right / 1.65; i++) {
    const x = i * 1.65 + jitter(i + 8) * 1.3;
    const y = wy(snow(x));
    const d = 10 + jitter(i + 26) * Math.min(113, h * 0.16);
    const len = Math.max(6, scale * (0.25 + jitter(i) * 0.9));
    const slope = incline(x);
    ctx.beginPath();
    ctx.moveTo(wx(x), y + d);
    ctx.lineTo(wx(x) + len, y + d + slope * len);
    ctx.strokeStyle = i % 4 === 0 ? "#f8ffffc0" : "#2b71932b";
    ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.5;
    ctx.stroke();
  }
}

function launchPad(ctx, r, wx, wy, scale, left, right, h) {
  if (!r.endless || !r.next || r.kite) return;
  const { early, late } = jumpWindow(r);
  const start = r.next.x - early;
  const end = r.next.x - late;
  if (end < left || start > right || end <= start) return;
  const height = Math.max(15, Math.min(26, h * 0.039));
  const inside =
    r.x >= start &&
    r.x <= end &&
    (r.mode === "riding" || (r.mode === "air" && !r.jumped));
  const strip = new Path2D();
  const steps = Math.max(5, Math.ceil(((end - start) * scale) / 5));
  for (let i = 0; i <= steps; i++) {
    const x = start + ((end - start) * i) / steps;
    strip.lineTo(wx(x), wy(snow(x)));
  }
  for (let i = steps; i >= 0; i--) {
    const x = start + ((end - start) * i) / steps;
    strip.lineTo(wx(x), wy(snow(x)) + height);
  }
  strip.closePath();
  ctx.fillStyle = inside ? "#119157" : "#087766";
  ctx.fill(strip);
  ctx.strokeStyle = "#054840";
  ctx.lineWidth = 2.5;
  ctx.stroke(strip);
  const count = Math.max(
    1,
    Math.floor(((end - start) * scale) / (height * 1.32)),
  );
  ctx.lineWidth = 3.1;
  ctx.lineCap = ctx.lineJoin = "round";
  for (let i = 0; i < count; i++) {
    const x = start + ((end - start) * (i + 0.5)) / count;
    const px = wx(x),
      py = wy(snow(x)) + height * 0.52;
    ctx.strokeStyle = inside ? "#fff5a6" : "#e2ffe6";
    ctx.beginPath();
    ctx.moveTo(px - height * 0.24, py + height * 0.16);
    ctx.lineTo(px, py - height * 0.16);
    ctx.lineTo(px + height * 0.24, py + height * 0.16);
    ctx.stroke();
  }
  // A short lip marks the last board contact that still counts as a clean jump.
  ctx.strokeStyle = "#ffdf77";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(wx(end) - 2, wy(snow(end)) + 1);
  ctx.lineTo(wx(end) - 2, wy(snow(end)) + height - 1);
  ctx.stroke();
}

function rock(ctx, x, y, k, slope) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan(slope));
  ctx.scale(k / 28, k / 28);
  oval(ctx, "#1b345b5c", 2, 2, 33, 4);
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = "#301f36";
  polygon(ctx, "#513b50", [
    [-29, 0],
    [-20, -17],
    [-11, -27],
    [9, -29],
    [19, -21],
    [30, 1],
  ]);
  ctx.stroke();
  polygon(ctx, "#96626a", [
    [-26, -2],
    [-17, -18],
    [-10, -25],
    [5, -26],
    [-1, -12],
  ]);
  polygon(ctx, "#774456", [
    [5, -26],
    [15, -22],
    [21, -10],
    [-1, -12],
  ]);
  polygon(ctx, "#ff713d", [
    [-19, -10],
    [-14, -19],
    [15, -20],
    [22, -10],
  ]);
  for (let i = -1; i <= 1; i++)
    polygon(ctx, "#fff0cf", [
      [i * 10 - 5, -11],
      [i * 10, -19],
      [i * 10 + 4, -19],
      [i * 10 - 1, -11],
    ]);
  polygon(ctx, "#fffcf5", [
    [-19, -22],
    [-11, -29],
    [5, -30],
    [13, -26],
    [15, -22],
    [6, -24],
    [1, -21],
    [-7, -23],
  ]);
  ctx.restore();
}

function star(ctx, x, y, k, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k / 22, k / 22);
  ctx.rotate(quiet ? 0 : Math.sin(time * 4) * 0.1);
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      radius = i % 2 ? 11.5 : 22;
    ctx.lineTo(Math.sin(a) * radius, -Math.cos(a) * radius);
  }
  ctx.closePath();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#fff8cc";
  ctx.stroke();
  ctx.strokeStyle = "#893d16";
  ctx.lineWidth = 4.7;
  ctx.stroke();
  ctx.fillStyle = "#ffcb26";
  ctx.fill();
  polygon(ctx, "#ff901c", [
    [0, 0],
    [13, 17],
    [0, 11],
    [-13, 17],
  ]);
  polygon(ctx, "#fff494", [
    [-18, -6],
    [-6, -7],
    [0, -20],
    [0, 0],
  ]);
  oval(ctx, "#fffef2", -3, -7, 2, 3, 0.42);
  for (const side of [-1, 1]) {
    const x = side * 25,
      y = side * 14;
    const a = quiet ? 4 : 3.2 + Math.cos(time * 5 + side * 1.6) * 1.4;
    polygon(ctx, "#fffadc", [
      [x, y - a * 1.6],
      [x + a * 0.6, y],
      [x, y + a * 1.6],
      [x - a * 0.6, y],
    ]);
  }
  ctx.restore();
}

export function drawMountain(canvas, ride) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(
    window.devicePixelRatio || 1,
    2,
    Math.sqrt(2000000 / (w * h)),
  );
  if (
    canvas.width !== Math.round(w * ratio) ||
    canvas.height !== Math.round(h * ratio)
  ) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  landscape(ctx, w, h, ride);
  const { anchor, scale, aspect, floor, contact, rise } = follow(ride, w, h);
  const wx = (x) => anchor + (x - ride.x) * scale;
  const wy = (y) => contact + (y - floor) * scale;
  const left = ride.x - anchor / scale - 1,
    right = left + w / scale + 2;
  const zone = ride.endless ? region(ride) : 0;
  surface(ctx, zone, wx, wy, left, right, w, h, scale);
  launchPad(ctx, ride, wx, wy, scale, left, right, h);
  // Follow the edges carved on the snow. A gap remains where the board was airborne.
  ctx.beginPath();
  for (const mark of ride.tracks) {
    if (mark.joined) ctx.lineTo(wx(mark.x), wy(mark.y) + 2);
    else ctx.moveTo(wx(mark.x), wy(mark.y) + 2);
  }
  ctx.strokeStyle = "rgba(50,104,131,.52)";
  ctx.lineWidth = 2.7;
  ctx.stroke();
  if (ride.endless) {
    for (let i = Math.max(0, ride.index - 2); ; i++) {
      const { x, rock: obstacle } = crossing(i);
      if (x > right + 2) break;
      if (x < left - 2) continue;
      const px = wx(x),
        y = wy(snow(x));
      if (obstacle) {
        rock(ctx, px, y, Math.max(18, aspect * 1.18), incline(x));
      } else if (i >= ride.index) {
        const cy =
          y - 2.65 * aspect + (quiet ? 0 : Math.sin(ride.time * 4 + i) * 2);
        star(ctx, px, cy, Math.min(27, Math.max(16, aspect * 0.8)), ride.time);
        oval(ctx, "#ec9d333f", px, y + 3, 11, 2);
      }
    }
    if (ride.boost > 0 && !quiet) {
      for (let i = 0; i < 13; i++) {
        const px = w * (1 - ((jitter(i) + ride.time * 1.7) % 1)),
          py = h * (0.16 + 0.64 * jitter(i + 24));
        ctx.fillStyle = "#ffffffa8";
        ctx.fillRect(px, py, 15 + 42 * jitter(i), 1.6);
      }
    }
  } else {
    for (const [i, zone] of LANDING_ZONES.entries()) {
      if (zone.end < left || zone.start > right) continue;
      const claimed = ride.stamps.includes(i);
      for (let marker = zone.start + 4; marker < zone.end; marker += 9) {
        if (marker < left || marker > right) continue;
        const px = wx(marker),
          py = wy(snow(marker));
        polygon(ctx, claimed ? "#389378" : "#f4a95e", [
          [px - 12, py + 5],
          [px - 5, py + 5],
          [px + 2, py + 9],
          [px - 5, py + 9],
        ]);
      }
      ctx.strokeStyle = claimed ? "#227454" : "#e65436";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (
        let x = Math.max(zone.start, left);
        x <= Math.min(zone.end, right);
        x += 0.35
      ) {
        ctx.lineTo(wx(x), wy(snow(x)) + 2);
      }
      ctx.stroke();
    }
    for (const x of [
      0,
      ...LANDING_ZONES.flatMap(({ start, end }) => [start, end]),
      COURSE,
    ]) {
      if (x < left - 2 || x > right) continue;
      const px = wx(x),
        py = wy(snow(x));
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const finish = x === COURSE;
      const tall = finish ? 62 : 49;
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - tall);
      ctx.stroke();
      const flutter = quiet ? 0 : Math.sin(ride.time * 4 + x) * 2.5;
      const index = LANDING_ZONES.findIndex(
        (zone) => zone.start === x || zone.end === x,
      );
      polygon(
        ctx,
        finish
          ? colors.ink
          : ride.stamps.includes(index)
            ? "#227454"
            : colors.red,
        [
          [px, py - tall],
          [px + 33, py - tall + flutter],
          [px + 24, py - tall + 10 + flutter],
          [px + 33, py - tall + 20 + flutter],
          [px, py - tall + 19],
        ],
      );
      ctx.fillStyle = colors.cream;
      ctx.font = "800 12px system-ui";
      ctx.fillText(
        finish ? "◆" : index >= 0 ? String(index + 1) : "▶",
        px + 5,
        py - tall + 14,
      );
    }
  }
  const size = Math.max(55, Math.min(155, h * 0.238, w * 0.265));
  const airRoom = Math.max(38, contact - size - Math.min(80, h * 0.125));
  const y = contact - Math.min(airRoom, rise * aspect);
  const shadow = Math.max(0.24, 1 - rise * 0.16);
  oval(
    ctx,
    "#29536c44",
    anchor,
    contact + 2,
    size * 0.45 * shadow,
    3.4,
    Math.atan(incline(ride.x)),
  );
  if (!quiet) {
    if (ride.mode === "riding" || ride.mode === "tumble") {
      const amount =
        ride.mode === "tumble"
          ? 1
          : 0.26 + 0.42 * Math.max(0, -ride.edge) + 0.68 * ride.impact;
      const tail = ride.x - (size * 0.33) / scale;
      for (let i = 0; i < 25; i++) {
        const t = (ride.time * (1.35 + jitter(i)) + jitter(i + 14)) % 1;
        const x = tail - t * (0.8 + 2.8 * amount + ride.speed * 0.06);
        const y =
          wy(snow(x)) -
          Math.sin(t * Math.PI) * (9 + 33 * amount) * jitter(i + 3);
        const radius = size * 0.045 * (1 - t) + 0.35;
        oval(
          ctx,
          i % 4 ? "#ffffffc9" : "#a2cce0bf",
          wx(x),
          y,
          radius,
          radius * 0.7,
        );
      }
    } else if (ride.mode === "air" && ride.jumped && ride.airborne < 0.35) {
      const t = ride.airborne / 0.35;
      const x = ride.x - ride.speed * ride.airborne;
      ctx.globalAlpha = 1 - t;
      for (let i = 0; i < 15; i++) {
        oval(
          ctx,
          "#faffff",
          wx(x) - t * (jitter(i) * 51 - 9),
          wy(snow(x)) - jitter(i + 16) * t * 37,
          3,
          2,
        );
      }
      ctx.globalAlpha = 1;
    }
  }
  if (ride.front !== null) powder(ctx, w, h, anchor, ride);
  if (ride.kite)
    sail(
      ctx,
      anchor,
      y,
      Math.min(size * 1.03, Math.max(26, (y - 20) * 0.49)),
      ride,
    );
  drawRider(ctx, anchor, y - 1, size, ride);
  if (ride.burst && !quiet) sparks(ctx, anchor, y - size * 0.52, ride.burst);
}
