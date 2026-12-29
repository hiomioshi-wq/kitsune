// Dune Ear Fennec Oasis art: adorable desert foxes with extra-large velvet ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const ears = both(p("M46 54L24 22q18 2 30 24Z", c, EDGE) + p("M46 50L31 29q12 2 20 18Z", b, `opacity=".92"`));
  const tail = `<path d="M74 82q16 -4 14 -20q-4 -6 -10 2Z" fill="${c}" ${EDGE}/>` + dot(88, 63, 4, a);
  const body = wrap("bd-bob",
    tail + ears +
    el(60, 80, 17, 13, c, EDGE) +
    el(60, 83, 11, 8, b) +
    el(60, 62, 16, 13, c, EDGE) +
    el(60, 66, 10, 7, b) +
    dot(60, 64, 2.2, INK) +
    eye(52, 59, mood, { r: 2.8 }) + eye(68, 59, mood, { r: 2.8 }) +
    blush(46, 65, 60) +
    (mood === "sleepy" ? ln("M57 69h6", INK, 1.4) : ln("M56 68q4 2.5 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 75], cap: [60, 46, 0.8], shadow: true });
}
