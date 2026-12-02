// Cozy Prickle & Tenrec Tea-Cottage art: spiky hedgehogs, striped tenrecs & sengis.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^hg_/, "");
  const isSengi = k === "sengi" || k === "shrew" || k === "solenodon" || k === "desman";
  const quills = !isSengi
    ? both(p("M42 74l-9 -8l11 1Z", a, EDGE) + p("M44 62l-9 -9l11 3Z", a, EDGE) + p("M48 52l-6 -10l10 5Z", a, EDGE))
    : "";
  const ears = both(el(46, 48, k === "longear" || k === "shrew" ? 7.5 : 5, k === "longear" ? 9 : 6, b, EDGE));
  const snout = isSengi ? p("M57 59l13 2l-13 4Z", a, EDGE) : dot(60, 61, 2.7, INK);
  const body = wrap("bd-bob",
    quills +
    el(60, 82, 19, 17, c, EDGE) +
    el(60, 84, 12, 12, b) +
    ears +
    el(60, 56, 15, 13, b, EDGE) +
    snout +
    eye(53, 54, mood, { r: 3.2 }) + eye(67, 54, mood, { r: 3.2 }) +
    blush(46, 60, 60) + smile(60, 64, mood) +
    both(el(49, 97, 5.5, 4, a, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 68], cap: [60, 40, 0.84] });
}