// Yuzu Onsen Capybara Spa art: capybaras, maras & cozy bath friends.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 2.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^cp_/, "");
  const ears = k === "mara"
    ? both(el(44, 42, 4.5, 11, c, EDGE))
    : both(el(44, 52, 5, 4, c, EDGE));
  const topper = k === "yuzu" || k === "gold"
    ? dot(60, 44, 6.5, a, EDGE) + ln("M60 37v-3", "#3a8c40", 1.8)
    : k === "towel"
    ? p("M49 46h22v7h-22Z", b, EDGE)
    : "";
  const body = wrap("bd-bob",
    ears +
    el(60, 74, 23, 17, c, EDGE) +
    el(60, 79, 15, 10, b) +
    el(60, 62, 18, 14, c, EDGE) +
    el(60, 67, 11, 7.5, b, EDGE) +
    dot(60, 65, 2.4, INK) +
    topper +
    eye(51, 59, mood, { r: 2.9 }) + eye(69, 59, mood, { r: 2.9 }) +
    blush(45, 65, 60) + smile(60, 70, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 79], cap: [60, 44, 0.85], shadow: true });
}
