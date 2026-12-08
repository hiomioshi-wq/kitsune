// Monarch & Luna Butterfly Conservatory art: butterflies & fluffy moths.
import { INK, el, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2.5 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2.5 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^bf_/, "");
  const isMoth = k === "luna" || k === "rosymaple" || k === "atlas" || k === "comet" || k === "sakuramoth" || k === "aurora";
  const hasTails = k === "luna" || k === "comet" || k === "swallowtail" || k === "aurora";
  const upperWing = p("M56 62C42 36 16 38 22 60c4 14 22 14 34 8Z", c, EDGE) + el(35, 55, 7, 5, a);
  const lowerWing = p("M56 72c-14 2 -28 12 -22 24c6 10 18 4 22 -14Z", b, EDGE) + (hasTails ? p("M38 92q-4 12 2 16q4 -4 4 -14Z", c, EDGE) : "");
  const wings = wrap("bd-flap", both(upperWing + lowerWing));
  const antennae = both(ln("M57 52q-5 -12 -11 -13", INK, isMoth ? 2.2 : 1.5));
  const spots = dots([[32, 52], [88, 52]], 2.8, "#ffffff");
  const body = wrap("bd-bob",
    wings + spots + antennae +
    el(60, 72, isMoth ? 8.5 : 6.5, 16, b, EDGE) +
    el(60, 56, 7.5, 7, c, EDGE) +
    eye(56.5, 55, mood, { r: 2.3 }) + eye(63.5, 55, mood, { r: 2.3 }) +
    blush(52, 59, 60) + smile(60, 60, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 64], cap: [60, 44, 0.85], shadow: false });
}
