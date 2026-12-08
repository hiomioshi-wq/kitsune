// Amber Dino & Fern Valley art: triceratops, stegosaurs, brachiosaurs & raptors.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^dn_/, "");
  const isTrike = k === "trike" || k === "sakura";
  const isStego = k === "stego" || k === "star" || k === "spino";
  const isLong = k === "brachio" || k === "gold";
  const frill = isTrike ? el(60, 52, 20, 15, c, EDGE) + both(p("M48 44l-3 -9l7 6Z", b, EDGE)) : "";
  const plates = isStego ? p("M55 41l5 -8l5 8Z", a, EDGE) + p("M46 47l4 -7l5 5Z", a, EDGE) + p("M65 45l5 -5l4 7Z", a, EDGE) : "";
  const tail = wrap("bd-wag", p("M74 82q18 -4 20 8q-4 10 -18 8Z", c, EDGE));
  const neck = isLong ? p("M53 68q1 -14 7 -20q6 6 7 20Z", c, EDGE) : "";
  const hy = isLong ? 48 : 56;
  const body = wrap("bd-bob",
    tail + frill + plates +
    el(60, 78, 18, 16, c, EDGE) +
    el(60, 80, 11.5, 11, b) +
    neck +
    el(60, hy, 15, 13, c, EDGE) +
    eye(53, hy - 1, mood, { r: 2.9 }) + eye(67, hy - 1, mood, { r: 2.9 }) +
    blush(47, hy + 4, 60) + smile(60, hy + 6, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, hy + 11], cap: [60, hy - 13, 0.88], shadow: false });
}
