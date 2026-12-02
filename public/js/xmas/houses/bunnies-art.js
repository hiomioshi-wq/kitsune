// Velvet Lop & Angora Rabbitry art: floppy lops, fluffy angoras, pikas & jackalopes.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^bn_/, "");
  const isLop = ["holland", "sakura", "star"].includes(k);
  const ears = isLop
    ? both(p("M45 50q-10 8 -8 22q6 2 10 -12Z", c, EDGE))
    : both(el(50, 34, 4.5, 13, c, EDGE) + el(50, 35, 2.2, 8, a));
  const antlers = k === "jackalope" ? both(ln("M52 42l-5 -12m0 5l-5 -3", a, 2)) : "";
  const puff = k === "angora" || k === "gold" || k === "celestial" ? el(60, 82, 20, 17, c, EDGE) : el(60, 82, 17, 16, c, EDGE);
  const body = wrap("bd-bob",
    dot(76, 86, 5.5, b, EDGE) +
    puff +
    el(60, 84, 11, 12, b) +
    ears + antlers +
    el(60, 56, 15, 13, c, EDGE) +
    dot(60, 58, 2.4, "#ff7898") +
    eye(53, 54, mood, { r: 3.3 }) + eye(67, 54, mood, { r: 3.3 }) +
    blush(46, 60, 60) + smile(60, 62, mood) +
    both(el(50, 97, 6, 4, b, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 40, 0.85] });
}