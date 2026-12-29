// Dreamweaver Tapir Cove art: plump two-tone tapirs with adorable drooping noses & round ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const ears = both(el(44, 46, 6.2, 5.8, c, EDGE) + dot(43, 42, 2.2, b));
  const legs = both(el(49, 108, 7.2, 5.2, c, EDGE));
  const snout = p("M53 60Q60 56 67 60Q69 72 60 75Q51 72 53 60Z", c, EDGE) + el(60, 72, 3.8, 2.2, a);
  const body = wrap("bd-breathe",
    halo + legs + ears +
    el(60, 84, 27, 24, c, EDGE) +
    el(60, 84, 18, 21, b, `opacity=".92"`) +
    el(60, 56, 20, 17, c, EDGE) +
    eye(50, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(70, 54, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(43, 61, 77) + snout);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.85], shadow: true });
}
