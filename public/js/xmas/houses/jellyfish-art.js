// Biolume Jellyfish & Moon-Bell Reef art: pulsing bells, ribbons & glowing domes.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^jf_/, "");
  const tentacles = wrap("bd-wag",
    ln("M44 76q-4 14 2 24m10 -24q-2 16 2 26m12 -26q2 16 -2 26m10 -26q4 14 -2 24", a, 2.4) +
    ln("M52 76q4 14 -2 22m16 -22q-4 14 2 22", b, 2));
  const spots = k === "spotted" || k === "star"
    ? dots([[48, 56], [72, 56], [60, 48]], 2.6, a)
    : k === "moon" || k === "immortal"
    ? dots([[54, 54], [66, 54]], 3.2, a)
    : "";
  const body = wrap("bd-bob",
    tentacles +
    p("M34 72q0 -28 26 -28q26 0 26 28q-13 6 -26 0q-13 6 -26 0Z", c, EDGE) +
    p("M40 68q0 -18 20 -18q20 0 20 18q-10 4 -20 0q-10 4 -20 0Z", b) +
    spots +
    eye(52, 62, mood, { r: 3.1 }) + eye(68, 62, mood, { r: 3.1 }) +
    blush(46, 68, 60) + smile(60, 68, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 42, 0.85], shadow: false });
}