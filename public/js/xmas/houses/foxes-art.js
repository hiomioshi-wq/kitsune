// Velvet Tail Sanctuary art: foxes, ferrets, stoats, martens, tanuki, coatis & red pandas.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y - 0.5}q2 3 4 0q2 3 4 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^fx_/, "");
  const isFerret = ["ferret", "stoat", "marten"].includes(k);
  const isFennec = ["fennec", "bateared"].includes(k);
  const isPanda = k === "redpanda";
  const isTanuki = k === "tanuki";
  const isCoati = k === "coati";
  const isRingtail = k === "ringtail";
  const isKitsune = k === "kitsunepup";

  const earH = isFennec ? 28 : isFerret || isPanda ? 11 : 18;
  const earW = isFennec ? 11 : 9;
  const earIn = isFennec ? "#ffb8c0" : b;

  // Tail(s)
  let tail = "";
  if (isKitsune) {
    tail = wrap("bd-wag",
      p("M70 96Q98 76 105 56Q112 72 95 98Z", c, EDGE) +
      p("M68 92Q104 92 110 74Q104 98 74 102Z", c, EDGE) +
      p("M66 100Q98 106 102 88Q92 108 68 106Z", a, EDGE) +
      dot(104, 58, 4.5, b) + dot(108, 76, 4.5, b));
  } else if (isRingtail || isCoati || isPanda) {
    tail = wrap("bd-wag",
      p("M68 98Q102 90 105 56Q114 66 104 96Q88 112 66 104Z", c, EDGE) +
      ln("M84 95l6 -6M93 84l7 -5M99 72l6 -4", a, 4));
  } else if (isFerret) {
    tail = wrap("bd-wag", p("M70 102Q98 108 106 86Q108 98 94 110Q78 114 66 108Z", c, EDGE) + dot(105, 87, 3.8, a));
  } else {
    tail = wrap("bd-wag", p("M68 98Q104 96 106 66Q114 84 96 104Q80 112 66 106Z", c, EDGE) + p("M98 74Q106 66 106 66Q110 77 103 84Z", b));
  }

  // Body
  const bodyRx = isFerret ? 15 : 21;
  const bodyRy = isFerret ? 25 : 22;
  const bodyY = isFerret ? 89 : 92;
  const body = wrap("bd-breathe",
    el(60, bodyY, bodyRx, bodyRy, c, EDGE) +
    el(60, bodyY + 3, bodyRx * 0.62, bodyRy * 0.68, b) +
    (k === "cross" ? p("M42 82H78V88H42ZM57 74V104H63V74Z", a, `opacity=".78"`) : "") +
    (k === "marble" ? dots([[49, 86], [71, 90], [56, 98]], 4.2, a) : "") +
    el(49, 112, 6, 4.2, a, EDGE) + el(71, 112, 6, 4.2, a, EDGE));

  // Head & Ears
  const ear = (sx) => {
    const cx = sx < 0 ? 40 : 80, dir = sx < 0 ? -1 : 1;
    return p(`M${cx - dir * 6} 46Q${cx + dir * (earW + 4)} ${42 - earH} ${cx + dir * earW} 48Q${cx + dir * 4} 54 ${cx - dir * 6} 46Z`, c, EDGE) +
      p(`M${cx - dir * 3} 46Q${cx + dir * (earW)} ${45 - earH * 0.72} ${cx + dir * (earW - 2)} 48Z`, earIn);
  };
  const mask = isTanuki || isFerret || isPanda
    ? both(el(49, 53, 7, 5, isPanda ? "#8e2c1c" : a, `opacity=".85"`))
    : isCoati
    ? el(60, 62, 7, 6, b) + ln("M60 44v14", b, 2.5)
    : "";
  const cheekTufts = isTanuki || isPanda ? both(p("M38 56L32 58L38 62Z", b, EDGE)) : "";
  const snout = isCoati
    ? el(60, 62, 6.5, 6, b, EDGE) + dot(60, 64, 3, "#261c1a")
    : el(60, 58, 12, 8.5, b) + dot(60, 56, 3.2, "#20181a");
  const leaf = isTanuki ? p("M60 32Q68 20 75 26Q69 36 60 32Z", "#e66a28", EDGE) + ln("M60 32l8 -4", "#7a3210", 1.2) : "";
  const head = wrap("bd-bob",
    ear(-1) + ear(1) +
    el(60, 52, 22, 18, c, EDGE) +
    cheekTufts + mask + snout +
    eye(50, 50, mood, { r: 3.9 }) + eye(70, 50, mood, { r: 3.9 }) +
    blush(41, 79, 57) + smile(60, 61, mood) + leaf);

  const sigCss = act === "signature"
    ? `.bd-s-fx{animation:fxBounce .9s ease-in-out infinite}@keyframes fxBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: tail + body + head,
    neck: [60, 72, 14],
    cap: [60, 32, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-fx" : "",
  });
}
