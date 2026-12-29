// Velvet Moon Moth Atrium art: fluffy silk moths with wide patterned wings & feathered antennae.
import { INK, el, dot, p, ln, both, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^mt_/, "");
  const hasTails = k === "luna" || k === "comet" || k === "celestial" || k === "aurora";
  const upperWing = both(p("M58 60C40 42 18 46 22 64c4 12 24 10 36 2Z", c, EDGE));
  const lowerWing = both(p("M58 68C44 64 30 74 36 86c8 8 18 -2 22 -14Z", b, EDGE));
  const tails = hasTails ? both(p("M42 82q-4 14 -10 18q6 -2 12 -14Z", c, EDGE)) : "";
  const spots = both(dot(36, 59, 4.2, a, EDGE) + dot(36, 59, 1.8, "#fff"));
  const antennae = both(ln("M56 49q-8 -10 -14 -8", a, 2.4) + ln("M54 46l-4 -3M50 43l-4 -3", a, 1.3));
  const body = wrap("bd-bob",
    tails + upperWing + lowerWing + spots + antennae +
    el(60, 68, 9, 16, b, EDGE) +
    el(60, 56, 10.5, 9, b, EDGE) +
    eye(56, 55, mood, { r: 2.3 }) + eye(64, 55, mood, { r: 2.3 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 65], cap: [60, 48, 0.78], shadow: false });
}
