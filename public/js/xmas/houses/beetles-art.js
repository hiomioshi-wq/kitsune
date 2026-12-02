// Jewel-Horn Beetle & Terrarium Conservatory art: stag beetles, scarabs, ducky isopods & moths.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2.5 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.5)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^bt_/, "");
  const isMoth = ["rosymaple", "luna", "morpho", "atlas"].includes(k);
  const isStag = ["rainbow", "hercules", "star"].includes(k);
  if (isMoth) {
    const wings = wrap("bd-flap", both(p("M48 64q-24 -18 -26 6q2 16 26 10Z", c, EDGE) + p("M48 76q-16 6 -12 20q10 2 14 -10Z", b, EDGE)));
    const body = wrap("bd-bob",
      wings +
      el(60, 74, 7, 16, b, EDGE) +
      el(60, 54, 9, 8, c, EDGE) +
      both(ln("M54 48q-6 -8 -10 -4", a, 2)) +
      eye(56, 53, mood, { r: 2.6 }) + eye(64, 53, mood, { r: 2.6 }) +
      blush(52, 57, 16));
    return frame({ name, size, tier, accent: a, stage, body, neck: [60, 62], cap: [60, 42, 0.8], shadow: false });
  }
  const legs = both(ln("M44 74l-8 -4m8 12l-9 2m9 8l-7 7", INK, 2));
  const horns = isStag ? both(p("M52 46q-8 -14 -2 -18q4 4 6 15Z", a, EDGE)) : both(ln("M54 48l-6 -7", INK, 1.8));
  const spots = k === "ladybug" ? dots([[50, 72], [70, 72], [52, 86], [68, 86], [60, 78]], 2.6, a) : "";
  const body = wrap("bd-bob",
    legs + horns +
    el(60, 78, 19, 19, c, EDGE) +
    ln("M60 60v36", INK, 1.5) +
    spots +
    el(60, 55, 13, 10, k === "isopod" ? b : c, EDGE) +
    eye(54, 54, mood, { r: 2.8 }) + eye(66, 54, mood, { r: 2.8 }) +
    blush(48, 59, 24) + smile(60, 59, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 64], cap: [60, 40, 0.82] });
}