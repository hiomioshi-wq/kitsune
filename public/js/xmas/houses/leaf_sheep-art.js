// Sunbeam Leaf-Sheep Terrarium art: smiling bunny-eared photosynthetic sea slugs with pastel leaf-tufts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 64, 40, a, `opacity="${tier === "chase" ? ".24" : ".14"}"`) : "";
  const leaves = wrap("bd-wag",
    p("M38 66c-10-16-4-28 6-22 2 8 2 16-6 22Z", c, EDGE) +
    p("M48 58c-8-18 2-28 10-18 0 8-3 14-10 18Z", c, EDGE) +
    p("M60 56c-4-20 8-28 12-16-2 8-5 14-12 16Z", c, EDGE) +
    p("M72 60c0-18 12-26 14-14-3 8-8 12-14 14Z", c, EDGE) +
    p("M80 68c6-16 16-20 14-8-3 7-8 9-14 8Z", c, EDGE) +
    dot(41, 46, 3.2, a) + dot(53, 41, 3.2, a) + dot(67, 42, 3.2, a) + dot(80, 48, 3.2, a) + dot(89, 59, 2.8, a));
  const ears = both(p("M44 58c-4-16 2-26 7-20 3 6 0 14-2 20Z", b, EDGE) + dot(47, 42, 2.4, a));
  const dew = dot(26, 44, 2.8, "#fff", `opacity=".85"`) + dot(94, 42, 3.1, a, `opacity=".75"`);
  const body = wrap("bd-bob",
    halo + dew + leaves + ears +
    el(60, 74, 26, 17, b, EDGE) +
    el(60, 79, 18, 9, c, `opacity=".26"`) +
    el(54, 65, 16, 14, b, EDGE) +
    eye(46, 65, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(60, 65, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(41, 70, 65) +
    ln("M49 71q4 3 8 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 78], cap: [54, 48, 0.82], shadow: false });
}
