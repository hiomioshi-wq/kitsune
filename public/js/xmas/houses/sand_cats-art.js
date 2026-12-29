// Star-Dune Sand Cat Pavilion art: tiny wide-eared desert cats with fluffy cheeks and curled tail.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 40, a, `opacity="${tier === "chase" ? ".24" : ".14"}"`) : "";
  const tail = wrap("bd-wag",
    p("M72 86Q104 82 100 58q-8 2 -11 12Q84 80 70 82Z", c, EDGE) +
    dot(98, 60, 3, a));
  const ears = both(
    p("M42 54L24 38l22 2Z", c, EDGE) +
    p("M40 50L29 41l15 2Z", b, `opacity=".92"`) +
    p("M31 43l5 1", a, `stroke="${a}" stroke-width="1.6" stroke-linecap="round"`));
  const stars = dot(26, 30, 2.5, a, `opacity=".85"`) + dot(95, 36, 2.2, "#fff", `opacity=".9"`);
  const body = wrap("bd-bob",
    halo + stars + tail + ears +
    el(60, 86, 17, 19, c, EDGE) + el(60, 89, 10, 13, b, `opacity=".94"`) +
    el(60, 58, 20, 15, c, EDGE) +
    ln("M54 46l2 5M60 45l0 6M66 46l-2 5", a, 1.5) +
    el(60, 62, 3, 2, INK) +
    eye(51, 57, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 57, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(43, 62, 77) +
    ln("M56 66q4 3 8 0", INK, 1.4) +
    both(el(50, 101, 5.5, 3.8, b, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 42, 0.86], shadow: false });
}
