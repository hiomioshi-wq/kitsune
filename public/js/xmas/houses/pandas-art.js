// Bamboo Cloud Sanctuary art: round sleepy pandas with iconic dark ear & eye patches.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const ears = both(el(44, 46, 7, 6.8, b, EDGE));
  const patches = both(el(50, 59, 6.5, 5.2, b));
  const arms = both(el(41, 74, 6.5, 9.5, b, EDGE));
  const body = wrap("bd-bob",
    ears + arms +
    el(60, 77, 23, 17, c, EDGE) +
    el(60, 70, 20, 7, b) +
    el(60, 81, 14, 10, c) +
    el(60, 61, 19, 16, c, EDGE) +
    patches +
    dot(60, 64, 2.8, INK) +
    eye(50, 59, mood, { r: 2.5, fill: "#fff" }) + eye(70, 59, mood, { r: 2.5, fill: "#fff" }) +
    blush(45, 65, 60) +
    (mood === "sleepy" ? ln("M57 69h6", INK, 1.5) : ln("M56 68q4 3 8 0", INK, 1.5)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 77], cap: [60, 44, 0.85], shadow: true });
}
