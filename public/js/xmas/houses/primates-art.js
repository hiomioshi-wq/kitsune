// Canopy Treetop Troop art: lemurs, tamarins, marmosets, tarsiers, lorises & capuchins.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^pr_/, "");
  const isLemur = ["ringtail", "redruffed", "ayeaye", "albino_lemur"].includes(k);
  const isTarsier = ["tarsier", "bushbaby", "slowloris"].includes(k);
  const isTam = ["goldenlion", "cottontop", "emperor_tam", "pygmy"].includes(k);

  const tail = isLemur
    ? wrap("bd-wag", ln("M70 100Q104 94 104 42", c, 7) + (k === "ringtail" ? ln("M84 96l5 -6M94 84l6 -5M101 70l6 -4M104 56l6 -3", a, 4) : ""))
    : k === "spider" || k === "squirrel" || k === "capuchin"
    ? wrap("bd-wag", p("M70 98Q102 96 106 60Q104 50 96 56Q98 84 68 104Z", c, EDGE))
    : wrap("bd-wag", ln("M70 102Q96 104 102 82", c, 5));

  const body = wrap("bd-breathe",
    el(60, 92, 19, 22, c, EDGE) +
    el(60, 95, 12, 16, b) +
    el(47, 112, 6, 4, a, EDGE) + el(73, 112, 6, 4, a, EDGE));

  const ears = isTarsier || k === "ayeaye"
    ? both(el(35, 48, 8, 11, c, EDGE) + el(35, 48, 5, 7, "#f0a8b0"))
    : both(dot(37, 50, 7.5, c, EDGE) + dot(37, 50, 4.5, b));

  const mane = k === "goldenlion" || k === "redruffed"
    ? dot(60, 52, 26, k === "goldenlion" ? a : c, EDGE)
    : k === "cottontop"
    ? p("M44 36Q60 18 76 36Q68 42 60 38Q52 42 44 36Z", b, EDGE)
    : "";

  const stache = k === "emperor_tam"
    ? both(p("M58 60Q42 58 32 68Q44 68 58 64Z", b, EDGE))
    : "";

  const snout = k === "proboscis"
    ? el(60, 58, 7.5, 9, "#e89878", EDGE)
    : dot(60, 58, 3, "#2a1e1a");

  const eyeR = isTarsier ? 6.2 : 3.9;
  const head = wrap("bd-bob",
    ears + mane +
    el(60, 54, 21, 18, c, EDGE) +
    el(60, 57, 14, 12, b) +
    eye(50, 51, mood, { r: eyeR, iris: isTarsier ? a : undefined }) +
    eye(70, 51, mood, { r: eyeR, iris: isTarsier ? a : undefined }) +
    snout + stache +
    blush(41, 79, 59) + smile(60, 64, mood));

  const sigCss = act === "signature"
    ? `.bd-s-pr{animation:prHop 1s ease-in-out infinite}@keyframes prHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: tail + body + head,
    neck: [60, 72, 13],
    cap: [60, 32, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-pr" : "",
  });
}
