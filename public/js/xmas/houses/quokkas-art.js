// Sunny Smile Quokka Meadow art: endlessly grinning quokkas & cozy island marsupials.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const ears = id === "qka_bilby"
    ? both(p("M47 48L36 22q14 4 20 22Z", c, EDGE))
    : both(el(44, 48, 6, 5.5, c, EDGE) + dot(44, 49, 2.8, "#f0b4c0"));
  const body = wrap("bd-bob",
    ears +
    el(60, 78, 21, 15, c, EDGE) +
    el(60, 81, 14, 9.5, b) +
    el(60, 61, 18, 15, c, EDGE) +
    el(60, 66, 12, 8.5, b) +
    dot(60, 63, 2.8, INK) +
    eye(51, 58, mood, { r: 2.8 }) + eye(69, 58, mood, { r: 2.8 }) +
    blush(44, 65, 60) +
    ln("M52 67q8 6 16 0", INK, 1.8));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 44, 0.85], shadow: true });
}
