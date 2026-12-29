// Spiral-Horn Markhor Peak art: proud fluffy mountain goats with dramatic corkscrew spiral horns.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const horns = both(p("M52 40Q40 30 46 22Q36 16 32 10", a, `stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"`) + p("M52 40Q40 30 46 22Q36 16 32 10", a, `stroke="${a}" stroke-width="2.5" fill="none" stroke-linecap="round"`));
  const beard = p("M52 66Q60 86 68 66Z", b, EDGE);
  const hooves = both(ln("M51 96v14M48 110h6", a, 3.2));
  const body = wrap("bd-bob",
    halo + hooves +
    el(60, 86, 20, 19, c, EDGE) + el(60, 89, 13, 13, b, `opacity=".9"`) +
    horns +
    el(60, 54, 16, 15, c, EDGE) + beard +
    eye(52, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(45, 58, 75));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 36, 0.8], shadow: true });
}
