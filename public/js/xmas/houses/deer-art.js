// Whisperwood Deer & Fawn Glade art: dik-diks, pudús, fawns, tapirs, okapis & spirit harts.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^dr_/, "");
  const hasAntlers = ["kashmir", "pere_david", "whitehart"].includes(k);
  const isTapir = k === "tapir";

  const tail = wrap("bd-wag", p("M74 96Q90 92 92 80Q84 82 76 92Z", b, EDGE));
  const stripes = k === "okapi"
    ? ln("M44 102h10M44 108h10M66 102h10M66 108h10", b, 3)
    : k === "tapir"
    ? ln("M46 86h28M44 96h32", b, 3.5)
    : (k === "sika" || k === "fallow" || k === "goldfawn" ? dots([[49, 86], [71, 88], [55, 96], [66, 98]], 2.6, a) : "");

  const body = wrap("bd-breathe",
    tail +
    el(60, 92, 20, 22, c, EDGE) +
    el(60, 95, 12, 16, b) +
    stripes +
    el(48, 112, 5.5, 4.5, a, EDGE) + el(72, 112, 5.5, 4.5, a, EDGE));

  const ears = both(el(39, 42, 6, 12, c, EDGE) + el(39, 42, 3, 8, "#ffb8c0"));
  const antlers = hasAntlers
    ? both(ln("M48 36L40 16M44 26L34 22M42 20L48 14", a, 2.8))
    : k === "takin"
    ? both(p("M44 38Q36 28 32 38Z", a, EDGE))
    : "";

  const snout = isTapir
    ? el(60, 62, 6.5, 9, b, EDGE)
    : el(60, 60, 10, 7, b) + dot(60, 58, 3, "#241a18");

  const head = wrap("bd-bob",
    ears + antlers +
    el(60, 54, 20, 18, c, EDGE) +
    snout +
    eye(50, 51, mood, { r: 3.9 }) + eye(70, 51, mood, { r: 3.9 }) +
    blush(41, 79, 57) + smile(60, 62, mood));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 72, 13], cap: [60, 32, 0.85] });
}
