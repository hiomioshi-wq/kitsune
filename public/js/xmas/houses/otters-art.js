// Riverbend Otter & Mustelid Lodge art: sea otters, martens, ermines & badgers.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ot_/, "");
  const isBadger = k === "badger" || k === "honey" || k === "wolverine";
  const tail = wrap("bd-wag", p("M74 96q22 -2 24 -18q2 16 -16 24Z", c, EDGE));
  const ears = both(el(44, 48, 5, 5, c, EDGE));
  const paws = both(el(46, 98, 6, 4.5, a, EDGE));
  const stripe = isBadger ? both(p("M48 44l4 20h-5z", a)) : "";
  const body = wrap("bd-bob",
    tail +
    el(60, 84, 18, 17, c, EDGE) +
    el(60, 86, 11, 13, b) +
    ears +
    el(60, 58, 16, 14, c, EDGE) +
    el(60, 62, 12, 9, b) +
    stripe +
    dot(60, 61, 2.8, INK) +
    eye(52, 55, mood, { r: 3.4 }) + eye(68, 55, mood, { r: 3.4 }) +
    blush(46, 65, 63) + smile(60, 66, mood) +
    paws +
    (k === "sea" || k === "moon" || k === "star" ? dot(60, 86, 4.5, a, EDGE) : ""));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 42, 0.85] });
}