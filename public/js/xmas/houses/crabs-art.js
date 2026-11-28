// Starfish & Hermit Cove art: hermit crabs, decorator crabs, sea stars, urchins, seahorses & seadragons.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^cr_/, "");

  if (k === "seastar" || k === "featherstar") {
    let arms = "";
    const count = k === "featherstar" ? 7 : 5;
    for (let i = 0; i < count; i++) {
      const ang = (i * 360) / count - 90;
      arms += `<g transform="rotate(${ang} 60 72)">${el(60, 44, k === "featherstar" ? 6 : 10, 26, c, EDGE)}${dots([[60, 36], [60, 48]], 2, a)}</g>`;
    }
    const face = dot(60, 72, 16, c) + eye(52, 70, mood, { r: 3.5 }) + eye(68, 70, mood, { r: 3.5 }) + blush(45, 75, 76) + smile(60, 79, mood);
    return frame({ name, size, tier, accent: a, stage, body: wrap("bd-bob", arms + face), neck: null, cap: [60, 48, 0.8] });
  }

  if (["seahorse", "pygmy", "leafydragon", "ruby_dragon"].includes(k)) {
    const isDrag = k === "leafydragon" || k === "ruby_dragon";
    const fronds = isDrag ? wrap("bd-wag", p("M44 52Q24 46 28 64Q38 66 46 60Z", a, EDGE) + p("M74 68Q96 58 92 76Q80 80 72 74Z", a, EDGE) + p("M46 82Q26 86 32 100Q44 98 50 90Z", b, EDGE)) : "";
    const fin = wrap("bd-flap", p("M70 68Q86 62 84 78Q74 82 68 74Z", b, EDGE));
    const body = wrap("bd-bob",
      fronds + fin +
      p("M54 90Q56 112 72 110Q80 106 72 98Q64 98 64 104", "none", `stroke="${c}" stroke-width="8" stroke-linecap="round"`) +
      el(60, 76, 13, 20, c, EDGE) + el(56, 76, 8, 15, b) +
      dot(60, 48, 15, c, EDGE) +
      p("M45 48L32 51L46 55Z", c, EDGE) + // snout
      eye(56, 46, mood, { r: 3.7 }) + blush(58, 66, 53));
    return frame({ name, size, tier, accent: a, stage, body, neck: [60, 60, 10], cap: [60, 32, 0.78], shadow: false });
  }

  if (k === "urchin") {
    let spines = "";
    for (let ang = 0; ang < 360; ang += 24) {
      const r = (ang * Math.PI) / 180;
      spines += ln(`M60 76L${60 + Math.cos(r) * 38} ${76 + Math.sin(r) * 34}`, c, 3.2);
    }
    const hatShell = p("M50 48Q60 32 70 48Z", b, EDGE); // cute pebble hat
    const body = wrap("bd-breathe", spines + dot(60, 76, 22, c, EDGE) + hatShell +
      eye(52, 74, mood, { r: 3.6, lid: "#fff" }) + eye(68, 74, mood, { r: 3.6, lid: "#fff" }) +
      blush(44, 76, 80) + smile(60, 82, mood));
    return frame({ name, size, tier, accent: a, stage, body, neck: null, cap: [60, 48, 0.8] });
  }

  if (k === "cleaner" || k === "mantis" || k === "seapig") {
    const body = wrap("bd-bob",
      wrap("bd-wag", ln("M44 46Q24 28 18 40M76 46Q96 28 102 40", a, 1.8)) +
      el(60, 82, 22, 24, c, EDGE) + el(60, 88, 15, 14, b) +
      both(el(38, 96, 8, 5, a, EDGE)) +
      eye(50, 66, mood, { r: 4.2 }) + eye(70, 66, mood, { r: 4.2 }) +
      blush(42, 78, 74) + smile(60, 78, mood));
    return frame({ name, size, tier, accent: a, stage, body, neck: [60, 95, 14], cap: [60, 56, 0.82] });
  }

  // Hermit crabs, porcelain crab, decorator crab, horseshoe crab
  const hasShell = ["hermit", "strawberry", "opal_hermit"].includes(k);
  const shell = hasShell
    ? p("M34 74Q60 22 88 74Q74 86 60 80Q46 86 34 74Z", b, EDGE) + ln("M46 62q14 -12 28 0M52 48q8 -8 16 0", a, 2.2)
    : el(60, 68, 28, 20, b, EDGE) + (k === "decorator" ? dots([[44, 54], [62, 50], [74, 58]], 5.5, a) : "");
  const claws = both(p("M38 92Q22 82 24 98Q32 106 42 98Z", c, EDGE)) +
    both(ln("M44 102L32 114M48 104L42 116", c, 3));
  const pom = k === "pompom" ? both(dot(26, 88, 7.5, a, EDGE)) : "";

  const crab = wrap("bd-breathe",
    shell + claws + pom +
    el(60, 90, 20, 15, c, EDGE) +
    eye(52, 86, mood, { r: 3.6 }) + eye(68, 86, mood, { r: 3.6 }) +
    blush(44, 76, 92) + smile(60, 95, mood));

  return frame({ name, size, tier, accent: a, stage, body: crab, neck: null, cap: [60, 42, 0.82] });
}
