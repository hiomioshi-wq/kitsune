// Hollow-Log Potoo Sanctuary art: hilariously wide-eyed round birds with huge golden eyes & wide grins.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const wings = both(wrap("bd-flap", el(36, 84, 7.5, 16, c, EDGE + ` transform="rotate(10 36 84)"`)));
  const body = wrap("bd-bob",
    halo + wings +
    el(60, 84, 22, 24, c, EDGE) + el(60, 88, 14, 17, b, `opacity=".85"`) +
    el(60, 56, 21, 17, c, EDGE) +
    dot(49, 54, 7.5, a, EDGE) + dot(71, 54, 7.5, a, EDGE) +
    eye(49, 54, mood, { r: 4.4, fill: INK }) +
    eye(71, 54, mood, { r: 4.4, fill: INK }) +
    blush(41, 64, 79) +
    ln("M48 64q12 6 24 0", INK, 2.2));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 38, 0.85], shadow: true });
}
