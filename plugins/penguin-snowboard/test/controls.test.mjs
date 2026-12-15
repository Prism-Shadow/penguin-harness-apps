import { expect, it } from "vitest";
import { riderInput } from "../workbenches/penguin-snowboard/ui/controls.js";
import { guidance } from "../workbenches/penguin-snowboard/ui/coach.js";
import {
  newRide,
  jumpWindow,
} from "../workbenches/penguin-snowboard/ui/ride.js";

it("retains a sub-frame tap once, even alongside a second finger", () => {
  const input = riderInput();
  input.update("jump", "Space", true);
  input.update("jump", 1, true);
  input.update("jump", 1, false);
  expect(input.sample(false)).toMatchObject({ press: true, held: true });
  input.update("jump", "Space", false);
  expect(input.sample(false)).toMatchObject({ press: false, held: false });
  input.update("jump", 2, true);
  input.update("jump", 2, false);
  expect(input.sample(false)).toMatchObject({ press: true, held: false });
  expect(input.sample(true).press).toBe(false);
});
it("never turns the accelerator into an accidental flip or carries it through a pause", () => {
  const input = riderInput();
  input.update("right", "KeyD", true, false);
  expect(input.sample(false).turn).toBe(1);
  expect(input.sample(true).turn).toBe(0);
  input.update("right", 3, true, true);
  expect(input.sample(true).turn).toBe(1);
  input.sail();
  input.reset();
  expect(input.sample(true)).toMatchObject({
    turn: 0,
    press: false,
    held: false,
    kite: false,
  });
});
it("uses the same jump interval for the guide and the snow, with optional slow motion", () => {
  const r = newRide(true);
  const { early, late } = jumpWindow(r);
  r.x = r.next.x - (early + late) / 2;
  expect(guidance(r, true)).toEqual({ cue: "catch", rate: 0.44 });
  expect(guidance(r, false)).toEqual({ cue: "catch", rate: 1 });
  r.index = 3;
  expect(guidance(r, true).rate).toBe(1);
  r.mode = "air";
  r.jumped = true;
  expect(guidance(r, true).cue).toBe("");
});
