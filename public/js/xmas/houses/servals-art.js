// Savannah Serval Observatory art: tall slender golden cats with huge rounded radar ears & bold spots.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 96Q94 92 94 70", c, `stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"`) + p("M74 96Q94 92 94 70", c, `stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"`));
  const ears = both(el(45, 34, 9, 13.5, c, EDGE + ` transform="rotate(-14 45 34)"`) + el(45, 34.5, 5, 8.5, b, `opacity=".9" transform="rotate(-14 45 34.5)"`));
  const spots = dot(52, 86, 2.3, a) + dot(68, 82, 2.5, a) + dot(60, 96, 2.1, a);
  const paws = both(el(51, 108, 6.2, 4.2, b, EDGE));
  const body = wrap("bd-breathe",
    halo + tail + paws +
    el(60, 86, 17, 23, c, EDGE) + el(60, 89, 10.5, 17, b, `opacity=".9"`) + spots +
    ears + el(60, 56, 16, 14.5, c, EDGE) + el(60, 61, 9.5, 7, b, `opacity=".92"`) +
    eye(52, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4b838" }) +
    eye(68, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4b838" }) +
    p("M57 59h6l-3 3Z", "#e88898") + blush(45, 59, 75));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.82], shadow: true });
}
