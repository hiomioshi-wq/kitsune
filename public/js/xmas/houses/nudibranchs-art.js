// Prism Nudibranch Lagoon art: charming ribboned sea slugs with ruffled skirts, ear-horns & glowing cerata.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 68, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const horns = both(p("M48 56L40 34q4 -4 8 2l5 16Z", a, EDGE) + dot(43, 37, 2.2, "#fff", `opacity=".75"`));
  const frills = both(
    wrap("bd-flap",
      p("M38 76Q20 66 22 84q2 12 18 8Z", a, EDGE) +
      p("M34 86Q22 88 26 98q4 8 16 2Z", b, EDGE)
    )
  );
  const tail = wrap("bd-wag", p("M78 88Q98 86 102 74q-4 18 -20 24Z", c, EDGE));
  const dots = dot(52, 74, 2.5, a) + dot(68, 72, 2.8, "#fff", `opacity=".85"`) + dot(60, 86, 2.2, a) + dot(48, 86, 2.1, "#fff", `opacity=".75"`) + dot(72, 84, 2.3, a);
  const body = wrap("bd-bob",
    halo + frills + tail + horns +
    el(60, 82, 26, 17, c, EDGE) +
    el(60, 86, 19, 10, b, `opacity=".88"`) +
    dots +
    el(60, 64, 19, 14, c, EDGE) +
    eye(52, 63, mood, { r: 2.9, fill: tier === "chase" ? a : INK }) +
    eye(68, 63, mood, { r: 2.9, fill: tier === "chase" ? a : INK }) +
    blush(45, 67, 75) +
    (mood === "sleepy" ? ln("M57 68h6", INK, 1.4) : ln("M56.5 67.5q3.5 3 7 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 48, 0.82], shadow: false });
}
