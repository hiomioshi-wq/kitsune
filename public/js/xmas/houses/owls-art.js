// Moonlit Owlery & Barn-Owl Loft art: barn owls, snowy owls, saw-whets & spectacled owls.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ow_/, "");
  const isHorned = ["screech", "greathorned", "longeared", "astral"].includes(k);
  const tufts = isHorned ? both(p("M46 44l-6 -10l10 5Z", c, EDGE)) : "";
  const wings = wrap("bd-flap", both(p("M42 70q-14 8 -10 24q8 2 14 -10Z", c, EDGE)));
  const mask = k === "barn" || k === "pearl" || k === "gold"
    ? p("M60 66q-13 -4 -12 -14q6 -6 12 0q6 -6 12 0q1 10 -12 14Z", b, EDGE)
    : el(60, 56, 13, 10, b);
  const body = wrap("bd-bob",
    wings +
    el(60, 80, 17, 18, c, EDGE) +
    el(60, 82, 11, 13, b) +
    tufts +
    el(60, 55, 16, 14, c, EDGE) +
    mask +
    p("M57 57l3 5l3 -5Z", "#f0a838", EDGE) +
    eye(53, 54, mood, { r: 3.6 }) + eye(67, 54, mood, { r: 3.6 }) +
    blush(46, 61, 61) +
    ln("M54 97v6m12-6v6", "#f0a838", 2));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 39, 0.85] });
}