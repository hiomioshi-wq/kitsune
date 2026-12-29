// Crystal Sea-Angel Grotto art: glowing translucent polar sprites with butterfly wings & rosy hearts.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const wings = both(wrap("bd-flap", p("M46 66C18 46 14 66 24 80c8 10 18 4 24 -4Z", b, EDGE + ` opacity=".88"`)));
  const horns = both(p("M52 40L48 28l8 8Z", c, EDGE));
  const body = wrap("bd-bob",
    halo + wings + horns +
    p("M44 58Q60 36 76 58Q82 90 60 112Q38 90 44 58Z", c, EDGE + ` opacity=".9"`) +
    dot(60, 76, 8, a, `opacity=".78"`) +
    dot(60, 76, 4, "#fff", `opacity=".6"`) +
    eye(52, 54, mood, { r: 2.7, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 54, mood, { r: 2.7, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(45, 59, 75));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 36, 0.8], shadow: false });
}
