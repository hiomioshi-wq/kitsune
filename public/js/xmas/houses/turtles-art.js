// Shell & Paddle Pond art: turtles, tortoises, terrapins, river otter & platypus.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 3.5 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^tu_/, "");

  if (k === "otter") {
    const body = wrap("bd-wag", p("M74 98Q104 102 108 86Q104 108 72 110Z", c, EDGE)) +
      wrap("bd-breathe", el(60, 92, 19, 23, c, EDGE) + el(60, 94, 12, 17, b) +
        el(48, 112, 6, 4, c, EDGE) + el(72, 112, 6, 4, c, EDGE) +
        el(56, 86, 6, 4, "#9aa8bc", EDGE)); // favourite pebble
    const head = wrap("bd-bob",
      dot(41, 43, 5, c, EDGE) + dot(79, 43, 5, c, EDGE) +
      el(60, 54, 21, 17, c, EDGE) + el(60, 59, 13, 10, b) +
      dot(60, 55, 3.6, "#241a18") +
      eye(50, 50, mood, { r: 3.8 }) + eye(70, 50, mood, { r: 3.8 }) +
      ln("M44 59l-8 -2M44 62l-8 1M76 59l8 -2M76 62l8 1", "#fff", 1.2) +
      blush(42, 78, 57) + smile(60, 61, mood));
    return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 72, 14], cap: [60, 35, 0.85] });
  }

  if (k === "platypus") {
    const tail = wrap("bd-wag", el(90, 98, 18, 9, "#3d2c20", EDGE));
    const body = wrap("bd-breathe", el(58, 92, 23, 20, c, EDGE) + el(58, 95, 14, 14, b) +
      both(p("M42 109L34 116L48 116Z", "#3d2c20", EDGE)));
    const head = wrap("bd-bob",
      el(58, 60, 19, 16, c, EDGE) +
      el(58, 69, 13, 7, "#3a3842", EDGE) + // duck bill
      dots([[54, 68], [62, 68]], 1.2, "#1c1c24") +
      eye(49, 55, mood, { r: 3.7 }) + eye(67, 55, mood, { r: 3.7 }) +
      blush(42, 74, 60));
    return frame({ name, size, tier, accent: a, stage, body: tail + body + head, neck: [58, 75, 13], cap: [58, 42, 0.85] });
  }

  const isTort = ["hermann", "star", "galapagos", "box"].includes(k);
  const isSoft = k === "softshell";
  const isSnap = k === "snapper" || k === "matamata";
  const shellRy = isTort ? 26 : isSoft ? 16 : 21;
  const shellY = isTort ? 82 : 86;

  const legs = isTort
    ? el(34, 108, 7, 8, c, EDGE) + el(86, 108, 7, 8, c, EDGE) + el(46, 112, 6.5, 7, c, EDGE) + el(74, 112, 6.5, 7, c, EDGE)
    : both(p("M38 100Q22 104 20 112Q32 114 44 108Z", c, EDGE)) + el(48, 111, 7, 4.5, c, EDGE) + el(72, 111, 7, 4.5, c, EDGE);

  const shellMark = k === "star"
    ? ln("M44 74l12 12M56 74l-12 12M64 74l12 12M76 74l-12 12M60 64v16", a, 2.2)
    : k === "spotted"
    ? dots([[46, 78], [60, 70], [74, 78], [52, 90], [68, 90]], 3.2, a)
    : k === "map"
    ? ln("M42 82q10 -8 18 0t18 0M46 72q14 -6 28 0", a, 1.8)
    : ln("M44 78h32M52 68l-6 24M68 68l6 24", a, 1.6);

  const spikes = isSnap ? p("M42 70l4 -8l6 6l8 -9l8 9l6 -6l4 8Z", c, EDGE) : "";
  const shell = wrap("bd-breathe",
    p(`M30 98Q30 ${shellY - shellRy} 60 ${shellY - shellRy}Q90 ${shellY - shellRy} 90 98Q60 104 30 98Z`, c, EDGE) +
    spikes + shellMark +
    el(60, 101, 28, 6.5, b, EDGE));

  const earStripe = k === "slider" ? ln("M38 55l-8 -2M82 55l8 -2", a, 3) : "";
  const head = wrap("bd-bob",
    el(60, 58, 16, 14, isSoft ? b : c, EDGE) +
    earStripe +
    (k === "pignose" ? el(60, 62, 5, 3.8, "#f0a0a8", EDGE) : "") +
    eye(52, 55, mood, { r: 3.6 }) + eye(68, 55, mood, { r: 3.6 }) +
    blush(45, 75, 61) + smile(60, 63, mood));

  const sigCss = act === "signature"
    ? `.bd-s-tu{animation:tuBob 1.3s ease-in-out infinite}@keyframes tuBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: legs + shell + head,
    neck: [60, 72, 12],
    cap: [60, 42, 0.8],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-tu" : "",
  });
}
