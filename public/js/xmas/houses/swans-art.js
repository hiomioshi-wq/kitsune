// Mirror Swan Lakehouse art: graceful arched-neck swans & ruffled wing plumes.
import { INK, el, dot, p, ln, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const crown = (tier === "l" || tier === "chase")
    ? p("M52 40l4 -8l4 6l4 -6l4 8Z", a, EDGE)
    : "";
  const body = wrap("bd-bob",
    p("M38 66q-14 -12 -6 -24q14 6 22 22Z", b, EDGE) +
    el(58, 75, 22, 13, c, EDGE) +
    p("M44 74q14 -8 28 -4q-8 10 -28 4Z", b, EDGE) +
    `<path d="M68 74q10 -12 4 -24q-3 -6 -10 -4" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M68 74q10 -12 4 -24q-3 -6 -10 -4" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` +
    el(60, 46, 8.5, 7, c, EDGE) +
    p("M54 45l-11 3l11 3Z", a, EDGE) +
    crown +
    eye(58, 45, mood, { r: 2 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 39, 0.8], shadow: false });
}
