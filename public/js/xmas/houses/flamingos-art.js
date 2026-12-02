// Rose-Lagoon Flamingo & Heron Sanctuary art: flamingos, spoonbills, cranes & herons.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^fl_/, "");
  const isSpoon = k === "spoonbill" || k === "gold";
  const isShoebill = k === "shoebill";
  const wings = wrap("bd-flap", both(p("M44 74q-12 6 -10 18q8 2 14 -8Z", c, EDGE)));
  const legs = ln("M56 90v16m8-16l4 9l-7 4", a, 2);
  const beak = isSpoon
    ? p("M66 44l14 2q3 3 0 5l-14 -2Z", a, EDGE)
    : isShoebill
    ? p("M65 42q14 -2 14 7q-6 4 -14 1Z", a, EDGE)
    : p("M65 44q10 0 11 9l-4 1q-1 -5 -7 -5Z", a, EDGE);
  const body = wrap("bd-bob",
    legs + wings +
    el(60, 78, 16, 14, c, EDGE) +
    el(58, 79, 10, 9, b) +
    p("M56 68q-5 -12 4 -24q5 -2 7 3q-5 10 -2 21Z", c, EDGE) +
    el(60, 44, 10, 9, c, EDGE) +
    beak +
    eye(62, 43, mood, { r: 2.9 }) +
    blush(56, 47, 0));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 56], cap: [60, 32, 0.78] });
}