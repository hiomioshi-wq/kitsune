// Sunbeam Viscacha Terrace art: hilariously sleepy round mountain bunnies with curled long tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "sleepy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 96Q104 92 100 62q-4 -6 -10 2q-4 12 -18 22Z", c, EDGE));
  const ears = both(el(44, 38, 7.5, 13, c, EDGE + ` transform="rotate(-24 44 38)"`) + el(44.5, 39, 4, 8.5, "#f0c8d0", `opacity=".8" transform="rotate(-24 44.5 39)"`));
  const paws = both(el(50, 108, 7, 4, b, EDGE));
  const body = wrap("bd-breathe",
    halo + tail + paws + ears +
    el(60, 84, 24, 24, c, EDGE) + el(60, 88, 15, 16, b, `opacity=".92"`) +
    el(60, 58, 21, 17, c, EDGE) +
    eye(50, 56, mood === "love" ? "love" : "sleepy", { r: 2.9, fill: INK }) +
    eye(70, 56, mood === "love" ? "love" : "sleepy", { r: 2.9, fill: INK }) +
    el(60, 62, 2.8, 2, "#e08898") + blush(42, 62, 78) +
    ln("M56 66q4 3 8 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 42, 0.85], shadow: true });
}
