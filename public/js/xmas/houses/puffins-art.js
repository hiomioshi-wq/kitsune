// Puffin & Auk Sea-Cliff Aviary art: atlantic puffins, tufted puffins & arctic terns.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^pf_/, "");
  const isPuffin = ["atlantic", "tufted", "horned", "sakura", "gold", "star"].includes(k);
  const tufts = k === "tufted" || k === "gold" ? both(p("M48 44q-10 -6 -14 2q6 4 14 2Z", a, EDGE)) : "";
  const wings = wrap("bd-flap", both(p("M42 74q-12 6 -10 18q8 2 14 -8Z", c, EDGE)));
  const beak = isPuffin
    ? p("M65 50l13 2q2 5 -2 7l-11 -2Z", a, EDGE)
    : p("M65 52l11 2l-11 3Z", a, EDGE);
  const body = wrap("bd-bob",
    wings +
    el(60, 80, 16, 17, c, EDGE) +
    el(58, 82, 11, 13, b) +
    tufts +
    el(60, 54, 14, 13, c, EDGE) +
    (isPuffin ? el(58, 56, 10, 9, b) : "") +
    beak +
    eye(60, 52, mood, { r: 3.1 }) +
    blush(54, 58, 0) +
    ln("M54 96v7m12-7v7", a, 2));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 39, 0.82] });
}