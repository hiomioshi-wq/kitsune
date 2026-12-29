// Fernlight Kiwi Glade art: round egg-shaped feathered kiwis with long delicate beaks & stout legs.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const legs = both(ln("M51 96v14M47 110h8", a, 2.8));
  const bill = p("M60 66L62 92Q60 95 58 92Z", a, EDGE);
  const body = wrap("bd-bob",
    halo + legs +
    el(60, 74, 27, 25, c, EDGE) + el(60, 78, 17, 17, b, `opacity=".88"`) +
    eye(49, 64, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(71, 64, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(41, 68, 79) + bill);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 78], cap: [60, 48, 0.86], shadow: true });
}
