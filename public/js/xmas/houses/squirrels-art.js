// Acorn Squirrel & Chipmunk Canopy art: squirrels, chipmunks, momongas & marmots.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3.5} ${y}q3.5 2.5 7 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^sq_/, "");
  const isGlider = k === "momonga" || k === "siberian" || k === "sakura" || k === "star";
  const tail = wrap("bd-wag", p("M72 84c20 -6 26 -30 14 -40c-10 -8 -18 8 -10 24c4 8 2 14 -4 16Z", c, EDGE));
  const cape = isGlider ? both(p("M45 64q-14 8 -10 18q8 4 14 -8Z", b, EDGE)) : "";
  const ears = both(p("M46 44l3 -11l8 8Z", c, EDGE) + (k === "red" || k === "gold" ? ln("M49 33l0 -5", a, 2) : ""));
  const body = wrap("bd-bob",
    tail + cape + ears +
    el(60, 77, 15.5, 16, c, EDGE) +
    el(60, 79, 9.5, 11, b) +
    el(60, 56, 15.5, 13, c, EDGE) +
    eye(53, 55, mood, { r: isGlider ? 3.5 : 2.9 }) + eye(67, 55, mood, { r: isGlider ? 3.5 : 2.9 }) +
    blush(47, 60, 60) + el(60, 59, 2.8, 2, a) + smile(60, 62.5, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 41, 0.88], shadow: false });
}
