// Frostpine Lynx Lodge art: proud tufted-ear lynxes with fluffy cheek ruffs, spotted coats & bobtails.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const bobtail = wrap("bd-wag", el(82, 96, 8, 6.5, c, EDGE + ` transform="rotate(-18 82 96)"`) + dot(87, 94, 4.2, INK, `opacity=".75"`));
  const ears = both(
    p("M44 50L38 26l16 16Z", c, EDGE) +
    p("M44 46L41 32l9 10Z", "#f8c8d4", `opacity=".85"`) +
    p("M38 26l-3 -8l6 5Z", a, EDGE)
  );
  const ruff = both(p("M41 60L33 65l9 4l-6 5l11 0Z", b, EDGE));
  const paws = both(el(49, 108, 8.2, 4.6, b, EDGE));
  const spots = dot(52, 86, 2.2, a, `opacity=".5"`) + dot(68, 82, 2.4, a, `opacity=".5"`) + dot(62, 96, 2.1, a, `opacity=".45"`);
  const body = wrap("bd-breathe",
    halo + bobtail + paws +
    el(60, 86, 21, 24, c, EDGE) +
    el(60, 89, 13, 18, b, `opacity=".9"`) +
    spots + ears + ruff +
    el(60, 56, 20, 17, c, EDGE) +
    el(60, 61, 11.5, 9, b, `opacity=".9"`) +
    eye(51, 54, mood, { r: 3.1, fill: tier === "chase" ? a : "#38c8a8" }) +
    eye(69, 54, mood, { r: 3.1, fill: tier === "chase" ? a : "#38c8a8" }) +
    p("M57 59h6l-3 3.5Z", "#e88898") +
    blush(43, 61, 77) +
    (mood === "sleepy" ? ln("M56.5 64h7", INK, 1.4) : ln("M55.5 63.5q4.5 3.5 9 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.86], shadow: true });
}
