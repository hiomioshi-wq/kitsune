// Misty Shoebill Marsh art: stately bowing shoebills with wide clog beaks & tufted crown plumes.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const legs = both(ln("M52 94v18M49 112h6", a, 2.8));
  const wings = both(wrap("bd-flap", p("M42 72Q24 78 28 96q12 6 20 -4Z", c, EDGE)));
  const crest = p("M60 32l-8 -10l6 4l4 -9l4 9l6 -4l-8 10Z", c, EDGE);
  const bill = p("M51 54Q60 51 69 54Q72 68 60 72Q48 68 51 54Z", a, EDGE) + p("M58 70l2 4l2 -4Z", INK);
  const body = wrap("bd-breathe",
    halo + legs + wings +
    el(60, 82, 20, 22, c, EDGE) +
    el(60, 85, 13, 16, b, `opacity=".9"`) +
    crest +
    el(60, 48, 17, 15, c, EDGE) +
    eye(50.5, 45, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4c848" }) +
    eye(69.5, 45, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4c848" }) +
    blush(44, 52, 76) +
    bill);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 32, 0.84], shadow: true });
}
