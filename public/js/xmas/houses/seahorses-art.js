// Coral-Ribbon Seahorse & Pipefish Conservatory art: seahorses, seadragons & pipefish.
import { INK, el, dot, p, ln, dots, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^shs_/, "");
  const isDragon = ["leafy", "weedy", "ruby", "pearl", "astral"].includes(k);
  const tail = wrap("bd-wag", p("M58 88q0 18 -10 18q-8 0 -6 -8q2 -4 7 -2", c, EDGE));
  const fin = wrap("bd-flap", p("M68 68q12 -6 10 8q-4 6 -10 2Z", a, EDGE));
  const fronds = isDragon
    ? p("M48 56q-10 -6 -12 4q6 4 12 -2Z", a, EDGE) + p("M68 78q12 -4 14 6q-8 4 -14 -2Z", a, EDGE)
    : "";
  const body = wrap("bd-bob",
    tail + fin + fronds +
    el(58, 72, 11, 17, c, EDGE) +
    el(55, 72, 6, 12, b) +
    p("M52 44q6 -8 14 -2l2 10l-14 2Z", c, EDGE) +
    p("M66 49l13 2l-2 4l-11 -1Z", c, EDGE) +
    dots([[58, 66], [58, 74], [58, 82]], 1.8, a) +
    eye(60, 46, mood, { r: 3.1 }) +
    blush(54, 52, 0));
  return frame({ name, size, tier, accent: a, stage, body, neck: [58, 56], cap: [58, 34, 0.8], shadow: false });
}