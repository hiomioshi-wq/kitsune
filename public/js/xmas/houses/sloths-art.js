// Canopy Hammock & Sloth Loft art: sloths, pangolins, armadillos, anteaters, manatees & hyraxes.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^sl_/, "");
  const isArmour = ["pangolin", "treepangolin", "pearlpangolin", "nineband", "pinkfairy"].includes(k);
  const isSea = k === "manatee" || k === "dugong";
  const isAnteater = ["anteater", "tamandua", "silky", "aardvark"].includes(k);

  if (isSea) {
    const tail = wrap("bd-wag", el(60, 110, 18, 7, c, EDGE));
    const body = wrap("bd-breathe",
      tail +
      el(60, 86, 24, 24, c, EDGE) +
      both(p("M38 88Q24 96 30 106Q40 106 42 96Z", c, EDGE)) +
      el(60, 62, 16, 12, b, EDGE) +
      eye(50, 58, mood, { r: 3.7 }) + eye(70, 58, mood, { r: 3.7 }) +
      blush(42, 78, 64) + smile(60, 66, mood));
    return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74, 15], cap: [60, 44, 0.85], shadow: false });
  }

  const tail = wrap("bd-wag", p("M72 98Q104 98 106 72Q112 88 94 106Q78 112 68 106Z", isAnteater ? a : c, EDGE));
  const scales = isArmour
    ? ln("M44 82q16 6 32 0M42 92q18 6 36 0M45 102q15 5 30 0", a, 2.2)
    : "";

  const body = wrap("bd-breathe",
    tail +
    el(60, 92, 21, 22, c, EDGE) +
    el(60, 95, 13, 15, b) +
    scales +
    el(48, 112, 6, 4.5, a, EDGE) + el(72, 112, 6, 4.5, a, EDGE));

  const ears = isAnteater || k === "aardvark"
    ? both(el(40, 40, 5.5, k === "aardvark" ? 15 : 8, c, EDGE))
    : both(dot(40, 45, 5.5, c, EDGE));

  const mask = ["threetoed", "twotoed", "pygmy", "goldsloth"].includes(k)
    ? both(el(49, 52, 8, 5, a, `opacity=".78"`))
    : "";

  const snout = isAnteater
    ? el(60, 62, 5.5, 9, b, EDGE)
    : dot(60, 58, 3.2, "#241a18");

  const head = wrap("bd-bob",
    ears +
    el(60, 54, 21, 18, c, EDGE) +
    el(60, 57, 15, 12, b) +
    mask + snout +
    eye(50, 51, mood, { r: 3.8 }) + eye(70, 51, mood, { r: 3.8 }) +
    blush(41, 79, 58) + smile(60, 62, mood));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 72, 14], cap: [60, 34, 0.85] });
}
