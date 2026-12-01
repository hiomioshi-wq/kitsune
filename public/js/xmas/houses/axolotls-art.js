// Pink-Gill Axolotl & Newt Sanctuary art: smiling axolotls, olms & newts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 4} ${y + 2}q4 -3 8 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 3} ${y}h6`, INK, 1.6)
  : ln(`M${x - 5} ${y}q5 4 10 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ax_/, "");
  const isNewt = ["firebelly", "kaiser", "marbled"].includes(k);
  const gills = !isNewt
    ? wrap("bd-flap", both(
        ln("M44 52l-10 -6m10 10l-12 -1m12 5l-10 5", a, 3) +
        dot(34, 46, 2.2, a) + dot(32, 51, 2.2, a) + dot(34, 56, 2.2, a)))
    : "";
  const tail = wrap("bd-wag", p("M74 88q22 -4 26 -18q-2 18 -18 26Z", c, EDGE));
  const legs = both(p("M44 86l-7 5m7 -1l-6 7", c, 2.5));
  const split = k === "chimera" ? p("M60 44v54a16 14 0 0 0 16 -14v-26a16 14 0 0 0 -16 -14Z", b) : "";
  const body = wrap("bd-bob",
    tail + legs +
    el(60, 82, 16, 16, c, EDGE) +
    el(60, 84, 10, 12, b) +
    gills +
    el(60, 56, 17, 13, c, EDGE) +
    split +
    eye(52, 54, mood, { r: 3.3 }) + eye(68, 54, mood, { r: 3.3 }) +
    blush(45, 60, 60) + smile(60, 61, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 41, 0.85], shadow: false });
}