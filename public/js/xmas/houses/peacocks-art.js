// Emerald Plume Pavilion art: proud jeweled peacocks with fanning eyespot tails.
import { INK, el, dot, p, ln, wrap, eye, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  let fan = "";
  for (let i = -3; i <= 3; i++) {
    const deg = i * 20;
    fan += `<g transform="rotate(${deg} 60 72)">` +
      `<ellipse cx="60" cy="40" rx="8.5" ry="22" fill="${a}" ${EDGE} opacity=".88"/>` +
      `<circle cx="60" cy="28" r="4.2" fill="${c}" stroke="${b}" stroke-width="1.4"/>` +
      `<circle cx="60" cy="28" r="1.6" fill="${INK}"/>` +
      `</g>`;
  }
  const crest = ln("M57 49l-4 -9M60 48v-10M63 49l4 -9", a, 1.5) + dot(53, 40, 1.8, a) + dot(60, 38, 1.8, a) + dot(67, 40, 1.8, a);
  const body = wrap("bd-bob",
    fan + crest +
    el(60, 77, 13, 14, c, EDGE) +
    el(60, 80, 8, 9, b) +
    el(60, 62, 6.5, 11, c, EDGE) +
    el(60, 54, 8, 7, c, EDGE) +
    p("M62 54l9 2l-9 3Z", "#f0b848", EDGE) +
    eye(57, 53, mood, { r: 2.1 }));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 38, 0.8], shadow: true });
}
