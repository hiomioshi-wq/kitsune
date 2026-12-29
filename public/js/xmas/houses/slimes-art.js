// Mochi Dew Terrarium art: squishy translucent mochi & jelly slimes with glossy highlights.
import { INK, el, dot, p, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^slm_/, "");
  const core = k === "boba"
    ? dot(50, 77, 3.6, a) + dot(60, 79, 3.8, a) + dot(70, 76, 3.5, a)
    : k === "sakura"
    ? el(60, 72, 6, 4, a) + el(60, 72, 4, 6, a)
    : k === "celestial"
    ? dot(49, 75, 2.2, a) + dot(64, 79, 1.8, "#fff") + dot(72, 71, 2.5, a)
    : "";
  const topper = k === "yuzu"
    ? p("M60 44q6 -9 14 -6q-4 7 -14 6Z", a, EDGE)
    : k === "cocoa"
    ? p("M52 40h16v8h-16Z", b, EDGE)
    : k === "gold"
    ? p("M42 52q18 -10 36 0q-6 6 -18 4q-12 2 -18 -4Z", a, EDGE)
    : "";
  const body = wrap("bd-bob",
    p("M32 76C32 52 44 43 60 43s28 9 28 33c0 10 -12 14 -28 14S32 86 32 76Z", c, EDGE) +
    p("M38 78C38 64 48 56 60 56s22 8 22 22c0 6 -10 9 -22 9s-22 -3 -22 -9Z", b, `opacity=".42"`) +
    core + topper +
    el(45, 56, 6, 3.4, "#fff", `opacity=".78" transform="rotate(-24 45 56)"`) +
    dot(41, 63, 2, "#fff", `opacity=".65"`) +
    eye(50, 66, mood, { r: 2.8 }) + eye(70, 66, mood, { r: 2.8 }) +
    blush(44, 71, 60) +
    (mood === "sleepy" ? ln("M57 71h6", INK, 1.5) : ln("M56 70q4 3 8 0", INK, 1.5)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 78], cap: [60, 44, 0.85], shadow: true });
}
