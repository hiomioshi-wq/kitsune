// Starlit Margay Canopy art: adorable big-eyed spotted tree-cats with long curving tails & round ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 92Q102 96 104 66", c, `stroke="${INK}" stroke-width="6.5" fill="none" stroke-linecap="round"`) + p("M74 92Q102 96 104 66", c, `stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"`));
  const ears = both(el(44, 42, 6.8, 6.5, c, EDGE) + el(44, 42.5, 3.6, 3.4, "#f0c0cc", `opacity=".88"`));
  const spots = dot(52, 84, 2.5, a) + dot(68, 86, 2.5, a) + dot(60, 94, 2.2, a);
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 18, 20, c, EDGE) + spots +
    el(60, 56, 19, 16, c, EDGE) + el(60, 61, 10.5, 8, b, `opacity=".92"`) +
    eye(50.5, 54, mood, { r: 3.9, fill: tier === "chase" ? "#ffd858" : "#6c4830" }) +
    eye(69.5, 54, mood, { r: 3.9, fill: tier === "chase" ? "#ffd858" : "#6c4830" }) +
    p("M57 59h6l-3 3Z", "#e88898") + blush(43, 61, 77));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.84], shadow: false });
}
