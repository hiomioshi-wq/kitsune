// Canopy Lemur & Tarsier Treehouse art: ringed tails, sifakas, tarsiers & slow lorises.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^lm_/, "");
  const isRing = k === "ringtail" || k === "star";
  const tail = wrap("bd-wag",
    p("M72 90q22 -6 22 -30q0 -10 -8 -10q-4 0 -4 8q0 18 -14 24Z", c, EDGE) +
    (isRing ? ln("M84 80l7 -4m-4 -6l7 -4m-6 -6l7 -3m-8 -6l6 -2", a, 3) : ""));
  const ears = both(el(44, 48, k === "tarsier" || k === "bushbaby" || k === "ayeaye" ? 8 : 5.5, 7, c, EDGE));
  const eyeR = k === "tarsier" || k === "mouselemur" ? 4.4 : 3.4;
  const body = wrap("bd-bob",
    tail +
    both(p("M48 94v12h6v-12Z", b, EDGE)) +
    el(60, 82, 16, 17, c, EDGE) +
    el(60, 84, 10, 13, b) +
    ears +
    el(60, 56, 15, 13, c, EDGE) +
    el(60, 60, 10, 8, b) +
    dot(60, 59, 2.5, INK) +
    eye(53, 54, mood, { r: eyeR }) + eye(67, 54, mood, { r: eyeR }) +
    blush(46, 61, 61) + smile(60, 63, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 40, 0.85] });
}