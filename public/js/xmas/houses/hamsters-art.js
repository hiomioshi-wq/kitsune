// Sunflower Wheel Parlour art: round-cheeked hamsters, guinea pigs & fluffy pocket friends.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 4} ${y}q2 2.5 4 0q2 2.5 4 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^hm_/, "");
  const bigEars = k === "chinchilla" || k === "jerboa" || k === "aurora";
  const ears = bigEars
    ? both(el(44, 44, 7, 9, c, EDGE) + el(44, 45, 4, 5.5, "#f2b8c4"))
    : both(el(46, 48, 5.5, 5.5, c, EDGE) + el(46, 49, 3, 3, "#f2b8c4"));
  const cheeks = both(el(47, 67, 8, 6.5, b, EDGE));
  const body = wrap("bd-bob",
    ears +
    el(60, 76, 22, 16, c, EDGE) +
    el(60, 80, 15, 10, b) +
    el(60, 62, 20, 16, c, EDGE) +
    cheeks +
    el(60, 67, 14, 9, b) +
    dot(60, 64, 2.2, "#f094a8") +
    eye(51, 59, mood, { r: 2.8 }) + eye(69, 59, mood, { r: 2.8 }) +
    blush(45, 65, 60) + smile(60, 69, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 78], cap: [60, 44, 0.85], shadow: true });
}
