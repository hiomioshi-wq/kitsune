// Emerald Rain-Frog & Tree-Frog Greenhouse art: chubby rain frogs, tree frogs & dart frogs.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 4} ${y + 2}q4 -3 8 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 3} ${y}h6`, INK, 1.6)
  : ln(`M${x - 6} ${y}q6 4.5 12 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^fg_/, "");
  const isRound = k === "rain" || k === "tomato" || k === "budgett" || k === "pacman" || k === "star";
  const spots = k === "blue" || k === "strawberry" || k === "mossy"
    ? dots([[50, 74], [70, 74], [60, 84]], 2.6, a)
    : "";
  const eyeCol = k === "redeye" ? a : undefined;
  const body = wrap("bd-bob",
    both(p("M42 86q-10 2 -8 12q8 2 12 -6Z", c, EDGE)) +
    el(60, 80, isRound ? 21 : 18, isRound ? 18 : 16, c, EDGE) +
    el(60, 83, 12, 11, b) +
    spots +
    el(60, 58, isRound ? 18 : 16, 12, c, EDGE) +
    both(el(50, 48, 5.5, 5.5, c, EDGE)) +
    eye(50, 48, mood, { r: 3.3, col: eyeCol }) + eye(70, 48, mood, { r: 3.3, col: eyeCol }) +
    blush(45, 61, 61) + smile(60, 61, mood) +
    both(el(50, 96, 6, 4, a, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 38, 0.84] });
}