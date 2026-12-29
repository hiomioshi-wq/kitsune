// Paper Lantern Spirit Nook art: cute floating sheet ghosts, soot sprites & glowing wisps.
import { INK, el, dot, p, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const isSoot = id === "ghs_soot";
  const crown = id === "ghs_pumpkin"
    ? p("M58 43q2 -9 9 -8q-3 7 -9 8Z", a, EDGE)
    : (tier === "l" || tier === "chase")
    ? `<circle cx="60" cy="40" r="3" fill="${a}"/>` + ln("M44 46q16 -14 32 0", a, 1.8)
    : "";
  const body = isSoot
    ? wrap("bd-bob",
      el(60, 66, 22, 20, c, EDGE) +
      dot(38, 60, 5, c) + dot(82, 60, 5, c) + dot(46, 46, 5, c) + dot(74, 46, 5, c) +
      dot(52, 64, 5.5, "#fff") + dot(68, 64, 5.5, "#fff") +
      dot(52, 64, 2.5, INK) + dot(68, 64, 2.5, INK) +
      blush(45, 72, 60))
    : wrap("bd-bob",
      crown +
      p("M38 78c0 -24 8 -36 22 -36s22 12 22 36c-4 6 -10 0 -14 6c-4 6 -12 0 -16 0c-4 0 -10 6 -14 -6Z", c, EDGE) +
      el(42, 68, 5, 4, c, EDGE) + el(78, 68, 5, 4, c, EDGE) +
      el(60, 68, 13, 12, b, `opacity=".35"`) +
      eye(52, 60, mood, { r: 2.8 }) + eye(68, 60, mood, { r: 2.8 }) +
      blush(46, 66, 60) +
      (mood === "sleepy" ? ln("M57 68h6", INK, 1.4) : ln("M56 67q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 42, 0.85], shadow: false });
}
