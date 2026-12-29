// Moon-Eye Tarsier Hollow art: tiny wide-eyed primates with giant glowing saucer eyes & long tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 96Q98 100 100 72", c, `stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"`) + dot(100, 70, 3.2, a));
  const ears = both(el(42, 42, 6.5, 8.5, c, EDGE + ` transform="rotate(-22 42 42)"`));
  const body = wrap("bd-bob",
    halo + tail + ears +
    el(60, 86, 15, 19, c, EDGE) + el(60, 88, 10, 13, b, `opacity=".9"`) +
    el(60, 56, 20, 17, c, EDGE) +
    dot(50, 55, 7.2, a, EDGE) + dot(70, 55, 7.2, a, EDGE) +
    eye(50, 55, mood, { r: 4.5, fill: INK }) +
    eye(70, 55, mood, { r: 4.5, fill: INK }) +
    blush(42, 64, 78) +
    (mood === "sleepy" ? ln("M57 65h6", INK, 1.4) : ln("M56 64q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.84], shadow: false });
}
