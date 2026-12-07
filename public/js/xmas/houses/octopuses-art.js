// Tidepool Octopus & Nautilus Grotto art: dumbo octopuses, squids, cuttlefish & nautiluses.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^oc_/, "");
  const hasEars = k === "dumbo" || k === "sakura" || k === "star";
  const ears = hasEars ? wrap("bd-flap", both(el(42, 54, 7, 4.5, a, EDGE))) : "";
  const arms = wrap("bd-wag",
    p("M42 82q-10 12 -4 18q6 2 8 -8Z", c, EDGE) +
    p("M50 86q-4 14 2 16q4 0 4 -10Z", c, EDGE) +
    p("M62 86q0 14 6 14q4 -2 0 -12Z", c, EDGE) +
    p("M72 82q10 12 4 18q-6 2 -8 -8Z", c, EDGE));
  const spots = k === "bluering" || k === "wonderpus" || k === "star"
    ? dots([[48, 60], [72, 60], [60, 50]], 2.6, a)
    : "";
  const body = wrap("bd-bob",
    arms + ears +
    el(60, 68, 20, 18, c, EDGE) +
    el(60, 74, 13, 10, b) +
    spots +
    eye(52, 66, mood, { r: 3.4 }) + eye(68, 66, mood, { r: 3.4 }) +
    blush(45, 72, 60) + smile(60, 73, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 82], cap: [60, 48, 0.85], shadow: false });
}