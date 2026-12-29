// Jade Qilin Shrine art: benevolent antlered unicorn-dragons with cloud manes & glowing horns.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const antlers = both(ln("M51 38L44 22M47 30l-7 -4", a, 2.8) + dot(44, 21, 2.2, "#fff"));
  const tail = wrap("bd-wag", p("M76 88Q98 84 98 66q-8 2 -12 10Q80 86 74 86Z", a, EDGE));
  const hooves = both(el(50, 108, 6.2, 4, a, EDGE));
  const body = wrap("bd-bob",
    halo + tail + hooves +
    el(60, 86, 20, 19, c, EDGE) + el(60, 89, 12, 13, b, `opacity=".9"`) +
    antlers +
    el(60, 54, 17, 15, c, EDGE) + el(60, 60, 10, 7.5, b, `opacity=".92"`) +
    eye(51.5, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68.5, 52, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(44, 58, 76) +
    (mood === "sleepy" ? ln("M57 62h6", INK, 1.4) : ln("M56 61q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 36, 0.82], shadow: false });
}
