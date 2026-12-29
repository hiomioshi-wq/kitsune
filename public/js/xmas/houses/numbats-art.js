// Sunstripe Numbat Lodge art: cute striped-back numbats with huge bottlebrush tails & pointy snouts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 92Q106 82 104 52q-2 -14 -14 -6q-12 10 -12 30Q78 88 74 92Z", c, EDGE) + ln("M88 70l10 -6M85 80l12 -4", a, 2.5));
  const ears = both(el(45, 44, 6, 7.5, c, EDGE + ` transform="rotate(-14 45 44)"`));
  const stripes = ln("M44 82q16 4 32 0M44 90q16 4 32 0M48 98q12 3 24 0", a, 2.4, `opacity=".88"`);
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 20, 22, c, EDGE) + stripes +
    el(60, 56, 17, 14, c, EDGE) + p("M52 58Q60 66 68 58Z", b, EDGE) +
    eye(51, 53, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 53, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 62, 2.6, 2, INK) + blush(43, 58, 77));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.84], shadow: true });
}
