// Sun-Reef Puffer & Clownfish Lagoon art: clownfish, chubby puffers, boxfish & nautiluses.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2.5 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^cr_/, "");
  const isPuffer = ["puffer", "boxfish", "cowfish", "gold"].includes(k);
  const tail = wrap("bd-wag", p("M76 72l16 -10v20Z", a, EDGE));
  const fin = wrap("bd-flap", p("M56 76q-10 4 -8 12q6 2 10 -6Z", b, EDGE));
  const stripes = k === "clown" || k === "pearl"
    ? p("M48 56q4 16 0 32", b, `stroke="${b}" stroke-width="5"`) + p("M64 56q4 16 0 32", b, `stroke="${b}" stroke-width="5"`)
    : k === "boxfish" || k === "puffer"
    ? dots([[54, 62], [68, 66], [58, 82]], 2.2, a)
    : "";
  const body = wrap("bd-bob",
    tail +
    p("M54 54q6 -12 14 -6l-2 10Z", a, EDGE) +
    el(58, 72, isPuffer ? 21 : 20, isPuffer ? 19 : 15, c, EDGE) +
    stripes + fin +
    eye(48, 68, mood, { r: 3.4 }) +
    blush(46, 75, 0) + smile(44, 75, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [58, 72], cap: [58, 44, 0.82], shadow: false });
}