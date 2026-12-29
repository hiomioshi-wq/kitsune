// Gilded Sable Ridge art: proud velvet antelopes with dramatic swept crescent horns.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const horns = both(p("M52 40Q36 16 26 26Q40 24 49 44Z", a, EDGE));
  const ears = both(el(44, 46, 6.5, 4.2, c, EDGE + ` transform="rotate(-24 44 46)"`));
  const legs = both(ln("M51 96v14M48 110h6", a, 3));
  const body = wrap("bd-breathe",
    halo + legs +
    el(60, 86, 20, 19, c, EDGE) + el(60, 89, 12, 13, b, `opacity=".9"`) +
    horns + ears +
    el(60, 54, 16, 15, c, EDGE) + el(60, 60, 10, 8, b, `opacity=".92"`) +
    eye(52, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(45, 58, 75) +
    (mood === "sleepy" ? ln("M57 62h6", INK, 1.4) : ln("M56 61q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 36, 0.8], shadow: true });
}
