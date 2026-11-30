// Cloud-Peak Alpaca & Highland Sanctuary art: alpacas, vicunas, camels & highland yaks.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^cm_/, "");
  const isHorned = ["yak", "takin", "ibex", "markhor", "chamois", "goral", "celestialyak"].includes(k);
  const ears = both(p("M47 44q-4 -14 2 -16q5 2 3 16Z", c, EDGE));
  const horns = isHorned ? both(p("M48 40q-10 -12 -4 -18q5 4 8 15Z", a, EDGE)) : "";
  const puff = el(60, 82, 20, 18, c, EDGE) + el(46, 76, 8, 8, c) + el(74, 76, 8, 8, c);
  const legs = both(p("M48 94v12h6v-12Z", b, EDGE));
  const body = wrap("bd-bob",
    legs +
    puff +
    el(60, 62, 10, 14, c, EDGE) +
    ears + horns +
    el(60, 50, 15, 13, c, EDGE) +
    el(60, 55, 10, 8, b) +
    dot(60, 54, 2.5, INK) +
    eye(53, 47, mood, { r: 3.3 }) + eye(67, 47, mood, { r: 3.3 }) +
    blush(48, 56, 62) + smile(60, 58, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 35, 0.85] });
}