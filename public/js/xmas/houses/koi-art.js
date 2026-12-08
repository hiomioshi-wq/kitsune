// Koi & Betta Zen Watergarden art: flowing koi, halfmoon bettas & chubby ranchu.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^ko_/, "");
  const isBetta = k === "halfmoon" || k === "dumbo" || k === "galaxy" || k === "star";
  const tail = wrap("bd-wag",
    isBetta
      ? p("M42 84c-16 8 -18 20 -4 20c10 0 18 -6 22 -14c4 8 12 14 22 14c14 0 12 -12 -4 -20Z", a, EDGE)
      : p("M46 86q-12 14 0 18q10 -4 14 -14q4 10 14 14q12 -4 0 -18Z", a, EDGE));
  const fins = wrap("bd-flap", both(p("M43 66q-13 -4 -11 8q6 6 13 -1Z", b, EDGE)));
  const cap = k === "tancho" || k === "oranda" || k === "ranchu" ? el(60, 50, 7, 5, a, EDGE) : "";
  const body = wrap("bd-bob",
    tail + fins +
    el(60, 68, 17, 19, c, EDGE) +
    el(60, 72, 11, 12, b) +
    cap +
    eye(52, 64, mood, { r: 2.9 }) + eye(68, 64, mood, { r: 2.9 }) +
    blush(46, 69, 60) + smile(60, 71, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 82], cap: [60, 46, 0.85], shadow: false });
}
