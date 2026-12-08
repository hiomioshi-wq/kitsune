// Glacier Harp Seal Lagoon art: harp seals, Baikal seals & ribbon seals.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q2 2.5 4 0q2 2.5 4 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^hs_/, "");
  const flippers = wrap("bd-flap", both(el(38, 78, 8, 4.5, c, EDGE)));
  const stripes = k === "ribbon" ? p("M42 74h36v5h-36Z", b) : "";
  const spots = k === "harbor" || k === "spotted" || k === "star" ? dots([[48, 66], [72, 66], [60, 56]], 2.2, a) : "";
  const body = wrap("bd-bob",
    flippers +
    el(60, 74, 24, 18, c, EDGE) +
    el(60, 78, 16, 11, b) +
    stripes + spots +
    dot(60, 68, 2.5, INK) +
    ln("M44 69l-7 -1M44 72l-7 1M76 69l7 -1M76 72l7 1", INK, 1.2) +
    eye(51, 63, mood, { r: 3.4 }) + eye(69, 63, mood, { r: 3.4 }) +
    blush(45, 69, 60) + smile(60, 72, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 82], cap: [60, 52, 0.85], shadow: true });
}
