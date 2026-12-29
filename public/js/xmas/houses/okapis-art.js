// Velvet Okapi Sanctuary art: graceful striped-leg okapis with large velvet ears & tiny ossicones.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const tail = wrap("bd-wag", p("M78 86Q94 92 92 104", c, `stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"`) + dot(92, 105, 3, a));
  const legs = both(
    `<rect x="47" y="88" width="7.5" height="22" rx="3.5" fill="${b}" ${EDGE}/>` +
    ln("M48 94h6M48 100h6M48 105h6", a, 2.2)
  );
  const ears = both(
    el(42, 36, 9.5, 5.5, c, EDGE + ` transform="rotate(-28 42 36)"`) +
    el(42.5, 36.5, 6, 3, "#f8c8d4", `opacity=".8" transform="rotate(-28 42.5 36.5)"`)
  );
  const horns = both(ln("M54 34v-8", a, 3) + dot(54, 25, 2.3, b, EDGE));
  const body = wrap("bd-breathe",
    halo + tail + legs +
    el(60, 82, 21, 15, c, EDGE) +
    el(60, 86, 14, 9, b, `opacity=".28"`) +
    p("M51 74L54 46h12l3 28Z", c, EDGE) +
    horns + ears +
    el(60, 44, 15.5, 13, c, EDGE) +
    el(60, 50, 9.5, 6.8, b, `opacity=".92"`) +
    eye(52.5, 42, mood, { r: 2.9, fill: tier === "chase" ? a : INK }) +
    eye(67.5, 42, mood, { r: 2.9, fill: tier === "chase" ? a : INK }) +
    el(60, 48.5, 2.8, 1.8, INK) +
    blush(46, 48, 74) +
    (mood === "sleepy" ? ln("M57 52h6", INK, 1.3) : ln("M56.5 51.5q3.5 3 7 0", INK, 1.3)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 62], cap: [60, 30, 0.8], shadow: true });
}
