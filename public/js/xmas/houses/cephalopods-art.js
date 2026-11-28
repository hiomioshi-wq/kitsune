// Abyssal Ink & Coral Parlour art: octopuses, cuttlefish, squids, nautiluses & jellyfish.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 4 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^ce_/, "");

  if (k === "moonjelly" || k === "seanettle") {
    const ribbons = wrap("bd-wag",
      ln("M44 74q-4 18 2 34M54 76q4 20 -2 38M66 76q-4 20 2 38M76 74q4 18 -2 34", b, 3.2) +
      ln("M48 76q3 16 -3 30M72 76q-3 16 3 30", a, 2.2));
    const bell = wrap("bd-bob",
      p("M28 74Q28 32 60 32Q92 32 92 74Q76 78 60 74Q44 78 28 74Z", c, EDGE) +
      dots([[53, 52], [67, 52], [53, 62], [67, 62]], 3.6, a) +
      eye(50, 58, mood, { r: 3.5 }) + eye(70, 58, mood, { r: 3.5 }) +
      blush(42, 78, 64) + smile(60, 66, mood));
    return frame({ name, size, tier, accent: a, stage, body: ribbons + bell, neck: null, cap: [60, 30, 0.85], shadow: false });
  }

  if (k === "nautilus" || k === "golden_naut") {
    const tent = wrap("bd-wag", ln("M38 82q-14 4 -18 14M38 88q-14 8 -14 18M40 94q-10 12 -6 20", b, 3.4));
    const shell = wrap("bd-breathe",
      dot(66, 72, 34, c, EDGE) +
      ln("M66 72m0 -6a6 6 0 1 1 -6 6a11 11 0 1 1 11 11a17 17 0 1 1 -17 -17", a, 2.8) +
      p("M34 62Q46 56 54 78L36 92Z", b, EDGE) +
      eye(44, 72, mood, { r: 3.8 }) + blush(40, 50, 79));
    return frame({ name, size, tier, accent: a, stage, body: tent + shell, neck: null, cap: [64, 36, 0.9] });
  }

  const isCuttle = ["flamboyant", "pharaoh"].includes(k);
  const isSquid = ["bobtail", "firefly", "bigfin"].includes(k);
  const isDumbo = k === "dumbo";

  // Tentacles
  const arms = wrap("bd-wag",
    p("M34 86Q22 108 32 114Q40 116 44 96Z", c, EDGE) +
    p("M44 90Q38 114 48 116Q54 114 54 94Z", c, EDGE) +
    p("M66 94Q66 114 72 116Q82 114 76 90Z", c, EDGE) +
    p("M76 96Q80 116 88 114Q98 108 86 86Z", c, EDGE) +
    (isSquid ? ln("M40 92q-12 18 -4 24M80 92q12 18 4 24", a, 3) : "") +
    dots([[32, 108], [48, 110], [72, 110], [88, 108]], 2, b));

  // Mantle / Head
  const fins = isDumbo
    ? both(el(34, 52, 11, 7, b, EDGE))
    : isSquid
    ? both(p("M44 40L28 52L46 56Z", c, EDGE))
    : isCuttle
    ? both(el(35, 70, 5, 16, a, EDGE))
    : "";
  const cape = k === "blanket" ? both(p("M36 74Q14 84 18 114Q34 106 42 88Z", a, `opacity=".78"`)) : "";
  const head = wrap("bd-bob",
    cape + fins +
    el(60, isSquid ? 60 : 64, isSquid ? 20 : 25, isSquid ? 28 : 24, c, EDGE) +
    (k === "bluering" ? dots([[44, 52], [76, 52], [50, 74], [70, 74]], 4.2, a) : "") +
    (k === "firefly" ? dots([[45, 50], [60, 44], [75, 50], [50, 82], [70, 82]], 2.4, a) : "") +
    (k === "coconut" ? p("M34 48Q60 28 86 48Z", "#6c482c", EDGE) : "") + // coconut helmet!
    eye(50, 66, mood, { r: 4.5 }) + eye(70, 66, mood, { r: 4.5 }) +
    blush(41, 79, 73) + smile(60, 75, mood));

  const sigCss = act === "signature"
    ? `.bd-s-ce{animation:ceFloat 1.4s ease-in-out infinite}@keyframes ceFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: arms + head,
    neck: [60, 84, 15],
    cap: [60, 38, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-ce" : "",
    shadow: false,
  });
}
