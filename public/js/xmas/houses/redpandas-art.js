// Lantern Bamboo & Red-Panda Tea Pavilion art: red pandas, tanukis, coatis & kinkajous.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^rp_/, "");
  const isLongTail = ["coati", "kinkajou", "olinguito", "cacomistle", "binturong"].includes(k);
  const tail = wrap("bd-wag",
    p("M72 94q24 -4 26 -24q2 22 -18 30Z", c, EDGE) +
    (!isLongTail ? p("M86 80l7 -4l-2 6Z", a) + p("M92 70l6 -4l-2 6Z", a) : ""));
  const ears = both(p("M43 48l-4 -10l10 4Z", b, EDGE));
  const paws = both(el(46, 98, 6, 4.5, a, EDGE));
  const mask = both(p("M47 54l4 8h-6z", a));
  const body = wrap("bd-bob",
    tail +
    el(60, 84, 18, 17, c, EDGE) +
    el(60, 86, 11, 12, a) +
    ears +
    el(60, 56, 17, 14, c, EDGE) +
    el(60, 61, 13, 8, b) +
    mask +
    dot(60, 60, 2.8, INK) +
    eye(52, 54, mood, { r: 3.5 }) + eye(68, 54, mood, { r: 3.5 }) +
    blush(45, 62, 62) + smile(60, 64, mood) +
    paws);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 39, 0.85] });
}