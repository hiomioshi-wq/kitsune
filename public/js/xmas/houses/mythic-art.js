// Mythic Hearth Menagerie art: lantern drakes, kodama, baku, kirin, foo-pups, phoenixes & astral spirits.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 4 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^my_/, "");

  if (k === "kodama") {
    const body = wrap("bd-breathe", el(60, 94, 15, 20, c, EDGE) + el(48, 112, 5, 4, c, EDGE) + el(72, 112, 5, 4, c, EDGE) + dot(70, 94, 4.5, a));
    const head = wrap("bd-bob", el(60, 56, 22, 21, c, EDGE) + dot(50, 54, 4.4, INK) + dot(70, 56, 3.8, INK) + dot(60, 67, 3.6, INK) + el(42, 42, 5, 3, a));
    return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 76, 12], cap: [60, 34, 0.85] });
  }

  if (k === "sunscarab") {
    const wings = wrap("bd-flap", both(p("M44 76Q22 64 26 90Q38 92 46 84Z", b, EDGE)));
    const orb = wrap("bd-bob", dot(60, 34, 11, c, EDGE) + dot(60, 34, 6, b));
    const body = wrap("bd-breathe", wings + el(60, 82, 22, 24, c, EDGE) + ln("M60 60v44", a, 2) +
      eye(51, 66, mood, { r: 3.6 }) + eye(69, 66, mood, { r: 3.6 }) + blush(43, 77, 72) + smile(60, 74, mood) + orb);
    return frame({ name, size, tier, accent: a, stage, body, neck: null, cap: [60, 54, 0.8] });
  }

  const hasWings = ["drake", "frostwyvern", "phoenix", "griffin", "clockowl"].includes(k);
  const hasHorns = ["drake", "kirin", "frostwyvern"].includes(k);
  const isNineTail = k === "sovereign" || k === "astralfox";

  const wings = hasWings
    ? wrap("bd-flap", both(p("M42 74Q12 52 18 82Q28 92 42 86Z", k === "phoenix" ? a : b, EDGE)))
    : "";

  const tail = isNineTail
    ? wrap("bd-wag",
        p("M72 96Q102 74 108 52Q114 70 96 98Z", c, EDGE) +
        p("M70 92Q106 90 112 70Q104 96 76 102Z", b, EDGE) +
        p("M68 100Q100 106 104 88Q92 108 68 106Z", a, EDGE) +
        dot(106, 54, 4, a) + dot(110, 72, 4, a))
    : wrap("bd-wag", p("M70 98Q102 96 106 66Q112 84 96 104Q80 112 68 106Z", a, EDGE));

  const body = wrap("bd-breathe",
    el(60, 92, 20, 22, c, EDGE) +
    el(60, 95, 13, 15, b) +
    (k === "astralfox" ? dots([[52, 86], [68, 92], [58, 102]], 2.2, a) : "") +
    el(48, 112, 6, 4.2, a, EDGE) + el(72, 112, 6, 4.2, a, EDGE));

  const ears = k === "moonhare"
    ? both(el(46, 26, 6, 17, c, EDGE) + el(46, 26, 3, 12, a))
    : k === "foopup"
    ? both(dot(40, 44, 8, a, EDGE))
    : both(p("M39 46L34 28L49 40Z", c, EDGE));

  const horns = hasHorns ? both(p("M48 38L44 22L54 36Z", a, EDGE)) : "";
  const gem = k === "carbuncle" ? dot(60, 43, 5.2, a, EDGE) : "";
  const crest = k === "phoenix" ? p("M54 36L60 20L66 36Z", a, EDGE) : "";

  const head = wrap("bd-bob",
    ears + horns + crest +
    el(60, 54, 21, 18, c, EDGE) +
    el(60, 60, 12, 8, b) +
    gem +
    eye(50, 52, mood, { r: 3.9 }) + eye(70, 52, mood, { r: 3.9 }) +
    blush(41, 79, 59) + smile(60, 63, mood));

  const sigCss = act === "signature"
    ? `.bd-s-my{animation:myGlow 1.3s ease-in-out infinite}@keyframes myGlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: wings + tail + body + head,
    neck: [60, 72, 14],
    cap: [60, 32, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-my" : "",
  });
}
