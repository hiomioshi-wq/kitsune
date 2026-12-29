// Origami Crane Conservatory art: slender cranes, herons & crisp folded washi birds.
import { INK, el, dot, p, ln, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^crn_/, "");
  const isOrigami = k === "origami" || k === "celestial" || k === "gold" || k === "sakura";
  const crown = k === "redcrown" ? el(60, 39, 5, 3, a, EDGE)
    : k === "crowned" ? p("M52 40l-4 -9l7 6l5 -10l5 10l7 -6l-4 9Z", a, EDGE)
    : "";
  const beak = k === "shoebill"
    ? p("M66 47q14 -1 14 7q-2 4 -14 3Z", a, EDGE)
    : p("M66 45l17 3l-17 4Z", k === "ibis" ? c : "#e8a840", EDGE);
  const body = isOrigami
    ? wrap("bd-bob",
      p("M60 66L28 42l22 14Z", c, EDGE) +
      p("M60 66L92 42l-22 14Z", b, EDGE) +
      p("M44 68l16 -14l16 14l-16 16Z", c, EDGE) +
      p("M44 68l-14 -18l16 8Z", a, EDGE) +
      p("M72 60l10 -20l8 4l-12 20Z", c, EDGE) +
      p("M82 40l10 3l-8 4Z", a, EDGE) +
      dot(80, 42, 1.5, INK))
    : wrap("bd-bob",
      ln("M54 80v16M66 80v16", "#3a3a44", 2.2) +
      p("M46 68q-14 4 -18 14q12 2 22 -4Z", a, EDGE) +
      el(58, 70, 18, 12, c, EDGE) +
      el(56, 73, 12, 8, b) +
      p("M58 64q6 -12 3 -22", c, `stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"`) +
      p("M58 64q6 -12 3 -22", c, `stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"`) +
      el(61, 46, 8.5, 7, c, EDGE) +
      crown + beak +
      eye(63, 45, mood, { r: 2 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [61, 39, 0.8], shadow: true });
}
