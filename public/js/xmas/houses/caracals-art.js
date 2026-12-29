// Dusklight Caracal Pavilion art: sleek desert cats with iconic long tasseled ears & amber gaze.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const halo = (tier === "chase" || tier === "l")
    ? dot(60, 62, 39, a, `opacity="${tier === "chase" ? ".22" : ".14"}"`)
    : "";
  const tail = wrap("bd-wag", p("M76 92Q96 90 98 68", c, `stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"`) + p("M76 92Q96 90 98 68", c, `stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"`));
  const ears = both(
    p("M44 50L36 22l18 18Z", c, EDGE) +
    p("M44 46L39 28l11 12Z", a, `opacity=".85"`) +
    p("M36 22q-4 -10 -10 -12q6 6 8 15Z", INK, `stroke="${INK}" stroke-width="1"`)
  );
  const paws = both(el(50, 108, 7.2, 4.2, b, EDGE));
  const body = wrap("bd-breathe",
    halo + tail + paws +
    el(60, 86, 19, 23, c, EDGE) +
    el(60, 89, 12, 17, b, `opacity=".9"`) +
    ears +
    el(60, 56, 18, 15.5, c, EDGE) +
    el(60, 61, 10, 7.5, b, `opacity=".92"`) +
    eye(51.5, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4b838" }) +
    eye(68.5, 54, mood, { r: 3.1, fill: tier === "chase" ? "#ffd858" : "#f4b838" }) +
    p("M57 59h6l-3 3.2Z", "#d87888") +
    blush(44, 60, 76) +
    ln("M40 60l-9 -1.5M40 63l-9 2M80 60l9 -1.5M80 63l9 2", INK, 1.1, `opacity=".45"`) +
    (mood === "sleepy" ? ln("M57 64h6", INK, 1.4) : ln("M56 63.5q4 3 8 0", INK, 1.4)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 72], cap: [60, 38, 0.84], shadow: true });
}
