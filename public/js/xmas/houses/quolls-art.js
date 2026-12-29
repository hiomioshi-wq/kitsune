// Starspot Quoll Den art: nimble starry-backed marsupials with pink noses & fluffy spotted tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 92Q102 88 100 62q-6 0 -10 12Q84 86 72 88Z", c, EDGE) + dot(92, 74, 2.2, a));
  const ears = both(el(44, 46, 6.2, 6, c, EDGE) + el(44, 46.5, 3.2, 3.2, "#f8b4c8", `opacity=".88"`));
  const spots = dot(52, 84, 2.2, a) + dot(66, 80, 2.4, a) + dot(58, 92, 2, a) + dot(70, 92, 2.2, a);
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 20, 21, c, EDGE) + el(60, 90, 11, 13, b, `opacity=".7"`) + spots +
    el(60, 56, 17, 15, c, EDGE) + p("M52 58Q60 68 68 58Z", b, EDGE) +
    eye(52, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 62, 3, 2.1, "#f088a4") + blush(44, 59, 76));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.84], shadow: true });
}
