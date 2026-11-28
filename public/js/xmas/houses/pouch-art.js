// Prickle & Pouch Loft art: hedgehogs, gliders, chinchillas, capybaras, quokkas, koalas & wombats.
import { INK, el, dot, p, ln, dots, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3.5} ${y + 2}q3.5 -3 7 0`, INK, 1.6)
  : mood === "sleepy" ? ln(`M${x - 2.5} ${y}h5`, INK, 1.6)
  : ln(`M${x - 4} ${y}q4 4 8 0`, INK, 1.6);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0, act = "" }) {
  const k = String(id).replace(/^po_/, "");
  const isSpiky = ["hedgehog", "longear", "echidna", "tenrec", "albino"].includes(k);
  const isCapy = ["capybara", "goldcapy", "wombat"].includes(k);
  const isGlider = ["glider", "flysquirrel", "jerboa"].includes(k);
  const isKoala = k === "koala";
  const isChinchilla = k === "chinchilla";

  if (isSpiky) {
    let quills = "";
    for (let ang = -150; ang <= -30; ang += 18) {
      const rad = (ang * Math.PI) / 180;
      const x1 = 60 + Math.cos(rad) * 28, y1 = 80 + Math.sin(rad) * 28;
      const x2 = 60 + Math.cos(rad) * 40, y2 = 80 + Math.sin(rad) * 40;
      quills += p(`M${x1 - 5} ${y1}L${x2} ${y2}L${x1 + 5} ${y1}Z`, k === "tenrec" ? a : c, EDGE);
    }
    const ear = k === "longear" ? both(el(34, 62, 6, 12, b, EDGE)) : both(dot(39, 68, 5, b, EDGE));
    const body = wrap("bd-breathe",
      quills +
      el(60, 88, 28, 24, c, EDGE) +
      el(60, 92, 20, 18, b) +
      ear +
      (k === "echidna" ? el(60, 88, 4.5, 11, a, EDGE) : dot(60, 84, 3.6, a)) +
      eye(49, 78, mood, { r: 3.6 }) + eye(71, 78, mood, { r: 3.6 }) +
      blush(41, 79, 84) + smile(60, 90, mood) +
      el(44, 112, 5.5, 4, b, EDGE) + el(76, 112, 5.5, 4, b, EDGE));
    return frame({ name, size, tier, accent: a, stage, body, neck: [60, 98, 16], cap: [60, 48, 0.85] });
  }

  const tail = isGlider || isChinchilla
    ? wrap("bd-wag", p("M70 98Q104 94 106 58Q114 72 98 102Q82 112 68 106Z", c, EDGE))
    : k === "treekanga"
    ? wrap("bd-wag", ln("M68 102Q98 108 108 72", c, 7) + ln("M76 102l6 -6M90 98l6 -6M100 88l6 -6", a, 3))
    : "";

  const cape = (k === "glider" || k === "flysquirrel")
    ? both(p("M38 78Q24 90 36 106L46 102Z", b, EDGE))
    : "";

  const body = wrap("bd-breathe",
    cape +
    el(60, 92, isCapy ? 25 : 20, 22, c, EDGE) +
    el(60, 95, isCapy ? 16 : 13, 15, b) +
    el(48, 112, 6, 4.2, a, EDGE) + el(72, 112, 6, 4.2, a, EDGE));

  const ears = isKoala
    ? both(dot(36, 48, 10, c, EDGE) + dot(36, 48, 6, b))
    : (isChinchilla || k === "jerboa" || k === "bilby")
    ? both(el(41, 34, 7.5, k === "bilby" ? 18 : 13, c, EDGE) + el(41, 34, 4, k === "bilby" ? 13 : 9, "#ffb8c8"))
    : both(dot(42, 42, 6.5, c, EDGE));

  const yuzu = isCapy ? dot(60, 32, 7.5, "#ff9a28", EDGE) + p("M60 25l4 -4l2 4Z", "#4ca84a") : "";
  const nose = isKoala ? el(60, 56, 5.5, 7.5, "#26242c") : isCapy ? el(60, 62, 11, 7.5, b, EDGE) + dot(60, 58, 3.2, "#3a281e") : dot(60, 57, 3.2, "#ff7c98");

  const head = wrap("bd-bob",
    ears +
    el(60, 54, isCapy ? 23 : 21, 18, c, EDGE) +
    (k === "glider" ? ln("M60 36v18", a, 2.5) : "") +
    nose + yuzu +
    eye(50, 51, mood, { r: 3.9 }) + eye(70, 51, mood, { r: 3.9 }) +
    blush(41, 79, 59) + smile(60, 63, mood));

  const sigCss = act === "signature"
    ? `.bd-s-po{animation:poBounce 1s ease-in-out infinite}@keyframes poBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`
    : "";
  return frame({
    name, size, tier, accent: a, stage,
    body: tail + body + head,
    neck: [60, 72, 14],
    cap: [60, 34, 0.85],
    css: sigCss,
    wrapClass: act === "signature" ? "bd-s-po" : "",
  });
}
