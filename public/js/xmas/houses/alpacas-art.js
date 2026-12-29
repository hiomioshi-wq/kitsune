// Cloud-Wool Alpaca Farm art: cloud-fluffy alpacas & llamas with tall curved ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const ears = both(p("M49 46L44 30q8 2 10 15Z", c, EDGE));
  const bangs = dot(52, 47, 5, c) + dot(60, 45, 5.5, c) + dot(68, 47, 5, c);
  const body = wrap("bd-bob",
    ears +
    el(60, 80, 21, 14, c, EDGE) +
    p("M49 62h22v22h-22Z", c, EDGE) +
    el(60, 56, 16, 13, c, EDGE) +
    bangs +
    el(60, 62, 10, 7, b) +
    dot(60, 60, 2.2, INK) +
    ln("M56 64q4 2.5 8 0", INK, 1.4) +
    (id === "alp_matcha" || id === "alp_llama" ? `<path d="M47 71q13 5 26 0" fill="none" stroke="${a}" stroke-width="4.5" stroke-linecap="round"/>` : "") +
    eye(52, 55, mood, { r: 2.5 }) + eye(68, 55, mood, { r: 2.5 }) +
    blush(46, 61, 60));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.85], shadow: true });
}
