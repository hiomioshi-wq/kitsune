// Honey-Lantern Kinkajou Canopy art: round-eared golden honey-bears with curled prehensile tail.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 40, a, `opacity="${tier === "chase" ? ".24" : ".14"}"`) : "";
  const tail = wrap("bd-wag",
    p("M72 86Q108 86 104 52q-6-10-16-4q-6 4 0 10q6-2 7 6q2 16-24 18Z", c, EDGE) +
    dot(90, 50, 3.4, a));
  const ears = both(el(44, 44, 6.5, 6.5, c, EDGE) + el(44, 44, 3.5, 3.5, b, `opacity=".92"`));
  const orb = dot(26, 46, 3.6, a, `opacity=".85"`) + dot(25, 45, 1.3, "#fff");
  const body = wrap("bd-bob",
    halo + orb + tail + ears +
    el(60, 86, 17, 19, c, EDGE) + el(60, 89, 10.5, 13.5, b, `opacity=".92"`) +
    el(60, 57, 18, 16, c, EDGE) +
    el(60, 63, 9, 6.5, b, `opacity=".92"`) +
    el(60, 61, 3.2, 2.2, INK) +
    eye(52, 55, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 55, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(44, 61, 76) +
    ln("M56 66q4 2.5 8 0", INK, 1.4) +
    both(el(50, 101, 5.5, 3.8, b, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.85], shadow: false });
}
