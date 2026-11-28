// Starlight Stable & Cloud Paddock art: teacup unicorns, pegasi, alicorns, hippogriffs & starlight steeds.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^un_/, "");
  const hasWings = ["pegasus", "comet", "hippogriff", "frostalicorn", "whisper", "aurora", "prismalicorn", "ninestar"].includes(k);
  const hasHorn = !["pegasus", "comet", "hippogriff", "whisper"].includes(k);

  const wings = hasWings
    ? wrap("bd-flap", both(p("M42 74Q12 52 18 82Q28 92 42 84Z", b, EDGE)))
    : "";

  const tail = wrap("bd-wag",
    p("M72 96Q102 88 106 60Q114 78 96 102Q80 112 68 106Z", a, EDGE));

  const body = wrap("bd-breathe",
    el(60, 92, 19, 22, c, EDGE) +
    el(60, 95, 12, 15, b) +
    (k === "starmane" || k === "ninestar" ? dots([[52, 86], [68, 92], [58, 102]], 2.2, a) : "") +
    el(49, 112, 6, 4.5, a, EDGE) + el(71, 112, 6, 4.5, a, EDGE));

  const ears = both(p("M41 44L36 28L49 40Z", c, EDGE));
  const horn = hasHorn ? p("M57 38L60 15L63 38Z", a, EDGE) : "";
  const mane = p("M46 38Q60 28 74 38Q68 46 60 44Q52 46 46 38Z", a, EDGE);

  const head = wrap("bd-bob",
    ears + horn +
    el(60, 54, 20, 18, c, EDGE) +
    mane +
    el(60, 62, 12, 8, b) +
    (k === "hippogriff" ? p("M56 58L60 66L64 58Z", "#e8a838", EDGE) : "") +
    eye(50, 52, mood, { r: 3.9 }) + eye(70, 52, mood, { r: 3.9 }) +
    blush(41, 79, 58) + smile(60, 64, mood));

  const sigCss = act === "signature"
    ? `.bd-s-un{animation:unFloat 1.2s ease-in-out infinite}@keyframes unFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: wings + tail + body + head,
    neck: [60, 72, 13],
    cap: [60, 32, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-un" : "",
  });
}
