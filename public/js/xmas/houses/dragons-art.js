// Starlight Dragonling & Wyvern Roost art: teacup drakes, cloud wyverns & jade ryus.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^dr_/, "");
  const isRyu = k === "lantern" || k === "jade" || k === "celestial";
  const wings = !isRyu
    ? wrap("bd-flap", both(p("M44 72q-18 -14 -20 4q6 8 18 4Z", a, EDGE)))
    : wrap("bd-flap", both(ln("M44 58q-12 0 -16 8", a, 2.2)));
  const tail = wrap("bd-wag", p("M74 92q22 -4 24 -20q-2 18 -18 28Z", c, EDGE) + p("M94 72l6 -6l-2 9Z", a, EDGE));
  const horns = both(p("M48 44l-6 -12l9 7Z", a, EDGE));
  const body = wrap("bd-bob",
    tail + wings +
    el(60, 82, 16, 17, c, EDGE) +
    el(60, 84, 10, 12, b) +
    horns +
    el(60, 56, 16, 13, c, EDGE) +
    el(60, 61, 10, 7, b) +
    eye(53, 53, mood, { r: 3.3 }) + eye(67, 53, mood, { r: 3.3 }) +
    blush(46, 60, 60) + smile(60, 62, mood) +
    both(el(48, 98, 6, 4, a, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 40, 0.85] });
}