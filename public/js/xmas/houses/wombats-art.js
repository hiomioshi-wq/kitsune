// Mossy Wombat Hollow art: wonderfully round potato-shaped burrowers with big noses & tiny round ears.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const ears = both(el(43, 48, 6.2, 5.8, c, EDGE) + el(43.5, 48.5, 3.2, 3, "#f0c0cc", `opacity=".8"`));
  const paws = both(el(48, 108, 8.2, 4.8, a, EDGE));
  const body = wrap("bd-breathe",
    halo + paws + ears +
    el(60, 82, 29, 27, c, EDGE) + el(60, 88, 19, 17, b, `opacity=".88"`) +
    el(60, 60, 23, 18, c, EDGE) +
    eye(49.5, 58, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(70.5, 58, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 64, 7.2, 5.2, a, EDGE) +
    blush(42, 62, 78) +
    (mood === "sleepy" ? ln("M57 71h6", INK, 1.4) : ln("M56 70q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 42, 0.88], shadow: true });
}
