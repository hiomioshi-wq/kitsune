// Rainbow Kakariki Aviary art: joyful bright parakeets with crimson forehead caps & fluttering wings.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M60 96l-6 20l12 -4Z", c, EDGE));
  const wings = both(wrap("bd-flap", el(36, 78, 8.5, 16, c, EDGE + ` transform="rotate(18 36 78)"`)));
  const cap = p("M48 44Q60 36 72 44Q60 50 48 44Z", a, EDGE);
  const body = wrap("bd-bob",
    halo + tail + wings +
    el(60, 82, 20, 20, c, EDGE) + el(60, 86, 13, 14, b, `opacity=".9"`) +
    el(60, 54, 17, 15, c, EDGE) + cap +
    eye(52, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    p("M57 58h6l-3 6Z", "#f4b448", EDGE) + blush(44, 60, 76));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.82], shadow: false });
}
