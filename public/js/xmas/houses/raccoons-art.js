// Midnight Raccoon & Tanuki Tea-Alley art: raccoons, tanukis, coatis & kinkajous.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -2.5 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^rc_/, "");
  const isTanuki = k === "tanuki" || k === "leaf" || k === "kettle" || k === "sakuratanuki" || k === "aurora";
  const tail = wrap("bd-wag",
    p("M76 80q18 -4 20 8q0 12 -14 10q-8 -2 -6 -18Z", c, EDGE) +
    (isTanuki ? "" : ln("M84 79l4 15", a, 3) + ln("M90 81l3 13", b, 3)));
  const ears = both(
    p("M43 44l4 -11l9 8Z", c, EDGE) +
    p("M45 43l2.5 -6l5 4.5Z", b));
  const mask = both(el(51, 56, 7.5, 5.5, a));
  const leafHat = k === "leaf" || k === "tanuki" ? p("M55 38q5 -8 12 -4q-4 7 -12 4Z", "#68c878", EDGE) : "";
  const body = wrap("bd-bob",
    tail + ears +
    el(60, 77, 17, 17, c, EDGE) +
    el(60, 79, 11, 12, b) +
    el(60, 56, 17.5, 14, c, EDGE) +
    el(60, 60, 12, 8.5, b) +
    mask + leafHat +
    eye(52, 55, mood, { r: 3 }) + eye(68, 55, mood, { r: 3 }) +
    blush(45, 61, 60) + el(60, 60, 3.2, 2.2, INK) + smile(60, 64, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 39, 0.9], shadow: false });
}
