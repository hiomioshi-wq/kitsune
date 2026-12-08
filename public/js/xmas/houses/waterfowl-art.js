// Misty Swan & Duckling Boathouse art: swans, mandarin ducks, call ducks & loons.
import { INK, el, p, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^wf_/, "");
  const isSwan = k.includes("swan") || k === "cygnet";
  const hasCrest = k === "mandarin" || k === "wood" || k === "merganser" || k === "goldduck" || k === "aurora";
  const wing = wrap("bd-flap", p("M42 74q-12 -10 -4 -20q10 2 14 16Z", c, EDGE) + p("M78 74q12 -10 4 -20q-10 2 -14 16Z", c, EDGE));
  const crest = hasCrest ? p("M56 38q4 -9 11 -5q-3 7 -11 5Z", a, EDGE) : "";
  const neckY = isSwan ? 48 : 54;
  const bill = p(`M56 ${neckY + 5}q4 -2 8 0q-1 5 -4 6q-3 -1 -4 -6Z`, a, EDGE);
  const body = wrap("bd-bob",
    wing +
    el(60, 78, 21, 14, c, EDGE) +
    el(60, 81, 13, 8.5, b) +
    (isSwan ? p("M53 68q1 -14 7 -20q6 6 7 20Z", c, EDGE) : "") +
    el(60, neckY, 12, 11, c, EDGE) +
    crest +
    eye(54, neckY - 1, mood, { r: 2.7 }) + eye(66, neckY - 1, mood, { r: 2.7 }) +
    blush(49, neckY + 3, 60) + bill + smile(60, neckY + 8, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, neckY + 12], cap: [60, neckY - 11, 0.85], shadow: false });
}
