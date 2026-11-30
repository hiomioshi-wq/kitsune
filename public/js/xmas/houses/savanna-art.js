// Sun-Gold Giraffe & Savanna Nursery art: giraffes, zebras, elephants, hippos & meerkats.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^sv_/, "");
  const isGiraffe = k === "giraffe" || k === "okapi" || k === "whitegiraffe" || k === "stargiraffe";
  const isElephant = k === "elephant";
  const isMeerkat = k === "meerkat";
  const ears = isElephant
    ? both(el(40, 56, 9, 12, c, EDGE))
    : both(el(46, 44, 5, 6, c, EDGE));
  const horns = isGiraffe ? both(ln("M54 38v-7m12 7v-7", a, 2.4) + dot(54, 30, 2.2, a) + dot(66, 30, 2.2, a)) : "";
  const neck = isGiraffe ? el(60, 62, 7, 15, c, EDGE) : "";
  const trunk = isElephant ? p("M57 62q0 14 8 14q3 0 2 -4q-4 0 -4 -10Z", c, EDGE) : "";
  const spots = isGiraffe ? dot(54, 80, 3, a) + dot(66, 84, 3, a) + dot(60, 66, 2.5, a) : "";
  const stripes = k === "zebra" || k === "quagga" ? both(ln("M48 76l5 6m-3 6l5 6", a, 2.2)) : "";
  const body = wrap("bd-bob",
    both(p("M48 94v12h6v-12Z", b, EDGE)) +
    el(60, 82, isMeerkat ? 13 : 18, 17, c, EDGE) +
    el(60, 84, 10, 12, b) +
    neck + ears + horns +
    el(60, isGiraffe ? 44 : 56, 14, 12, c, EDGE) +
    spots + stripes + trunk +
    dot(60, isGiraffe ? 48 : 59, 2.4, INK) +
    eye(53, isGiraffe ? 42 : 53, mood, { r: 3.2 }) + eye(67, isGiraffe ? 42 : 53, mood, { r: 3.2 }) +
    blush(48, isGiraffe ? 50 : 62, 62) + smile(60, isGiraffe ? 51 : 63, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, isGiraffe ? 30 : 40, 0.85] });
}