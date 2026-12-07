// Cloud-Canopy Toucan & Hornbill Aviary art: big-billed toucans, hornbills & quetzals.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^tc_/, "");
  const isToucan = ["toco", "keel", "aracari", "toucanet", "hornbill", "wreathed", "helmeted", "sakura", "gold"].includes(k);
  const wings = wrap("bd-flap", both(p("M42 74q-12 6 -10 18q8 2 14 -8Z", c, EDGE)));
  const tail = wrap("bd-wag", p("M66 86l18 14l-6 -14Z", k === "quetzal" || k === "star" ? a : c, EDGE));
  const beak = isToucan
    ? p("M66 47q18 -2 20 8q-8 6 -20 2Z", a, EDGE)
    : p("M66 50q10 0 11 7l-11 1Z", a, EDGE);
  const body = wrap("bd-bob",
    tail + wings +
    el(58, 80, 16, 17, c, EDGE) +
    el(56, 80, 10, 13, b) +
    el(58, 54, 14, 13, c, EDGE) +
    beak +
    eye(60, 52, mood, { r: 3.1 }) +
    blush(54, 58, 0) +
    ln("M54 96v7m10-7v7", "#f0a838", 2));
  return frame({ name, size, tier, accent: a, stage, body, neck: [58, 66], cap: [58, 39, 0.82] });
}