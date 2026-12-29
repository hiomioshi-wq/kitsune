// Sun-Boulder Hyrax Spire art: wonderfully round plump boulder-baskers with cute tiny tusks & ears.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const ears = both(el(44, 48, 5.5, 5.2, c, EDGE));
  const paws = both(el(49, 108, 7.2, 4.2, a, EDGE));
  const body = wrap("bd-breathe",
    halo + paws + ears +
    el(60, 82, 27, 25, c, EDGE) + el(60, 87, 17, 16, b, `opacity=".9"`) +
    el(60, 58, 22, 17, c, EDGE) +
    eye(50, 56, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(70, 56, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 62, 3.6, 2.5, a) + blush(42, 62, 78) +
    ln("M56 66q4 3 8 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 42, 0.86], shadow: true });
}
