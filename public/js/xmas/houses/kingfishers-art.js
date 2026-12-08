// Azure Kingfisher & Dove River-Perch art: kingfishers, kookaburras & doves.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^kf_/, "");
  const isDove = k === "diamond" || k === "turtle" || k === "emerald" || k === "bleeding" || k === "sakuradove";
  const crest = isDove ? "" : p("M55 40q5 -10 12 -4q-4 7 -12 4Z", c, EDGE);
  const ribbons = k === "paradise" || k === "aurora" ? both(ln("M54 90q-4 14 -10 18", b, 2.4)) : "";
  const wings = wrap("bd-flap", both(p("M44 74q-13 -8 -8 -20q10 2 13 15Z", c, EDGE)));
  const beak = isDove
    ? p("M57 59l3 -3l3 3l-3 4Z", a, EDGE)
    : p("M56 58l4 -3l4 3l-4 8Z", INK, EDGE);
  const body = wrap("bd-bob",
    ribbons + wings +
    el(60, 77, 16, 15, c, EDGE) +
    el(60, 79, 10.5, 11, b) +
    el(60, 56, 13.5, 12, c, EDGE) +
    crest +
    eye(54, 54, mood, { r: 2.8 }) + eye(66, 54, mood, { r: 2.8 }) +
    blush(49, 59, 60) + beak + smile(60, 64, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 67], cap: [60, 42, 0.85], shadow: false });
}
