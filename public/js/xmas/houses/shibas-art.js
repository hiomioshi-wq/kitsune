// Mochi Shiba Bakery art: curly-tailed shibas, loafy corgis & fluffy spitz friends.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 4} ${y + 2}q4 -3 8 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 5} ${y}q2.5 3 5 0q2.5 3 5 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^shb_/, "");
  const isCorgi = k === "corgi" || k === "aurora";
  const isFluff = k === "pom" || k === "samoyed" || k === "chow";
  const ears = isCorgi
    ? both(p("M44 52L38 35l13 10Z", c, EDGE) + p("M44 49L40 39l8 6Z", b))
    : both(p("M45 50L42 36l11 9Z", c, EDGE) + p("M46 48L44 40l6 5Z", b));
  const tail = `<path d="M77 76q14 -4 11 -16q-3 -8 -10 -3" fill="none" stroke="${c}" stroke-width="${isFluff ? 9 : 7}" stroke-linecap="round"/>` +
    `<path d="M77 76q14 -4 11 -16q-3 -8 -10 -3" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
  const brows = (k === "black" || k === "red" || k === "sesame") ? both(dot(52, 53, 2.2, b)) : "";
  const body = wrap("bd-bob",
    tail + ears +
    el(60, 77, isCorgi ? 24 : 20, isCorgi ? 13 : 15, c, EDGE) +
    el(60, 81, isFluff ? 16 : 13, 8, b) +
    (isFluff ? el(60, 62, 22, 17, c, EDGE) : el(60, 61, 18, 15, c, EDGE)) +
    el(60, 66, 13, 9, b) +
    brows +
    dot(60, 63, 2.5, INK) +
    eye(51, 58, mood, { r: 2.8 }) + eye(69, 58, mood, { r: 2.8 }) +
    blush(45, 64, 60) + smile(60, 68, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 44, 0.85], shadow: true });
}
