// Glacier Tusk Cove art: round smiling narwhals & belugas with signature spiral tusks.
import { INK, el, dot, p, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^nw_/, "");
  const isBeluga = k === "beluga" || k === "aurora";
  const isOrca = k === "orca";
  const tusk = (isBeluga || isOrca || k === "pilot" || k === "bowhead" || k === "porpoise" || k === "right")
    ? ""
    : p("M60 44L56 18l8 26Z", a, EDGE) + ln("M57 26l4 2M57 32l5 2M57 38l5 2", INK, 1.1);
  const patch = isOrca ? el(70, 56, 5, 3, b) : "";
  const body = wrap("bd-bob",
    tusk +
    p("M60 88L46 98q14 -4 28 0Z", c, EDGE) +
    p("M38 68l-10 8q8 4 14 -2Z", c, EDGE) +
    p("M82 68l10 8q-8 4 -14 -2Z", c, EDGE) +
    el(60, 65, 24, 21, c, EDGE) +
    el(60, 72, 16, 12, b) +
    patch +
    eye(50, 61, mood, { r: 2.6 }) + eye(70, 61, mood, { r: 2.6 }) +
    blush(45, 66, 60) +
    ln("M56 67q4 3 8 0", INK, 1.5));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 76], cap: [60, 44, 0.8], shadow: false });
}
