// Royal Peafowl & Pheasant Garden art.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^pf_/, "");
  const isPeacock = ["indian", "green", "white", "rainbow_peacock"].includes(k);
  const isDuck = ["callduck", "blackswan", "trumpeter"].includes(k);

  const fan = isPeacock
    ? wrap("bd-wag",
        p("M14 90Q20 26 60 22Q100 26 106 90Q82 100 60 94Q38 100 14 90Z", b, EDGE) +
        dots([[28, 66], [38, 46], [60, 36], [82, 46], [92, 66], [46, 60], [74, 60]], 5, a) +
        dots([[28, 66], [38, 46], [60, 36], [82, 46], [92, 66], [46, 60], [74, 60]], 2.2, c))
    : "";

  const wings = wrap("bd-flap", both(p("M40 76Q22 86 28 104Q40 100 44 86Z", c, EDGE)));
  const feet = isDuck ? "" : el(50, 113, 6, 4, "#e89838", EDGE) + el(70, 113, 6, 4, "#e89838", EDGE);
  const body = wrap("bd-breathe", fan + feet + wings + el(60, 88, 21, 22, c, EDGE) + el(60, 91, 13, 15, b));

  const crest = isPeacock || k === "victoria"
    ? ln("M55 36L52 22M60 35L60 20M65 36L68 22", a, 2) + dots([[52, 21], [60, 19], [68, 21]], 2.8, a)
    : k === "silkie" || k === "polish"
    ? dot(60, 36, 12, b, EDGE)
    : k === "golden"
    ? p("M48 38Q60 22 76 36Z", b, EDGE)
    : "";

  const beak = isDuck
    ? el(60, 58, 8, 4.5, k === "blackswan" ? a : "#ff9a28", EDGE)
    : p("M56 56L60 64L64 56Z", "#f0a828", EDGE);

  const head = wrap("bd-bob",
    crest +
    el(60, 52, 19, 17, c, EDGE) +
    beak +
    eye(51, 50, mood, { r: 3.7 }) + eye(69, 50, mood, { r: 3.7 }) +
    blush(43, 77, 56));

  return frame({ name, size, tier, accent: a, stage, body: body + head, neck: [60, 70, 12], cap: [60, 32, 0.82] });
}
