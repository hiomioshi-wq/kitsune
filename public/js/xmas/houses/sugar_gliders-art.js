// Starlight Sugar-Glider Loft art: big-eyed gliders with open silk wings & long fluffy striped tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 62, 40, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const tail = wrap("bd-wag", p("M60 94Q82 114 98 98q6 -8 -4 -12q-8 -2 -16 8Q70 100 60 90Z", c, EDGE) + p("M95 92l-6 4", a, `stroke-width="3"`));
  const wings = both(wrap("bd-flap", p("M46 66L20 56q-4 18 18 32l12 -4Z", c, EDGE) + p("M24 62q10 12 20 18", b, `opacity=".85"`)));
  const ears = both(el(44, 42, 7.5, 8.5, c, EDGE + ` transform="rotate(-18 44 42)"`) + el(44.5, 42.5, 4.2, 5.2, "#f8c8d4", `opacity=".88" transform="rotate(-18 44.5 42.5)"`));
  const stripe = ln("M60 40v34", a, 3.8, `opacity=".82"`);
  const body = wrap("bd-bob",
    halo + tail + wings + ears +
    el(60, 78, 17, 19, c, EDGE) +
    el(60, 82, 11, 13, b, `opacity=".92"`) +
    el(60, 56, 17, 15, c, EDGE) +
    stripe +
    eye(51, 56, mood, { r: 3.6, fill: tier === "chase" ? a : INK }) +
    eye(69, 56, mood, { r: 3.6, fill: tier === "chase" ? a : INK }) +
    el(60, 61, 2.5, 1.8, "#f098b4") +
    blush(43, 61, 77) +
    (mood === "sleepy" ? ln("M57 65h6", INK, 1.4) : ln("M56 64q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 71], cap: [60, 39, 0.84], shadow: false });
}
