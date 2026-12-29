// Moss-Boom Kakapo Grove art: plump round emerald night-parrots with soft facial discs & stout beaks.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const wings = both(wrap("bd-flap", el(36, 82, 8.5, 16, c, EDGE + ` transform="rotate(14 36 82)"`)));
  const feet = both(ln("M51 102v8M47 110h8", a, 2.8));
  const body = wrap("bd-bob",
    halo + feet + wings +
    el(60, 82, 26, 24, c, EDGE) + el(60, 85, 16, 17, b, `opacity=".9"`) +
    el(60, 56, 20, 17, c, EDGE) + el(60, 59, 15, 12, b, `opacity=".78"`) +
    eye(51, 55, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(69, 55, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    p("M56 59h8l-4 7Z", a, EDGE) + blush(43, 62, 77));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.86], shadow: true });
}
