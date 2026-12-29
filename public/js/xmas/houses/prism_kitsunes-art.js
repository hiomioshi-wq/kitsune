// Grand Prism Kitsune Shrine art: radiant multi-tailed spirit foxes with foxfire orbs & tall ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 40, a, `opacity="${tier === "chase" ? ".24" : ".14"}"`) : "";
  const tails = wrap("bd-wag",
    p("M70 86Q108 72 104 44q-12 6 -16 20Q82 76 68 82Z", c, EDGE) +
    p("M68 92Q106 96 106 72q-10 2 -16 12Q80 88 66 88Z", b, EDGE) +
    dot(102, 46, 3.2, a));
  const ears = both(p("M45 48L36 22l18 16Z", c, EDGE) + p("M44 44L39 28l11 11Z", a, `opacity=".9"`));
  const orbs = dot(24, 48, 3.5, a) + dot(96, 40, 2.8, "#fff");
  const body = wrap("bd-bob",
    halo + orbs + tails + ears +
    el(60, 86, 18, 20, c, EDGE) + el(60, 89, 11, 14, b, `opacity=".92"`) +
    el(60, 56, 17, 15, c, EDGE) +
    dot(60, 46, 3, a) +
    eye(52, 54, mood, { r: 3, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 3, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 60, 2.6, 1.9, INK) + blush(44, 60, 76) +
    ln("M56 63q4 3 8 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.84], shadow: false });
}
