// Hummingbird & Sunbird Nectar Pavilion art: hummingbirds, spatuletails & sunbirds.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^hb_/, "");
  const hasPaddles = k === "spatuletail" || k === "racket" || k === "star";
  const wings = wrap("bd-flap", both(p("M45 64c-18 -14 -28 -2 -18 10c6 6 14 2 18 -10Z", c, EDGE)));
  const paddles = hasPaddles ? both(ln("M54 90q-6 12 -10 15", INK, 1.5) + el(44, 105, 3.5, 3.5, a, EDGE)) : "";
  const gorget = p("M52 62q8 6 16 0q-2 9 -8 10q-6 -1 -8 -10Z", a, EDGE);
  const beakLen = k === "swordbill" ? 13 : 8;
  const beak = p(`M58 57l2 -2l2 2l-2 ${beakLen}Z`, INK, EDGE);
  const body = wrap("bd-bob",
    paddles + wings +
    el(60, 77, 13.5, 14, c, EDGE) +
    el(60, 79, 8.5, 10, b) +
    el(60, 56, 12.5, 11.5, c, EDGE) +
    gorget +
    eye(54, 54, mood, { r: 2.7 }) + eye(66, 54, mood, { r: 2.7 }) +
    blush(49, 58, 60) + beak + smile(60, 63, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 43, 0.84], shadow: false });
}
