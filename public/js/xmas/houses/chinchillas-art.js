// Cloudpuff Chinchilla Lounge art: plump velvety puffballs with huge round ears & swirling fluffy tails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 66, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const tail = wrap("bd-wag", p("M78 96Q102 88 100 66q-1 -12 -11 -10q-10 2 -6 14q4 14 -9 20Z", c, EDGE) + p("M91 74q4 -6 2 -11", b, `opacity=".75"`));
  const ears = both(el(42, 42, 11.5, 13.5, c, EDGE + ` transform="rotate(-18 42 42)"`) + el(42.5, 43, 7, 9, "#f8c8d8", `opacity=".82" transform="rotate(-18 42.5 43)"`));
  const feet = both(el(49, 108, 7, 4.2, b, EDGE));
  const paws = both(el(50, 82, 4.5, 4, b, EDGE));
  const body = wrap("bd-bob",
    halo + tail + feet +
    ears +
    el(60, 84, 24, 25, c, EDGE) +
    el(60, 89, 16, 17, b, `opacity=".9"`) +
    paws +
    el(60, 62, 22, 19, c, EDGE) +
    el(60, 67, 13, 10, b, `opacity=".55"`) +
    eye(50, 60, mood, { r: 3.2, fill: tier === "chase" ? a : INK }) +
    eye(70, 60, mood, { r: 3.2, fill: tier === "chase" ? a : INK }) +
    el(60, 65, 2.8, 2, "#f098b4") +
    blush(43, 66, 77) +
    ln("M39 65l-10 -2M39 68l-10 2M81 65l10 -2M81 68l10 2", INK, 1.1, `opacity=".45"`) +
    (mood === "sleepy" ? ln("M57 69h6", INK, 1.4) : ln("M56 68q4 3.5 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 79], cap: [60, 44, 0.88], shadow: true });
}
