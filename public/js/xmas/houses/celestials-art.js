// Astral Starbeast Observatory art: cosmic starbeasts with orbiting halos, rings & star wings.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "e" || tier === "l" || tier === "chase")
    ? `<ellipse cx="60" cy="60" rx="34" ry="11" fill="none" stroke="${a}" stroke-width="2" transform="rotate(-16 60 60)" opacity=".88"/>`
    : "";
  const wings = both(p("M44 64C26 50 18 58 26 74c8 10 18 6 22 0Z", a, EDGE) + dot(30, 65, 2.2, "#fff"));
  const stars = dot(26, 40, 2.6, a) + dot(94, 44, 2.2, "#fff") + dot(86, 28, 2.8, a);
  const ears = both(p("M46 50L40 32l14 12Z", c, EDGE) + dot(43, 38, 1.8, a));
  const body = wrap("bd-bob",
    halo + stars + wings + ears +
    el(60, 72, 18, 16, c, EDGE) +
    el(60, 74, 12, 10, b, `opacity=".78"`) +
    el(60, 56, 15, 13, c, EDGE) +
    dot(60, 44, 3.6, a, EDGE) +
    dot(60, 44, 1.5, "#fff") +
    eye(53, 55, mood, { r: 2.6, fill: tier === "chase" ? a : INK }) +
    eye(67, 55, mood, { r: 2.6, fill: tier === "chase" ? a : INK }) +
    blush(48, 60, 60) +
    (mood === "sleepy" ? ln("M57 61h6", INK, 1.4) : ln("M56 60q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 40, 0.85], shadow: false });
}
