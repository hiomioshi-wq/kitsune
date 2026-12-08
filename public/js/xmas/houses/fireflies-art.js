// Lantern Firefly & Moth Pavilion art: luna moths, rosy maple moths & glowing fireflies.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2.5 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ff_/, "");
  const isFirefly = k === "golden" || k === "blueghost" || k === "lantern" || k === "aurora";
  const wings = wrap("bd-flap",
    both(p("M52 64q-24 -18 -26 2q-2 14 22 10Z", c, EDGE)) +
    both(p("M52 74q-18 6 -16 18q6 6 16 -6Z", b, EDGE)));
  const glow = isFirefly ? dot(60, 86, 8, a, `opacity=".85"`) : "";
  const antennae = both(ln("M54 50q-5 -9 -10 -7", INK, 1.6));
  const body = wrap("bd-bob",
    wings + glow + antennae +
    el(60, 72, 11, 16, b, EDGE) +
    el(60, 58, 12, 11, c, EDGE) +
    eye(55, 57, mood, { r: 2.8 }) + eye(65, 57, mood, { r: 2.8 }) +
    blush(50, 61, 60) + smile(60, 62, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 46, 0.8], shadow: false });
}
