// Twilight Belfry & Nocturne art: bats, flying foxes, owls, kiwis & kakapos.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^bt_/, "");

  if (["kiwi", "white_kiwi", "kakapo", "frogmouth", "sawwhet", "moonowl"].includes(k)) {
    const isKiwi = k === "kiwi" || k === "white_kiwi";
    const wings = isKiwi ? "" : wrap("bd-flap", both(p("M38 74Q22 86 30 104Q40 100 42 82Z", c, EDGE)));
    const body = wrap("bd-breathe",
      wings +
      el(60, 86, 23, 25, c, EDGE) +
      el(60, 90, 15, 17, b) +
      el(49, 112, 6, 4, "#d89848", EDGE) + el(71, 112, 6, 4, "#d89848", EDGE));
    const beak = isKiwi
      ? p("M58 60L60 88L62 60Z", a, EDGE)
      : p("M56 56L60 63L64 56Z", "#e8a838", EDGE);
    const face = k === "moonowl" || k === "sawwhet"
      ? both(dot(50, 50, 8.5, b, EDGE))
      : "";
    const head = wrap("bd-bob",
      el(60, 52, 20, 18, c, EDGE) + face + beak +
      eye(50, 50, mood, { r: 3.9, iris: k === "sawwhet" || k === "kakapo" ? a : undefined }) +
      eye(70, 50, mood, { r: 3.9, iris: k === "sawwhet" || k === "kakapo" ? a : undefined }) +
      blush(41, 79, 57));
    return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 70, 13], cap: [60, 32, 0.82] });
  }

  // Bats & Flying Foxes
  const wings = wrap("bd-flap",
    both(p("M40 72Q10 50 14 90Q24 98 32 88Q36 96 42 88Z", k === "woolly" ? c : a, EDGE)));
  const ears = both(p("M40 44L34 22L50 38Z", k === "honduran" ? a : c, EDGE) + p("M41 42L37 28L47 38Z", b));
  const body = wrap("bd-breathe",
    wings +
    el(60, 86, 17, 21, c, EDGE) +
    el(60, 88, 11, 15, b) +
    el(51, 108, 4.5, 4, a, EDGE) + el(69, 108, 4.5, 4, a, EDGE));
  const nose = k === "honduran" || k === "bumblebee"
    ? p("M56 58L60 51L64 58Z", k === "honduran" ? a : "#ff98a8", EDGE)
    : dot(60, 56, 3.2, "#241a1c");
  const head = wrap("bd-bob",
    ears +
    el(60, 52, 20, 17, c, EDGE) +
    (k === "spectacled" ? both(dot(50, 50, 7, a)) : "") +
    nose +
    eye(50, 50, mood, { r: 3.9 }) + eye(70, 50, mood, { r: 3.9 }) +
    blush(41, 79, 57) + smile(60, 61, mood));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 68, 12], cap: [60, 34, 0.82] });
}
