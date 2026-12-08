// Crystal Sprite & Starlight Lanternarium art: wisps, carbuncles, gryphons & kirins.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^sp_/, "");
  const wings = wrap("bd-flap", both(p("M45 68c-15 -14 -24 0 -14 11c5 5 12 0 14 -11Z", b, EDGE)));
  const ears = both(p("M44 48l-6 -11l11 5Z", c, EDGE));
  const gem = k === "carbuncle" || k === "star" || k === "kirin" || k === "aurora"
    ? p("M60 44l4 5l-4 5l-4 -5Z", a, EDGE)
    : "";
  const tail = wrap("bd-wag", p("M74 82q16 -8 18 4q-2 12 -16 10Z", a, EDGE));
  const body = wrap("bd-bob",
    tail + wings + ears +
    el(60, 77, 15, 14, c, EDGE) +
    el(60, 79, 9.5, 10, b) +
    el(60, 56, 15, 13, c, EDGE) +
    gem +
    eye(54, 56, mood, { r: 2.9 }) + eye(66, 56, mood, { r: 2.9 }) +
    blush(48, 60, 60) + smile(60, 63, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 40, 0.88], shadow: false });
}
