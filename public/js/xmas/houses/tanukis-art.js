// Leaf-Hat Tanuki Teahouse art: masked tanukis with round bellies and signature leaf hats.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 4.5} ${y}q4.5 3 9 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^tn_/, "");
  const leafColor = k === "maple" ? "#e84830" : k === "sakura" ? "#f498b4" : k === "gold" ? "#ffd042" : k === "celestial" ? "#6c84ff" : "#5cb84c";
  const ears = both(el(45, 49, 6, 5.5, c, EDGE) + dot(45, 49, 2.8, "#3a281e"));
  const mask = both(el(50, 59, 6.2, 5, "#3a281e"));
  const tail = `<path d="M77 78q13 -2 12 -14q-2 -6 -9 -3" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M84 72q3 -3 4 -8" fill="none" stroke="#3a281e" stroke-width="4" stroke-linecap="round"/>`;
  const leaf = p("M60 44c-9 -2 -12 -9 -2 -12c10 -3 15 5 5 11Z", leafColor, EDGE) + ln("M57 38l8 -2", "#fff", 1.1);
  const body = wrap("bd-bob",
    tail + ears +
    el(60, 77, 23, 16, c, EDGE) +
    el(60, 81, 15, 11, b) +
    el(60, 61, 18, 15, c, EDGE) +
    mask +
    el(60, 67, 11, 7.5, b) +
    dot(60, 64, 2.5, INK) +
    leaf +
    eye(50, 59, mood, { r: 2.5, fill: "#fff" }) + eye(70, 59, mood, { r: 2.5, fill: "#fff" }) +
    blush(45, 65, 60) + smile(60, 69, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 77], cap: [60, 44, 0.85], shadow: true });
}
