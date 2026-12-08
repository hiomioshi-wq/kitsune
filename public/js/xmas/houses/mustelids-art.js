// Woodland Badger & Ferret Burrow art: badgers, ferrets, ermines & martens.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^mu_/, "");
  const isBadger = k.includes("badger");
  const tail = wrap("bd-wag", p("M74 82q16 -6 18 6q0 10 -14 10Z", c, EDGE) + (k === "ermine" || k === "goldstoat" ? el(90, 86, 4, 4, a) : ""));
  const ears = both(el(46, 44, 5, 5, c, EDGE) + el(46, 44, 2.5, 2.5, b));
  const stripes = isBadger ? both(ln("M51 43l0 16", a, 4.5)) : "";
  const body = wrap("bd-bob",
    tail + ears +
    el(60, 77, isBadger ? 18 : 14, 17, c, EDGE) +
    el(60, 79, isBadger ? 11 : 9, 12, b) +
    el(60, 55, 16, 13, c, EDGE) +
    el(60, 59, 10, 7.5, b) +
    stripes +
    eye(53, 54, mood, { r: 2.8 }) + eye(67, 54, mood, { r: 2.8 }) +
    blush(47, 59, 60) + el(60, 59, 3, 2, k === "hogbadger" ? a : INK) + smile(60, 62.5, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 41, 0.88], shadow: false });
}
