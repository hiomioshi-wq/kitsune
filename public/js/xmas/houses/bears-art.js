// Bamboo Grove & Cub Lodge art: giant pandas, sun bears, moon bears, polar cubs, binturongs & raccoons.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^br_/, "");
  const isPanda = ["panda", "qinling", "spiritpanda"].includes(k);
  const isRaccoon = ["raccoon", "kinkajou", "binturong"].includes(k);

  const tail = isRaccoon
    ? wrap("bd-wag", ln("M70 100Q104 96 106 60", c, 7) + (k === "raccoon" ? ln("M84 96l6 -6M95 84l6 -5M102 72l6 -4", a, 4) : ""))
    : dot(78, 102, 6, c, EDGE);

  const chestMark = k === "moon" || k === "sun"
    ? p("M48 86Q60 98 72 86Q64 94 56 94Z", b)
    : isPanda
    ? ln("M42 82h36", a, 7)
    : "";

  const body = wrap("bd-breathe",
    tail +
    el(60, 92, 22, 23, c, EDGE) +
    (isPanda ? "" : el(60, 96, 13, 15, b)) +
    chestMark +
    (k === "starbear" ? dots([[52, 86], [68, 92], [58, 102]], 2.2, a) : "") +
    el(47, 112, 6.5, 4.5, a, EDGE) + el(73, 112, 6.5, 4.5, a, EDGE));

  const ears = both(dot(39, 41, 7.5, isPanda ? a : c, EDGE) + dot(39, 41, 4, isPanda ? a : b));
  const patches = isPanda || k === "raccoon"
    ? both(el(49, 52, 7, 5.5, a))
    : k === "spectacled"
    ? both(dot(50, 51, 6.5, b))
    : "";

  const head = wrap("bd-bob",
    ears +
    el(60, 54, 22, 19, c, EDGE) +
    patches +
    el(60, 61, 11, 8, b) +
    dot(60, 58, 3.4, "#1e1a1c") +
    eye(50, 51, mood, { r: 3.8, lid: isPanda ? "#fff" : INK }) +
    eye(70, 51, mood, { r: 3.8, lid: isPanda ? "#fff" : INK }) +
    blush(40, 80, 59) + smile(60, 63, mood));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 72, 14], cap: [60, 32, 0.85] });
}
