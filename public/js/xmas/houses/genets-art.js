// Velvet Genet Arch art: slender pointed-eared spotted acrobats with long ringed tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 92Q106 86 104 54", c, `stroke="${INK}" stroke-width="7.5" fill="none" stroke-linecap="round"`) + p("M74 92Q106 86 104 54", c, `stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"`) + ln("M94 82l4 3M99 72l5 2M103 62l4 1", a, 2.8));
  const ears = both(p("M45 48L40 30l13 13Z", c, EDGE));
  const spots = dot(52, 86, 2.2, a) + dot(66, 82, 2.4, a) + dot(60, 94, 2.1, a);
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 17, 21, c, EDGE) + spots +
    el(60, 56, 16, 14, c, EDGE) + p("M52 58Q60 66 68 58Z", b, EDGE) +
    eye(52, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 61, 2.5, 1.9, "#e88898") + blush(44, 59, 76));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.82], shadow: true });
}
