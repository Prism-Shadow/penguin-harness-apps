import { jumpWindow } from "./ride.js";

// The same distance interval drives the snow markings, the jump button
// and the coach. Only the first three approaches get extra reaction time.
// The fixed-step simulation still runs with its normal gravity and velocity.
export function guidance(r, assist) {
  if (!r.endless || (r.mode !== "riding" && !(r.mode === "air" && !r.jumped)))
    return { cue: "", rate: 1 };
  const left = r.next.x - r.x;
  const { early, late } = jumpWindow(r);
  const seconds = (left - early) / Math.max(8, r.speed);
  const now = left <= early && left >= late;
  const learning = assist && r.index < 3;
  let rate = 1;
  if (learning && seconds < 0.35 && left >= late) {
    rate = 0.44 + (0.56 * Math.max(0, seconds)) / 0.35;
  }
  const cue = now
    ? r.next.rock
      ? "clear"
      : "catch"
    : learning && seconds > 0 && seconds < 1
      ? "ready"
      : "";
  return { cue, rate };
}
