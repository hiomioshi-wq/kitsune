// Pinecone Scale Conservatory art: armored pangolins with overlapping diamond pinecone scales, curled tails & astrolabe halos.
import { INK, el, dot, p, ln, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`;

function scaleTile(x, y, w, h, fill, rim) {
  return `<path d="M${x} ${y - h}L${x + w} ${y}L${x} ${y + h}L${x - w} ${y}Z" fill="${fill}" stroke="${rim}" stroke-width="1.05" stroke-linejoin="round"/>`;
}

function backScales(c, a, tier) {
  const high = tier === "l" || tier === "chase";
  const rim = high ? a : INK;
  const rows = [
    { y: 65, xs: [51, 60, 69], w: 5.5, h: 4.5 },
    { y: 71, xs: [46, 55.5, 64.5, 74], w: 5.5, h: 4.6 },
    { y: 77, xs: [43, 52, 60, 68, 77], w: 5.2, h: 4.4 },
    { y: 82, xs: [47, 56, 64, 73], w: 4.8, h: 3.9 },
  ];
  let out = "";
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let i = 0; i < row.xs.length; i++) {
      const fill = ((r + i) % 2 === 0 && (tier === "e" || high)) ? a : c;
      out += scaleTile(row.xs[i], row.y, row.w, row.h, fill, rim);
    }
  }
  return out;
}

function tailScales(c, a, tier) {
  const rim = (tier === "l" || tier === "chase") ? a : INK;
  return (
    `<path d="M74 82Q96 80 99 63Q94 56 87 61Q86 71 73 72Z" fill="${c}" ${EDGE}/>` +
    scaleTile(84, 74, 4.4, 3.6, a, rim) +
    scaleTile(91, 70, 4, 3.3, c, rim) +
    scaleTile(94, 63.5, 3.3, 2.9, a, rim)
  );
}

export default function art({ id, tier, name, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const isChase = tier === "chase";
  const isLegend = tier === "l" || isChase;
  const isEpic = tier === "e" || isLegend;

  // Celestial / astrolabe halo for Legendary & Chase pangolins
  const halo = isLegend
    ? `<circle cx="60" cy="60" r="31" fill="none" stroke="${a}" stroke-width="${isChase ? 2.2 : 1.7}" stroke-dasharray="${isChase ? "5 3 2 3" : "4 4"}" opacity=".85"/>` +
      (id === "pn_astrolabe" || isChase
        ? `<ellipse cx="60" cy="60" rx="35" ry="12" transform="rotate(-18 60 60)" fill="none" stroke="${a}" stroke-width="1.3" opacity=".68"/>`
        : "")
    : "";

  // Floating lantern / ember sparks on higher tiers
  const sparks = (isEpic || id === "pn_amber" || id === "pn_lantern")
    ? dot(24, 52, 3.5, a, `opacity=".88"`) + dot(24, 52, 1.5, "#fff") +
      dot(96, 48, 3.2, a, `opacity=".88"`) + dot(96, 48, 1.4, "#fff") +
      (isChase ? dot(32, 34, 2.4, a) + dot(88, 34, 2.4, "#fff") : "")
    : "";

  // Little rounded ears peeking behind head armor
  const ears = el(44, 49, 4.4, 5.2, c, EDGE) + el(44, 49.5, 2.2, 2.8, b) +
               el(76, 49, 4.4, 5.2, c, EDGE) + el(76, 49.5, 2.2, 2.8, b);

  // Cute curved front claws tucked beneath belly
  const claws = p("M47 89l-4 4 2-5M51 90l-3 4 1-5", b, EDGE) +
                p("M73 89l4 4-2-5M69 90l3 4-1-5", b, EDGE);

  // Iconic pointed pangolin snout and brow crest
  const headPlate = p("M43 57Q60 41 77 57Q74 63 60 63Q46 63 43 57Z", c, EDGE) +
    scaleTile(52, 53, 4.2, 3, a, isLegend ? a : INK) +
    scaleTile(60, 50, 4.6, 3.2, c, isLegend ? a : INK) +
    scaleTile(68, 53, 4.2, 3, a, isLegend ? a : INK);

  const snout = p("M53 60L60 72L67 60Z", b, EDGE) + dot(60, 68.5, 2.1, INK);

  // Collar bell or crest gem for rare+
  const gem = isEpic
    ? scaleTile(60, 59, 3, 2.6, a, "#fff")
    : "";

  // Special cracks glow for geode / kintsugi / ember
  const innerGlow = (id === "pn_geode" || id === "pn_kintsugi" || id === "pn_ember")
    ? ln("M48 68l5 6-3 7M72 67l-4 7 3 6", a, 1.8)
    : "";

  const body = wrap("bd-bob",
    halo +
    sparks +
    tailScales(c, a, tier) +
    claws +
    // Armored arched back body
    el(60, 76, 22, 16, c, EDGE) +
    backScales(c, a, tier) +
    innerGlow +
    // Soft belly peek
    el(60, 86, 13, 6.5, b, `opacity=".92"`) +
    // Head
    ears +
    el(60, 58, 16.5, 13, b, EDGE) +
    headPlate +
    gem +
    snout +
    eye(50, 58.5, mood, { r: 2.6 }) +
    eye(70, 58.5, mood, { r: 2.6 }) +
    blush(45, 62.5, 60) +
    (mood === "sleepy" ? ln("M57 65h6", INK, 1.3) : ""));

  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 73], cap: [60, 40, 0.86], shadow: true });
}
