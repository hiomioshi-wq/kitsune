// Lantern Mandarin Pond art: jewel-painted ducks with flared orange wing sails & sleek crests.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const sails = both(wrap("bd-flap", p("M38 78L24 56l18 14Z", c, EDGE)));
  const crest = p("M60 38Q72 34 78 44l-14 4Z", a, EDGE);
  const body = wrap("bd-bob",
    halo + sails +
    el(60, 84, 24, 18, c, EDGE) + el(60, 88, 16, 11, b, `opacity=".9"`) +
    crest +
    el(60, 54, 17, 15, a, EDGE) + el(60, 58, 11, 9, b, `opacity=".88"`) +
    eye(52, 52, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 52, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    p("M56 58h8l-4 7Z", "#f48848", EDGE) + blush(44, 59, 76));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.82], shadow: false });
}
