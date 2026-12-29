// Sunburst Meerkat Manor art: tall alert standing meerkats with dark eye masks, banded backs & curled tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 56, 38, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const tail = wrap("bd-wag", p("M74 96Q94 94 96 72q1 -7 -5 -6q-2 16 -18 22Z", c, EDGE));
  const ears = both(el(46, 40, 5.5, 4.5, a, EDGE) + el(46, 40.5, 3, 2.2, c));
  const mask = both(el(52, 48, 6.2, 4.8, a, `opacity=".85"`));
  const paws = both(el(50, 74, 4.2, 5.8, c, EDGE));
  const feet = both(el(52, 110, 6.2, 3.6, c, EDGE));
  const stripes = ln("M47 84q13 4 26 0M46 92q14 4 28 0", a, 2.1, `opacity=".55"`);
  const body = wrap("bd-bob",
    halo + tail + feet +
    el(60, 86, 16, 26, c, EDGE) +
    el(60, 88, 10.5, 21, b, `opacity=".92"`) +
    stripes + paws +
    ears +
    el(60, 48, 15.5, 13.5, c, EDGE) +
    mask +
    el(60, 52, 8.5, 6.2, b, `opacity=".9"`) +
    eye(52.5, 48, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(67.5, 48, mood, { r: 2.8, fill: tier === "chase" ? "#ffd858" : INK }) +
    el(60, 51.5, 2.6, 1.9, a) +
    blush(45.5, 53, 74.5) +
    (mood === "sleepy" ? ln("M57 55h6", INK, 1.3) : ln("M56.5 54.5q3.5 3 7 0", INK, 1.3)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 64], cap: [60, 34, 0.86], shadow: true });
}
