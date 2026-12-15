/** Coordinates are metres, with positive Y pointing down the face of the mountain. */
export const COURSE = 560;
export const REGIONS = 4;
export const CHASE = 180;
export const KITE = 3.6;
export const POWER = 2;
export const region = (ride) => (ride.departure + ride.ridge) % REGIONS;
// A clean player-initiated jump can earn one stamp in each marked landing zone.
export const LANDING_ZONES = [
  { start: 70, end: 150 },
  { start: 225, end: 315 },
  { start: 390, end: 485 },
];
export const STAMPS_TO_CLEAR = 2;
export const STEP = 1 / 120;
const TAU = 2 * Math.PI;
export const GRAVITY = 22;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function snow(x) {
  return (
    0.155 * x +
    2.4 * Math.sin(x / 19) +
    1.7 * Math.sin(x / 8.8) +
    0.4 * Math.sin(x / 4.7)
  );
}
export function incline(x) {
  return (
    0.155 +
    (2.4 / 19) * Math.cos(x / 19) +
    (1.7 / 8.8) * Math.cos(x / 8.8) +
    (0.4 / 4.7) * Math.cos(x / 4.7)
  );
}
function bend(x) {
  return (
    (-2.4 / 19 ** 2) * Math.sin(x / 19) -
    (1.7 / 8.8 ** 2) * Math.sin(x / 8.8) -
    (0.4 / 4.7 ** 2) * Math.sin(x / 4.7)
  );
}

// Distances from the target, in metres. Horizontal velocity is fixed during a jump.
// A tap at either edge clears a rock and a held jump still intersects a star.
export function jumpWindow(r) {
  return { early: r.speed * 0.65, late: r.speed * 0.18 };
}

export function newRide(endless = false, departure = 0) {
  return {
    endless,
    departure,
    ridge: 0,
    energy: endless ? 1 : 0,
    launches: 0,
    kite: 0,
    startHeight: 0,
    front: null,
    caught: false,
    wins: 0,
    medals: 0,
    news: null,
    index: 0,
    next: crossing(0),
    boost: 0,
    stars: 0,
    streak: 0,
    viewSpeed: 13,
    buffer: 0,
    burst: 0,
    bestStreak: 0,
    x: 0,
    y: snow(0),
    speed: 13,
    vy: 0,
    angle: Math.atan(incline(0)),
    spin: 0,
    mode: "riding",
    score: 0,
    wipeouts: 0,
    stamps: [],
    jumped: false,
    time: 0,
    flight: null,
    rotation: 0,
    turning: 0,
    edge: 0,
    impact: 0,
    tracks: [],
    trackMark: -1,
    tumble: 0,
    airborne: 0,
    launchAngle: 0,
    peak: 0,
    cue: null,
  };
}
const TAKEOFF = 9.5;
const HOLD_TIME = 0.2;
const BUFFER_TIME = 0.2;
function lift(r, jumped, held = false) {
  const slope = incline(r.x);
  const ground = snow(r.x);
  r.mode = "air";
  r.jumped = jumped;
  r.flight = jumped
    ? {
        x: r.x,
        ground,
        slope,
        carry: Math.max(0, ground - r.y),
        rising: TAKEOFF,
        height: 0,
        held,
      }
    : null;
  r.vy = r.speed * slope - (jumped ? TAKEOFF : 0);
  r.airborne = r.buffer = r.rotation = r.turning = r.peak = r.spin = 0;
  r.launchAngle = r.angle;
  if (jumped) r.cue = "jump";
}

function fly(r, steering, held, dt) {
  const turning = r.jumped && Math.abs(steering) > 0.15;
  r.turning = turning ? r.turning + dt : 0;
  const target = turning ? steering * 8.4 : 0;
  r.spin += (target - r.spin) * (1 - Math.exp(-dt * (turning ? 10 : 28)));
  r.rotation += r.spin * dt;
  r.angle += r.spin * dt;
  r.x += r.speed * dt;
  const floor = snow(r.x);
  const slopeAngle = Math.atan(incline(r.x));
  if (!turning)
    r.angle += wrap(slopeAngle - r.angle) * (1 - Math.exp(-dt * 18));

  const f = r.flight;
  if (f) {
    // Always launch immediately. Releasing cuts lift for the rest of this jump.
    f.held = f.held && held && r.airborne + dt / 2 < HOLD_TIME;
    const gravity = f.held ? 8 : GRAVITY;
    f.height += f.rising * dt - 0.5 * gravity * dt ** 2;
    f.rising -= gravity * dt;
    // Follow the takeoff tangent on gentle slopes. Limit its departure from
    // the arc above the snow so a crest cannot swallow a well-timed tap.
    const tangent = f.ground + f.slope * (r.x - f.x);
    const margin = Math.max(0, f.height * 0.15);
    const trim = margin ? margin * Math.tanh((floor - tangent) / margin) : 0;
    const t = Math.min(1, (r.airborne + dt) / 0.5);
    const carry = f.carry * (1 - t * t * (3 - 2 * t));
    const y = floor - f.height - trim - carry;
    r.vy = (y - r.y) / dt;
    r.y = y;
  } else {
    // Short, passive hops over convex rollers. A press still takes off here.
    const gravity = 1.65 * GRAVITY;
    r.y += r.vy * dt + 0.5 * gravity * dt ** 2;
    r.vy += gravity * dt;
  }
  r.airborne += dt;
  r.peak = Math.max(r.peak, floor - r.y);
  if (r.y < floor) return;

  r.y = floor;
  r.flight = null;
  r.impact = clamp(r.peak / 3, 0.2, 1);
  // Only a sustained, unfinished trick can spoil a landing. Releasing
  // either direction on the last frame is enough to let the board align.
  if (r.turning > 0.25 && Math.abs(wrap(r.angle - slopeAngle)) > 2) {
    tumble(r);
    return;
  }
  const flips = Math.floor((Math.abs(r.rotation) + 0.45) / TAU);
  const points =
    r.peak > 0.5 ? Math.round(20 * r.airborne + 8 * r.peak + 120 * flips) : 0;
  const zone = LANDING_ZONES.findIndex(
    ({ start, end }) => r.x >= start && r.x <= end,
  );
  const stamp =
    !r.endless &&
    r.jumped &&
    points > 0 &&
    zone >= 0 &&
    !r.stamps.includes(zone);
  if (stamp) r.stamps.push(zone);
  r.score += points;
  r.cue = points ? { type: "land", points, flips, stamp } : null;
  if (r.jumped) r.speed = Math.min(r.speed + 0.55, r.endless ? 39 : 33);
  r.mode = "riding";
  r.angle = slopeAngle;
  r.spin = 0;
}

function tumble(r) {
  r.mode = "tumble";
  r.flight = null;
  r.buffer = r.tumble = r.boost = r.streak = 0;
  r.speed = Math.max(8, r.speed * 0.7);
  r.wipeouts++;
  r.cue = "fall";
}
export function step(r, input, dt = STEP) {
  if (r.mode === "finished") return;
  r.cue = null;
  r.news = null;
  r.time += dt;
  r.viewSpeed += (r.speed - r.viewSpeed) * (1 - Math.exp(-3 * dt));
  r.burst = Math.max(0, r.burst - dt);
  r.buffer = Math.max(0, r.buffer - dt);
  if (input.press && ((r.mode === "air" && r.jumped) || r.mode === "glide")) {
    r.buffer = BUFFER_TIME;
  }
  r.impact = Math.max(0, r.impact - dt * 2.4);
  const steering = Math.max(-1, Math.min(1, input.turn || 0));
  r.edge += (steering - r.edge) * (1 - Math.exp(-10 * dt));
  if (
    r.endless &&
    input.kite &&
    r.energy === POWER &&
    r.mode !== "tumble" &&
    !r.kite
  ) {
    r.energy = r.buffer = r.spin = 0;
    r.flight = null;
    r.startHeight = snow(r.x) - r.y;
    r.kite = KITE;
    r.launches++;
    r.mode = "glide";
    r.cue = "launch";
  }
  if (
    (r.mode === "riding" && (input.press || r.buffer)) ||
    (r.mode === "air" && !r.jumped && input.press)
  ) {
    lift(r, true, input.held);
  }
  if (r.mode === "glide") {
    glide(r, dt);
  } else if (r.mode === "tumble") {
    r.buffer = 0;
    r.tumble += dt;
    r.speed *= Math.exp(-0.8 * dt);
    r.x += r.speed * dt;
    r.y = snow(r.x);
    r.angle += 5 * dt;
    if (r.tumble >= 0.65) {
      r.mode = "riding";
      r.angle = Math.atan(incline(r.x));
      r.speed = Math.max(8, r.speed);
      r.cue = "recover";
    }
  } else if (r.mode === "riding") {
    const slope = incline(r.x);
    r.angle = Math.atan(slope);
    r.speed = clamp(
      r.speed +
        ((r.boost > 0 ? 12 : 0.8) +
          (r.edge < 0 ? 10 : 4.5) * r.edge +
          (GRAVITY * slope) / (1 + slope * slope) -
          0.013 * r.speed ** 1.4) *
          dt,
      8,
      // Four ridges to full speed. Ease out of a boost instead of snapping the camera.
      r.endless
        ? Math.max(
            r.speed - 6 * dt,
            (r.boost > 0 ? 27 : 21) + Math.min(12, (12 * r.x) / (4 * COURSE)),
          )
        : 33,
    );
    if (!r.impact && bend(r.x) * r.speed ** 2 > GRAVITY * 1.75) {
      lift(r, false);
    } else {
      r.x += r.speed * dt;
      r.y = snow(r.x);
      if (r.x - r.trackMark >= 0.7) {
        const last = r.tracks.at(-1);
        r.tracks.push({ x: r.x, y: r.y, joined: !!last && r.x - last.x < 1.5 });
        if (r.tracks.length > 55) r.tracks.shift();
        r.trackMark = r.x;
      }
    }
  } else {
    fly(r, steering, input.held, dt);
  }
  if (r.endless) {
    expedition(r, dt);
    chase(r, dt);
  } else if (r.x >= COURSE) {
    r.x = COURSE;
    r.mode = "finished";
    r.cue = "finish";
  }
}

// One indexed encounter per stretch. No generated scenery or score objects accumulate behind the rider.
export function crossing(index) {
  // The first two stars teach timing without a penalty. Ease the distance
  // from 76 to 62 m, leaving time to land a high jump even at 39 m/s.
  const n = Math.min(32, index);
  const x = 48 + index * 62 + (14 * n * (65 - n)) / 64;
  const rock =
    index < 12 ? index % 3 === 2 : index % 2 === 0 || index % 11 === 9;
  return { x, rock };
}

function expedition(r, dt) {
  r.boost = Math.max(0, r.boost - dt);
  if (r.cue?.type === "land" && r.jumped && r.cue.flips) {
    r.energy = POWER;
    r.boost = 2;
    r.burst = 0.42;
  }
  if (r.x < r.next.x) return;
  const { rock } = r.next;
  r.next = crossing(++r.index);
  const height = snow(r.x) - r.y;
  if (r.mode === "tumble") return;
  if (rock && height < 0.95) {
    tumble(r);
  } else if (rock || (height > 0.8 && height < 4.6)) {
    if (!rock) r.stars++;
    if (!r.kite) r.energy = Math.min(POWER, r.energy + 1);
    r.streak++;
    r.bestStreak = Math.max(r.streak, r.bestStreak);
    r.burst = 0.42;
    const bonus = (rock ? 40 : 80) * Math.min(5, r.streak);
    r.score += bonus;
    r.boost = 1.9;
    r.cue = { type: "boost", bonus, rock };
  } else r.streak = 0;
}

// The sail follows the contour of the snow. Ease into the lift from the
// rider's actual height, even if the launch interrupts a jump or a spin.
function glide(r, dt) {
  // Avoid folding the sail over a rock or after the start of a jump strip.
  // At cruise speed the shortest gap leaves >1.5 s between targets, so this
  // can only extend a glide by one crossing. Keep the fuel display monotonic.
  const descent = 0.5;
  const room = r.next.x - r.x - jumpWindow(r).early;
  const wait = r.kite >= descent && room < r.speed * (descent + dt);
  r.kite = Math.max(wait ? descent : 0, r.kite - dt);
  r.speed = Math.min(39, r.speed + 15 * dt);
  r.x += r.speed * dt;
  const rise = Math.min(1, (KITE - r.kite) / 0.35);
  const descend = Math.min(1, r.kite / descent);
  const height =
    ((1 - rise) ** 2 * r.startHeight + (2 - rise) * rise * 2.85) *
    descend *
    descend *
    (3 - 2 * descend);
  const slope = Math.atan(incline(r.x));
  r.angle += wrap(slope * (1 - 0.7 * descend) - r.angle) * Math.min(1, dt * 13);
  r.y = snow(r.x) - height;
  if (!r.kite) {
    r.angle = slope;
    r.mode = "riding";
    r.boost = 0.7;
    r.impact = 0.45;
  }
}

// The snow front travels in world coordinates. Falling behind ends this chase,
// never the expedition. Each regional medal unlocks that starting landscape.
function chase(r, dt) {
  const gate = (r.ridge + 1) * COURSE;
  if (r.x < gate - CHASE) return;
  if (r.front === null) {
    r.front = r.x - 22;
    r.news = "incoming";
  }
  if (!r.caught) {
    r.front += (19 + Math.min(11, 1.5 * r.ridge)) * dt;
    if (r.front >= r.x) {
      r.caught = true;
      r.streak = r.boost = 0;
      r.news = "buried";
    }
  }
  if (r.x < gate) return;
  if (!r.caught) {
    r.medals |= 1 << region(r);
    r.wins++;
    r.score += 300;
    r.news = "escaped";
  }
  r.front = null;
  r.caught = false;
  r.ridge++;
}
