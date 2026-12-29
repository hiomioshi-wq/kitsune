// Kelp-Song Dugong Cove art: plump smiling sea-cows with broad heart-shaped tails & round snouts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 96Q98 106 106 94q-4 18 -20 18Q76 110 74 96Z", c, EDGE));
  const flippers = both(wrap("bd-flap", el(34, 82, 10, 6, c, EDGE + ` transform="rotate(-24 34 82)"`)));
  const body = wrap("bd-bob",
    halo + tail + flippers +
    el(60, 80, 28, 22, c, EDGE) + el(60, 86, 18, 12, b, `opacity=".88"`) +
    el(60, 64, 18, 13, c, EDGE) +
    eye(51, 58, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 58, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(43, 64, 77) + el(60, 66, 9, 6.2, b, EDGE) +
    (mood === "sleepy" ? ln("M57 67h6", INK, 1.3) : ln("M56 66q4 3 8 0", INK, 1.3)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 44, 0.84], shadow: false });
}
