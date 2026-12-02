// Rainbow Chameleon & Gecko Rainforest art: curled-tail chameleons & smiling day geckos.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ch_/, "");
  const isCham = ["panther", "veiled", "jacksons", "carpet", "parsons", "pygmy", "sakura", "star"].includes(k);
  const tail = isCham
    ? wrap("bd-wag", p("M74 88q22 0 22 -14q0 -10 -10 -10q-6 0 -6 6q0 5 5 5", c, `stroke="${INK}" stroke-width="2" fill="none"`))
    : wrap("bd-wag", p("M74 90q22 -4 24 -18q-2 16 -18 24Z", c, EDGE));
  const crest = k === "veiled" || k === "parsons" ? p("M54 44l6 -12l8 12Z", a, EDGE) : "";
  const horns = k === "jacksons" ? p("M52 44l-8 -8l10 4Z", a, EDGE) + p("M66 46l8 -8l-6 10Z", a, EDGE) : "";
  const spots = isCham
    ? ln("M50 74v14m10 -16v18m10 -14v14", b, 3)
    : dots([[52, 74], [66, 76], [58, 86]], 2.6, a);
  const body = wrap("bd-bob",
    tail +
    el(60, 82, 17, 15, c, EDGE) +
    spots + crest + horns +
    el(60, 56, 16, 13, c, EDGE) +
    el(60, 61, 10, 7, b) +
    eye(52, 54, mood, { r: 3.6 }) + eye(68, 54, mood, { r: 3.6 }) +
    blush(45, 60, 60) + smile(60, 62, mood) +
    both(el(48, 97, 5.5, 4, a, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 39, 0.84] });
}