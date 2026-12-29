// Alpine Pika Terrace art: tiny round bunny-cousin puffballs with big round ears & rosy cheeks.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const ears = both(el(44, 46, 9, 9, c, EDGE) + el(44, 46.5, 5.2, 5.2, "#f8c0d4", `opacity=".85"`));
  const paws = both(el(50, 108, 6.5, 3.8, b, EDGE));
  const body = wrap("bd-bob",
    halo + paws + ears +
    el(60, 82, 24, 24, c, EDGE) + el(60, 86, 15, 16, b, `opacity=".92"`) +
    el(60, 62, 21, 18, c, EDGE) +
    eye(50, 60, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(70, 60, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 65, 2.8, 2, "#e888a0") + blush(42, 66, 78) +
    (mood === "sleepy" ? ln("M57 69h6", INK, 1.4) : ln("M56 68q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 44, 0.86], shadow: true });
}
