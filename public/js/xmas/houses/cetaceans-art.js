// Moonbeam Dolphin & Beluga Lagoon art: beluga calves, narwhals, dolphins & orcas.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ct_/, "");
  const isNarwhal = k === "narwhal" || k === "goldnarwhal";
  const isBeluga = k === "beluga" || k === "whitebeluga";
  const hasDorsal = !isBeluga && !isNarwhal;
  const tail = wrap("bd-wag", p("M78 82q18 -10 24 -4q-6 10 -12 10q8 4 10 12q-12 -2 -22 -10Z", c, EDGE));
  const flippers = wrap("bd-flap", both(p("M44 82q-14 6 -10 14q8 2 14 -6Z", c, EDGE)));
  const dorsal = hasDorsal ? p("M56 54q4 -14 12 -10q-2 10 2 14Z", c, EDGE) : "";
  const horn = isNarwhal ? p("M42 58l-18 -8l19 3Z", a, EDGE) : "";
  const snout = !isBeluga && !isNarwhal ? p("M40 66l-10 3l10 4Z", c, EDGE) : "";
  const patch = k === "orca" || k === "moonorca" ? el(52, 62, 5, 3, b) : "";
  const body = wrap("bd-bob",
    tail + flippers + dorsal +
    el(60, 74, 24, 16, c, EDGE) +
    el(58, 79, 17, 9, b) +
    snout + horn + patch +
    eye(48, 66, mood, { r: 3.3 }) +
    blush(46, 73, 0) + smile(44, 73, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [54, 68], cap: [60, 44, 0.85], shadow: false });
}