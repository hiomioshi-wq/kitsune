// Skycrest Falconry & Cranes art: falcons, eagles, cranes, secretarybirds, albatrosses & quetzals.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^rp_/, "");
  const isCrane = ["redcrown", "crowned", "secretary", "scarletibis", "shoebill", "phoenixcrane"].includes(k);

  const wings = wrap("bd-flap", both(p("M38 72Q12 62 18 96Q32 100 42 86Z", c, EDGE)));
  const tail = k === "quetzal" || k === "paradise"
    ? wrap("bd-wag", ln("M56 106q-6 14 -12 18M64 106q6 14 12 18", a, 3.5))
    : "";

  const legs = isCrane
    ? ln("M52 102v16M68 102v16", "#2c2830", 2.6)
    : el(49, 112, 6, 4, "#e8a838", EDGE) + el(71, 112, 6, 4, "#e8a838", EDGE);

  const body = wrap("bd-breathe",
    tail + legs + wings +
    el(60, 86, 20, 23, c, EDGE) +
    el(60, 89, 13, 16, b));

  const crest = k === "crowned"
    ? p("M44 36L50 18L56 34L60 16L64 34L70 18L76 36Z", a, EDGE)
    : k === "harpy" || k === "secretary"
    ? both(p("M44 40L32 24L48 34Z", a, EDGE))
    : k === "redcrown"
    ? dot(60, 36, 5.5, a, EDGE)
    : "";

  const beak = k === "shoebill"
    ? el(60, 62, 10, 7, "#c8b484", EDGE)
    : k === "scarletibis"
    ? ln("M60 58q0 16 12 22", "#e87858", 3.5)
    : p("M56 56L60 65L64 56Z", "#f0a828", EDGE);

  const head = wrap("bd-bob",
    crest +
    el(60, 50, 19, 17, c, EDGE) +
    (k === "peregrine" ? p("M42 46Q60 32 78 46L74 54Q60 48 46 54Z", "#262832") : "") +
    beak +
    eye(50, 49, mood, { r: 3.8 }) + eye(70, 49, mood, { r: 3.8 }) +
    blush(42, 78, 55));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 68, 12], cap: [60, 32, 0.82] });
}
