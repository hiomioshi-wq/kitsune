// Coral Star Tidepool art: plump smiling 5-arm sea stars with raised bead spots.
import { INK, dot, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const starPath = "M60 32c5 14 7 18 22 18c-12 9 -13 12 -9 27c-13 -9 -17 -9 -25 0c4 -15 3 -18 -9 -27c15 0 17 -4 21 -18Z";
  const dots = dot(60, 44, 2.3, a) + dot(46, 54, 2.3, a) + dot(74, 54, 2.3, a) + dot(51, 70, 2.2, a) + dot(69, 70, 2.2, a);
  const body = wrap("bd-bob",
    `<g transform="translate(0 6)">` +
    `<path d="${starPath}" fill="${c}" ${EDGE}/>` +
    `<circle cx="60" cy="59" r="13" fill="${b}" opacity=".35"/>` +
    dots +
    eye(54, 57, mood, { r: 2.5 }) + eye(66, 57, mood, { r: 2.5 }) +
    blush(49, 62, 60) +
    (mood === "sleepy" ? ln("M57 63h6", INK, 1.4) : ln("M56 62q4 3 8 0", INK, 1.4)) +
    `</g>`);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.8], shadow: false });
}
