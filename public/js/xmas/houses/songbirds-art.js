// Dewdrop Hummingbird & Songbird Conservatory art: hummingbirds, wrens, kingfishers & finches.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^sb_/, "");
  const isHummer = ["ruby", "anna", "bee", "violet", "sunbird", "jade", "aurora"].includes(k);
  const wings = wrap("bd-flap", both(p("M44 72q-18 -14 -20 4q8 8 20 4Z", c, EDGE)));
  const tail = wrap("bd-wag", p("M66 86l18 10l-4 -10Z", a, EDGE));
  const beak = isHummer
    ? p("M68 54l16 1l-16 3Z", INK)
    : p("M66 54l8 2l-8 3Z", "#f0a838", EDGE);
  const body = wrap("bd-bob",
    tail + wings +
    el(58, 74, 15, 14, c, EDGE) +
    el(56, 76, 10, 10, b) +
    el(58, 54, 13, 12, c, EDGE) +
    dot(62, 62, 5.5, a) +
    beak +
    eye(60, 52, mood, { r: 3.1 }) +
    blush(54, 57, 0) +
    ln("M54 88v7m8-7v7", "#d89038", 1.8));
  return frame({ name, size, tier, accent: a, stage, body, neck: [58, 64], cap: [58, 40, 0.8], shadow: false });
}