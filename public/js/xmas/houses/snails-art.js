// Mossy Snail & Mushroom Terrarium art: spiral snails, sea bunnies & leaf sheep.
import { INK, el, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^sn_/, "");
  const isSlug = k === "seabunny" || k === "leafsheep" || k === "blueglaucus" || k === "sakura" || k === "star" || k === "aurora";
  const shell = isSlug
    ? (k.includes("leafsheep") || k === "aurora"
        ? wrap("bd-flap", dots([[46, 70], [54, 65], [66, 65], [74, 70], [52, 74], [68, 74]], 4.5, c, EDGE))
        : dots([[52, 72], [66, 70], [58, 66]], 2.2, a))
    : el(67, 68, 16, 15, c, EDGE) + ln("M67 68c4 -4 8 0 6 5c-2 5 -10 5 -12 -1c-1 -6 6 -11 12 -8", a, 1.8);
  const stalks = isSlug
    ? both(p("M44 56q-4 -12 0 -15q5 2 4 14Z", a, EDGE))
    : both(ln("M44 58l-3 -12", INK, 1.7) + el(41, 45, 2.5, 2.5, b, EDGE));
  const fx = isSlug ? 54 : 46;
  const body = wrap("bd-bob",
    shell +
    el(54, 80, 22, 11, b, EDGE) +
    stalks +
    eye(fx - 4, 74, mood, { r: 2.5 }) + eye(fx + 5, 74, mood, { r: 2.5 }) +
    blush(fx - 9, 78, fx) + smile(fx, 81, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [54, 86], cap: [54, 58, 0.85], shadow: false });
}
