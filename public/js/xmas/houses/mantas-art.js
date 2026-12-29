// Starlight Manta Lagoon art: graceful wide-winged manta & eagle rays with sweeping tails.
import { INK, el, dot, p, ln, both, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^mn_/, "");
  const isManta = k === "classic" || k === "giant" || k === "devil" || k === "ink" || k === "opal" || k === "lantern" || k === "sakura" || k === "gold" || k === "celestial" || k === "aurora";
  const horns = isManta ? both(p("M52 50q-6 -10 -10 -4q2 6 8 8Z", c, EDGE)) : "";
  const spots = k === "eagle" || k === "blue" || k === "celestial"
    ? both(dot(38, 62, 2.5, a) + dot(46, 68, 2.2, a) + dot(32, 66, 2, a))
    : "";
  const body = wrap("bd-bob",
    p("M60 76q2 18 -6 24", c, `stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"`) +
    p("M60 76q2 18 -6 24", c, `stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"`) +
    horns +
    p("M60 44C42 46 20 58 18 68c16 2 28 8 42 14c14 -6 26 -12 42 -14c-2 -10 -24 -22 -42 -24Z", c, EDGE) +
    el(60, 64, 15, 13, b) +
    spots +
    eye(50, 58, mood, { r: 2.3 }) + eye(70, 58, mood, { r: 2.3 }) +
    ln("M55 64q5 2.5 10 0", INK, 1.4));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 44, 0.8], shadow: false });
}
