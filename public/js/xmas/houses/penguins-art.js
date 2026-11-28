// Frostfloe Penguinarium art: penguins, puffins, seals, sea otters, beluga & narwhal calves.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^pg_/, "");

  if (["harpseal", "ribbonseal", "seaotter", "beluga", "narwhal"].includes(k)) {
    const isWhale = k === "beluga" || k === "narwhal";
    const tail = wrap("bd-wag", p("M74 96Q104 94 108 78Q108 98 92 108Z", c, EDGE));
    const tusk = k === "narwhal" ? p("M58 46L60 14L63 46Z", a, EDGE) : "";
    const bands = k === "ribbonseal" ? ln("M44 82q16 6 32 0M44 96q16 6 32 0", b, 3.5) : "";
    const body = wrap("bd-breathe",
      tail +
      el(60, 86, 22, 24, c, EDGE) +
      (isWhale ? "" : el(60, 90, 14, 16, b)) +
      bands +
      both(p("M39 92Q26 98 30 108Q40 108 44 98Z", c, EDGE)));
    const head = wrap("bd-bob",
      tusk +
      el(60, 56, 20, 17, c, EDGE) +
      (k === "seaotter" ? el(60, 60, 13, 10, b) : "") +
      dot(60, 57, 3.2, "#1c1a20") +
      eye(50, 52, mood, { r: 4 }) + eye(70, 52, mood, { r: 4 }) +
      blush(41, 79, 59) + smile(60, 63, mood));
    return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 72, 14], cap: [60, 36, 0.85] });
  }

  // Penguins & Puffins
  const isPuffin = k === "puffin" || k === "aurora_puffin";
  const hasCrest = k === "rockhopper" || k === "macaroni";
  const flippers = wrap("bd-flap", both(p("M38 74Q24 88 30 104Q40 100 42 82Z", c, EDGE)));
  const feet = el(48, 114, 8, 4, isPuffin ? a : "#ff9828", EDGE) + el(72, 114, 8, 4, isPuffin ? a : "#ff9828", EDGE);
  const body = wrap("bd-breathe",
    feet + flippers +
    el(60, 86, 22, 27, c, EDGE) +
    el(60, 90, 15, 21, b) +
    (k === "king" || k === "goldking" ? p("M45 68Q60 78 75 68Q68 82 60 80Q52 82 45 68Z", a) : ""));

  const crest = hasCrest ? both(p("M44 42Q32 28 36 44Z", a, EDGE)) : "";
  const beak = isPuffin
    ? p("M54 58L60 66L66 58Z", a, EDGE) + p("M55 58L65 58L63 54L57 54Z", "#ffd838", EDGE)
    : p("M55 56L60 64L65 56Z", k === "gentoo" ? a : "#ff9a24", EDGE);
  const strap = k === "chinstrap" ? ln("M44 58q16 10 32 0", a, 2) : "";

  const head = wrap("bd-bob",
    crest +
    el(60, 50, 20, 18, c, EDGE) +
    el(60, 53, 14, 13, k === "emperor" ? "#ffffff" : b) +
    (k === "emperor" ? el(60, 48, 10, 9, c) : "") +
    strap + beak +
    eye(50, 49, mood, { r: 3.7 }) + eye(70, 49, mood, { r: 3.7 }) +
    blush(42, 78, 55));

  const sigCss = act === "signature"
    ? `.bd-s-pg{animation:pgWaddle .8s ease-in-out infinite}@keyframes pgWaddle{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: body + head,
    neck: [60, 68, 14],
    cap: [60, 30, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-pg" : "",
  });
}
