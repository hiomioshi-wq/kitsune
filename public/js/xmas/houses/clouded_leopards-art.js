// Clouded Leopard Canopy art: plush swirl-spotted cats with giant sweeping tails & soft round ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M76 92Q108 90 104 64q-2 -10 -12 -6q-8 4 -6 16q2 10 -12 16Z", c, EDGE) + el(95, 76, 4.5, 3, a, `opacity=".75"`));
  const ears = both(el(44, 44, 6.8, 6.2, c, EDGE) + el(44, 44.5, 3.6, 3.2, "#f0c0cc", `opacity=".85"`));
  const paws = both(el(49, 108, 8.2, 4.6, b, EDGE));
  const swirls = el(52, 84, 5.2, 3.6, a, `opacity=".65"`) + el(68, 88, 5.6, 3.8, a, `opacity=".65"`) + el(60, 96, 4.8, 3.2, a, `opacity=".6"`);
  const body = wrap("bd-breathe",
    halo + tail + paws +
    el(60, 86, 21, 22, c, EDGE) + swirls +
    ears +
    el(60, 56, 19, 16, c, EDGE) + el(60, 61, 10.5, 8, b, `opacity=".92"`) +
    eye(51, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#58c8a8" }) +
    eye(69, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#58c8a8" }) +
    p("M57 59h6l-3 3Z", "#e08898") + blush(43, 60, 77));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 39, 0.85], shadow: true });
}
