// Cloud-Peak Manul Monastery art: gloriously round fluffy cats with low wide ears & bushy tails.
import { INK, el, dot, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", el(60, 106, 30, 8, c, EDGE) + el(68, 106, 14, 5, a, `opacity=".65"`));
  const ears = both(el(38, 52, 7.5, 5.5, c, EDGE + ` transform="rotate(-14 38 52)"`) + el(38, 52.5, 4, 2.8, "#f0c0cc", `opacity=".75"`));
  const body = wrap("bd-breathe",
    halo + tail + ears +
    el(60, 82, 31, 24, c, EDGE) + el(60, 87, 20, 15, b, `opacity=".88"`) +
    el(60, 60, 26, 18, c, EDGE) + el(60, 65, 13, 9, b, `opacity=".85"`) +
    eye(49, 57, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : "#d8c448" }) +
    eye(71, 57, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : "#d8c448" }) +
    el(60, 62, 3, 2.1, "#d88894") + blush(41, 64, 79) +
    ln("M54 67q6 -1.5 12 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 42, 0.88], shadow: true });
}
