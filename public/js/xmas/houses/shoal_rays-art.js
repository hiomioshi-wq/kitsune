// Starfin Stingray Atoll art: wide graceful smiling stingrays with spotted wings & slender tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M60 92Q66 112 74 118", c, `stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"`));
  const body = wrap("bd-bob",
    halo + tail +
    wrap("bd-flap", p("M60 40C28 52 14 70 18 82c4 10 26 10 42 12c16 -2 38 -2 42 -12c4 -12 -10 -30 -42 -42Z", c, EDGE)) +
    el(60, 74, 20, 14, b, `opacity=".78"`) +
    dot(34, 72, 2.8, a) + dot(86, 72, 2.8, a) + dot(42, 62, 2.2, a) + dot(78, 62, 2.2, a) +
    eye(50, 66, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(70, 66, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(42, 71, 78) +
    (mood === "sleepy" ? ln("M56 75h8", INK, 1.4) : ln("M55 74q5 4 10 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 82], cap: [60, 44, 0.82], shadow: false });
}
