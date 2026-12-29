// Cloud-Fern Tree-Kangaroo Loft art: plush teddy-faced hoppers with round ears & long fuzzy tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M74 96Q104 98 106 72q-6 -2 -10 8Q88 90 72 90Z", c, EDGE) + ln("M94 84l6 2M100 76l5 1", a, 2.4));
  const ears = both(el(44, 42, 6.8, 7.2, c, EDGE) + el(44, 42.5, 3.6, 4, "#f0c0cc", `opacity=".85"`));
  const feet = both(el(50, 108, 7.5, 4.2, a, EDGE));
  const body = wrap("bd-bob",
    halo + tail + feet + ears +
    el(60, 84, 21, 22, c, EDGE) + el(60, 88, 13, 15, b, `opacity=".92"`) +
    el(60, 56, 18, 15.5, c, EDGE) + el(60, 61, 10, 7.5, b, `opacity=".92"`) +
    eye(52, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 60, 2.8, 2, INK) + blush(44, 60, 76) +
    (mood === "sleepy" ? ln("M57 64h6", INK, 1.4) : ln("M56 63q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.85], shadow: true });
}
