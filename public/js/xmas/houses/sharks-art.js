// Sunlit Lagoon & Ray Sanctuary art: rays, walking sharks, hammerheads & whale-shark calves.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 5} ${y}q5 4 10 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^sh_/, "");
  const isRay = ["cownose", "bluespot", "eagleray", "albino_ray"].includes(k);
  const isHammer = ["bonnethead", "hammerhead", "goldhammer"].includes(k);

  if (isRay) {
    const tail = wrap("bd-wag", ln("M60 94q4 16 14 22", c, 3.2));
    const wings = wrap("bd-flap", p("M60 44Q18 60 16 80Q36 96 60 94Q84 96 104 80Q102 60 60 44Z", c, EDGE));
    const spots = k === "bluespot" || k === "eagleray"
      ? dots([[40, 68], [80, 68], [46, 82], [74, 82], [60, 56]], 3, a)
      : "";
    const body = wrap("bd-bob",
      tail + wings +
      el(60, 74, 18, 16, b) + spots +
      eye(50, 66, mood, { r: 3.7 }) + eye(70, 66, mood, { r: 3.7 }) +
      blush(42, 78, 74) + smile(60, 76, mood));
    return frame({ name, size, tier, accent: a, stage, body, neck: null, cap: [60, 42, 0.85], shadow: false });
  }

  const tail = wrap("bd-wag", p("M74 96Q104 92 108 68Q112 88 94 104Z", c, EDGE));
  const fins = wrap("bd-flap", both(p("M38 86Q22 92 26 106Q38 104 44 92Z", c, EDGE)));
  const dorsal = p("M54 38L60 20L66 38Z", c, EDGE);
  const spots = k === "whaleshark"
    ? dots([[48, 76], [72, 76], [52, 90], [68, 90], [60, 82]], 2.4, a)
    : k === "epaulette"
    ? both(dot(42, 82, 5, a, `stroke="#fff" stroke-width="1.2"`))
    : "";

  const body = wrap("bd-breathe",
    tail + fins +
    el(60, 86, 20, 24, c, EDGE) +
    el(60, 90, 13, 17, b) + spots);

  const head = wrap("bd-bob",
    dorsal +
    (isHammer ? el(60, 50, 30, 11, c, EDGE) : el(60, 54, 21, 18, c, EDGE)) +
    (isHammer ? eye(38, 50, mood, { r: 3.8 }) + eye(82, 50, mood, { r: 3.8 }) : eye(50, 52, mood, { r: 3.9 }) + eye(70, 52, mood, { r: 3.9 })) +
    blush(42, 78, 58) + smile(60, 62, mood));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 70, 14], cap: [60, 34, 0.85], shadow: false });
}
