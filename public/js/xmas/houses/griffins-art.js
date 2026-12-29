// Brass Feather Aerie art: proud winged griffins & gentle hippogriffs with ruffled crests.
import { INK, el, dot, p, ln, both, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const wings = both(p("M44 68C28 54 18 44 22 64c4 12 16 14 24 12Z", a, EDGE) + ln("M28 60l14 4", b, 1.3));
  const tufts = both(p("M46 48L38 35l12 9Z", c, EDGE));
  const tail = `<path d="M76 80q14 0 14 -14" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` +
    dot(90, 65, 4.2, a, EDGE);
  const body = wrap("bd-bob",
    wings + tail + tufts +
    el(60, 77, 20, 15, c, EDGE) +
    el(60, 73, 15, 11, b) +
    el(60, 58, 17, 14, b, EDGE) +
    p("M55 60l5 8l5 -8Z", "#f0b848", EDGE) +
    eye(51, 55, mood, { r: 2.6 }) + eye(69, 55, mood, { r: 2.6 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 73], cap: [60, 44, 0.84], shadow: true });
}
