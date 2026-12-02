// Billabong Platypus & Echidna Creek art: platypuses, echidnas, quokkas, koalas & wombats.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^pl_/, "");
  const isPlatypus = k === "platypus" || k === "snowplatypus" || k === "starplatypus";
  const isEchidna = k === "echidna" || k === "longechidna" || k === "goldechidna";
  const tail = isPlatypus
    ? wrap("bd-wag", p("M74 90q20 -2 22 8q-6 10 -22 4Z", a, EDGE))
    : "";
  const ears = !isPlatypus && !isEchidna
    ? both(el(44, 46, k === "koala" || k === "bilby" ? 7 : 5, k === "bilby" ? 10 : 6, c, EDGE))
    : "";
  const spikes = isEchidna
    ? both(p("M44 68l-9 -8l11 2Z", a, EDGE) + p("M46 58l-8 -9l11 4Z", a, EDGE))
    : "";
  const bill = isPlatypus
    ? p("M50 61q10 -3 20 0q4 8 -10 9q-14 -1 -10 -9Z", a, EDGE)
    : isEchidna
    ? p("M56 59l12 2l-12 4Z", a, EDGE)
    : dot(60, 60, 2.8, INK) + smile(60, 64, mood);
  const body = wrap("bd-bob",
    tail + spikes +
    el(60, 84, 19, 17, c, EDGE) +
    el(60, 86, 12, 12, b) +
    ears +
    el(60, 56, 16, 14, c, EDGE) +
    el(60, 61, 11, 8, b) +
    eye(52, 53, mood, { r: 3.3 }) + eye(68, 53, mood, { r: 3.3 }) +
    blush(45, 60, 60) + bill +
    both(el(48, 99, 6, 4, a, EDGE)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 39, 0.85] });
}