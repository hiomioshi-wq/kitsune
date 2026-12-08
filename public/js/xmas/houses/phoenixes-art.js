// Sunspire Phoenix & Griffin Aerie art: phoenixes, teacup griffins & pegasi.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^px_/, "");
  const isQuad = k === "griffin" || k === "pegasus" || k === "hippogriff" || k === "snowgriff" || k === "kirin";
  const wings = wrap("bd-flap", both(p("M48 68q-26 -14 -24 6q2 12 22 6Z", c, EDGE)));
  const crest = isQuad
    ? both(p("M50 48l-4 -10l9 6Z", c, EDGE))
    : p("M54 47l3 -11l5 7l5 -8l2 12Z", a, EDGE);
  const tail = wrap("bd-wag", p("M54 88q-8 12 0 18q6 -4 6 -12q6 8 12 10q2 -8 -6 -16Z", a, EDGE));
  const beak = p("M56 64l4 6l4 -6Z", a, EDGE);
  const body = wrap("bd-bob",
    tail + wings + crest +
    el(60, 74, 16, 15, c, EDGE) +
    el(60, 77, 10, 10, b) +
    el(60, 58, 13, 12, c, EDGE) +
    eye(54, 57, mood, { r: 3 }) + eye(66, 57, mood, { r: 3 }) +
    blush(49, 62, 60) + beak);
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 42, 0.85], shadow: false });
}
