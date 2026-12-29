// Cloud-Fin Sky Whale Observatory art: gentle smiling cosmic whales with wide flukes & star spouts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const spout = dot(60, 32, 3, a) + dot(52, 26, 2.2, b) + dot(68, 26, 2.2, a);
  const tail = wrap("bd-wag", p("M82 82Q106 76 108 62q-10 2 -14 10Q86 78 80 80Z", c, EDGE));
  const fin = wrap("bd-flap", el(40, 88, 10, 5.5, c, EDGE + ` transform="rotate(-22 40 88)"`));
  const body = wrap("bd-bob",
    halo + spout + tail + fin +
    el(58, 76, 30, 22, c, EDGE) + el(58, 84, 22, 11, b, `opacity=".9"`) +
    dot(44, 70, 2.2, a, `opacity=".85"`) + dot(68, 66, 2.4, "#fff", `opacity=".8"`) +
    eye(44, 70, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(38, 76, 52) +
    (mood === "sleepy" ? ln("M38 78h10", INK, 1.4) : ln("M36 77q6 5 12 0", INK, 1.5)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [58, 82], cap: [58, 48, 0.82], shadow: false });
}
