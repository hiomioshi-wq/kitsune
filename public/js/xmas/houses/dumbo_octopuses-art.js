// Velvet-Ear Dumbo Octopus Dome art: gentle ear-finned deep-sea umbrellas with floating bubbles.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 40, a, `opacity="${tier === "chase" ? ".24" : ".14"}"`) : "";
  const bubbles = dot(26, 42, 3.2, a, `opacity=".75"`) + dot(94, 38, 2.4, "#fff", `opacity=".85"`) + dot(90, 56, 1.9, a, `opacity=".65"`);
  const ears = wrap("bd-wag",
    both(p("M40 50C26 42 18 54 24 64c4 6 14 4 18-4Z", c, EDGE) + p("M36 53c-7-3-11 2-8 7 2 3 6 2 9-2Z", a, `opacity=".85"`)));
  const skirt = p("M34 74C34 90 42 98 48 90c4 8 10 8 12 0 2 8 8 8 12 0 6 8 14 0 14-16Z", c, EDGE) +
    p("M40 76C42 86 48 89 52 84c4 5 12 5 16 0 4 5 10 2 12-8Z", b, `opacity=".88"`);
  const bell = p("M34 75C34 40 86 40 86 75Z", c, EDGE) +
    el(60, 68, 20, 9, b, `opacity=".42"`) +
    dot(48, 50, 3.2, "#fff", `opacity=".45"`) + dot(43, 56, 1.8, "#fff", `opacity=".35"`);
  const body = wrap("bd-bob",
    halo + bubbles + ears + skirt + bell +
    eye(51, 61, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 61, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(43, 66, 77) +
    ln("M56 67q4 3 8 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 42, 0.86], shadow: false });
}
