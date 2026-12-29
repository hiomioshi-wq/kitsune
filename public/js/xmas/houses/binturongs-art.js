// Popcorn Binturong Treehouse art: fluffy tufted-ear bearcats with long curled prehensile tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M78 88Q106 86 102 60q-2 -14 -14 -10q-8 4 -2 12q6 8 -10 18Z", c, EDGE));
  const ears = both(el(43, 44, 7.5, 6.5, c, EDGE) + p("M39 39l-5 -8l8 5Z", a, EDGE));
  const paws = both(el(50, 108, 7.5, 4.4, c, EDGE));
  const body = wrap("bd-bob",
    halo + tail + paws +
    el(60, 86, 22, 23, c, EDGE) + el(60, 89, 14, 16, b, `opacity=".88"`) +
    ears + el(60, 56, 20, 17, c, EDGE) + el(60, 61, 11.5, 8.5, b, `opacity=".85"`) +
    eye(51, 55, mood, { r: 3, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 55, mood, { r: 3, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 60, 3.2, 2.2, a) + blush(43, 61, 77) +
    ln("M40 60l-10 -2M40 63l-10 2M80 60l10 -2M80 63l10 2", b, 1.3, `opacity=".8"`) +
    (mood === "sleepy" ? ln("M57 65h6", INK, 1.4) : ln("M56 64q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.85], shadow: true });
}
