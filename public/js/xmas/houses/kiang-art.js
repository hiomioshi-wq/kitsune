// High-Steppe Cloud Pony art: spirited golden wild ponies with flowing manes, bright eyes & proud ears.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";
const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;
export default function art({ name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l") ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`) : "";
  const tail = wrap("bd-wag", p("M78 88Q98 92 100 110q-10 4 -14 -8Q82 96 76 92Z", a, EDGE));
  const mane = p("M52 36Q40 48 44 68l10 -6l2 -26Z", a, EDGE);
  const ears = both(p("M50 40L45 24l11 12Z", c, EDGE));
  const legs = both(ln("M50 96v14M47 110h6", a, 3.2));
  const body = wrap("bd-bob",
    halo + tail + legs +
    el(60, 86, 21, 18, c, EDGE) + el(60, 89, 13, 12, b, `opacity=".88"`) +
    mane + ears +
    el(60, 52, 16, 15, c, EDGE) + el(60, 59, 9.5, 7, b, `opacity=".92"`) +
    eye(52, 50, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    eye(68, 50, mood, { r: 2.9, fill: tier === "chase" ? "#ffd858" : INK }) +
    blush(45, 56, 75) +
    (mood === "sleepy" ? ln("M57 60h6", INK, 1.4) : ln("M56 59q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 34, 0.82], shadow: true });
}
