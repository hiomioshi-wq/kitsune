// Kelp Crown Seadragon Cove art: curved leafy seadragons with delicate botanical fins.
import { INK, el, dot, p, ln, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const fronds =
    p("M52 54q-14 -12 -18 -4q4 8 16 10Z", a, EDGE) +
    p("M44 70q-16 -4 -18 6q6 8 18 2Z", a, EDGE) +
    p("M68 58q14 -10 18 -2q-4 8 -16 8Z", a, EDGE) +
    p("M72 74q14 -4 16 6q-6 8 -16 2Z", a, EDGE);
  const body = wrap("bd-bob",
    fronds +
    `<path d="M56 76q-10 16 6 20q10 2 8 -8q-2 -6 -8 -4" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>` +
    `<path d="M56 76q-10 16 6 20q10 2 8 -8q-2 -6 -8 -4" fill="none" stroke="${c}" stroke-width="3.8" stroke-linecap="round"/>` +
    el(58, 66, 13, 14, c, EDGE) +
    el(56, 68, 8, 9, b) +
    el(60, 48, 9.5, 8.5, c, EDGE) +
    p("M68 47l14 2l-14 4Z", b, EDGE) +
    dot(60, 39, 3.2, a, EDGE) +
    eye(62, 47, mood, { r: 2.3 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.78], shadow: false });
}
