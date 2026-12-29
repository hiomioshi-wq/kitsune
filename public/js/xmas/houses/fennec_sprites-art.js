// Mirage Star-Fennec Dune art: tiny desert foxes with gigantic sparkling ears & plush tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 92Q104 88 100 60q-8 2 -12 14Q82 86 72 88Z", c, EDGE) + dot(99, 62, 3, a));
  const ears = both(p("M44 50L22 18l28 18Z", c, EDGE) + p("M42 46L27 24l18 14Z", a, `opacity=".85"`));
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 17, 19, c, EDGE) + el(60, 89, 11, 13, b, `opacity=".92"`) +
    el(60, 56, 17, 14, c, EDGE) +
    eye(52, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 60, 2.6, 1.9, INK) + blush(44, 60, 76) +
    (mood === "sleepy" ? ln("M57 64h6", INK, 1.4) : ln("M56 63q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.82], shadow: false });
}
