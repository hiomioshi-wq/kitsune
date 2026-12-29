// Moon-Drift Snowy Owl Belfry art: serene round winter owls with wide wings & bright golden eyes.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const wings = both(wrap("bd-flap", p("M40 72Q20 78 24 98q12 4 20 -6Z", c, EDGE)));
  const feet = both(ln("M52 104v6M49 110h6", a, 2.8));
  const body = wrap("bd-bob",
    halo + feet + wings +
    el(60, 82, 23, 24, c, EDGE) + el(60, 86, 15, 17, b, `opacity=".92"`) +
    el(60, 54, 19, 16, c, EDGE) + el(60, 57, 14, 11, b, `opacity=".85"`) +
    eye(51, 54, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : a }) +
    eye(69, 54, mood, { r: 3.2, fill: tier === "chase" ? "#ffd858" : a }) +
    p("M57 58h6l-3 5Z", INK) + blush(43, 60, 77));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.85], shadow: false });
}
