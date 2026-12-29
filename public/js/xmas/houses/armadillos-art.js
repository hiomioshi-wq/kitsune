// Terracotta Armadillo Terrace art: cute plated rollers with curved shell bands & big ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const ears = both(el(44, 46, 5.2, 8, b, EDGE + ` transform="rotate(-18 44 46)"`));
  const paws = both(el(50, 108, 6.5, 4, a, EDGE));
  const bands = ln("M38 78q22 -8 44 0M36 88q24 -8 48 0", a, 2.5);
  const body = wrap("bd-bob",
    halo + paws + ears +
    el(60, 84, 26, 22, c, EDGE) + bands +
    el(60, 56, 17, 14, b, EDGE) + p("M52 58Q60 68 68 58Z", c, EDGE) +
    eye(52, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(45, 59, 75));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 42, 0.84], shadow: true });
}
