// Kelp-Cove Seal & Sea-Lion Cove art: round seals, fluffy harp pups, sea lions & walrus calves.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4.5} ${y}q4.5 3.5 9 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^sl_/, "");
  const isWalrus = k === "walrus";
  const isSeaLion = ["california", "steller", "fur", "galapagos", "star"].includes(k);
  const flippers = wrap("bd-flap", both(p("M42 86q-14 4 -12 14q8 2 14 -6Z", c, EDGE)));
  const tail = wrap("bd-wag", p("M74 96q16 4 22 -6q-2 14 -16 14Z", c, EDGE));
  const ears = isSeaLion ? both(p("M44 48l-4 -5l2 7Z", c, EDGE)) : "";
  const tusks = isWalrus ? both(p("M54 66l-2 10l4 -10Z", a, EDGE)) : "";
  const ring = k === "ribbon" || k === "ringed" ? el(60, 84, 15, 11, "none", `stroke="${b}" stroke-width="2.4"`) : "";
  const body = wrap("bd-bob",
    tail + flippers +
    el(60, 84, 20, 17, c, EDGE) +
    el(60, 86, 13, 13, b) + ring +
    ears +
    el(60, 56, 17, 15, c, EDGE) +
    el(60, 62, 11, 7, b) +
    dot(60, 59, 2.8, INK) +
    tusks +
    eye(52, 53, mood, { r: 3.6 }) + eye(68, 53, mood, { r: 3.6 }) +
    blush(45, 62, 62) + smile(60, 63, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 70], cap: [60, 39, 0.85] });
}