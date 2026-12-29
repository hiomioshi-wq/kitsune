// Nine-Tail Shrine Sanctum art: multi-tailed kitsunes (1 to 9 fanning tails!), foxfire orbs & shrine halos.
import { INK, el, dot, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

function tailCount(id, tier) {
  if (tier === "chase" || tier === "l") return 9;
  if (id === "ks_jade_oracle" || id === "ks_crimson_moon") return 7;
  if (tier === "e") return 5;
  if (id === "ks_emissary") return 2;
  if (tier === "r") return 3;
  return 1;
}

function fanTails(n, c, a) {
  if (n === 1) {
    return `<path d="M74 78Q94 70 92 48Q78 52 72 68Z" fill="${c}" ${EDGE}/>` +
      `<path d="M88 53Q90 48 92 48Q92 55 86 58Z" fill="${a}"/>`;
  }
  const span = Math.min(138, 42 + n * 12);
  let out = "";
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const deg = t * (span / 2);
    const len = 36 + (1 - Math.abs(t)) * 10;
    const tipY = 74 - len;
    out += `<g transform="rotate(${deg.toFixed(1)} 60 74)">` +
      `<path d="M54 74Q51 ${74 - len * 0.55} 60 ${tipY}Q69 ${74 - len * 0.55} 66 74Z" fill="${c}" ${EDGE}/>` +
      `<path d="M56 ${tipY + 10}Q60 ${tipY} 64 ${tipY + 10}Q60 ${tipY + 14} 56 ${tipY + 10}Z" fill="${a}"/>` +
      `</g>`;
  }
  return out;
}

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const n = tailCount(id, tier);
  const halo = (tier === "l" || tier === "chase")
    ? `<circle cx="60" cy="54" r="30" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="4 3" opacity=".82"/>`
    : "";
  const wisps = (tier === "chase" || tier === "l" || id === "ks_foxfire" || id === "ks_ember" || id === "ks_mist")
    ? dot(22, 46, 4.2, a, `opacity=".9"`) + dot(22, 46, 2, "#fff") +
      dot(98, 46, 4.2, a, `opacity=".9"`) + dot(98, 46, 2, "#fff")
    : "";
  const ears = both(p("M44 50L38 30l14 14Z", c, EDGE) + p("M45 48L41 36l9 9Z", a, `opacity=".85"`));
  const collar = `<path d="M46 72q14 6 28 0" fill="none" stroke="#d83838" stroke-width="3.8" stroke-linecap="round"/>` +
    dot(60, 77, 3.8, "#f4c444", EDGE);
  const marks = (tier === "e" || tier === "l" || tier === "chase")
    ? dot(60, 50, 2.3, a) + ln("M52 52q-4 -2 -6 -5M68 52q4 -2 6 -5", a, 1.5)
    : "";
  const body = wrap("bd-bob",
    halo + wisps + fanTails(n, c, a) + ears +
    el(60, 79, 19, 14, c, EDGE) +
    el(60, 82, 12, 9, b) +
    el(60, 61, 17, 14, c, EDGE) +
    el(60, 65, 11, 8, b) +
    marks + collar +
    dot(60, 64, 2.2, INK) +
    eye(51, 58, mood, { r: 2.8 }) + eye(69, 58, mood, { r: 2.8 }) +
    blush(45, 64, 60) +
    (mood === "sleepy" ? ln("M57 68h6", INK, 1.5) : ln("M56 67q4 3 8 0", INK, 1.5)));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 74], cap: [60, 42, 0.85], shadow: true });
}
