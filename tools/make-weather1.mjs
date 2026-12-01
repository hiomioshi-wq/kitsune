// Draws the Kitsune Original manga "The Weather Cartographer, Chapter 1: The Storm on the Edge of the Map" as SVG pages.
// Run: node tools/make-weather1.mjs   (writes public/originals/weather-cartographer-1/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", SKY = "#2a3b59", CREAM = "#fff6e6", GLOW = "#ffd36b", TEAL = "#5ea3a3", CORAL = "#e06d53";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Odo: river otter cartographer in a brass-buttoned coat
function otter({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -22 -208 q 8 -8 16 0 M 10 -208 q 8 -8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="-14" cy="-208" r="5.5" fill="${INK}"/><circle cx="18" cy="-208" r="5.5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -28 -65 C -95 -60 -115 -115 -80 -140 C -70 -105 -45 -90 -20 -85 Z" fill="#6b5240" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="0" cy="-115" rx="52" ry="66" fill="#46637a" stroke="${INK}" stroke-width="5"/>
    <circle cx="-10" cy="-130" r="4" fill="${GLOW}"/><circle cx="-10" cy="-100" r="4" fill="${GLOW}"/><circle cx="-10" cy="-70" r="4" fill="${GLOW}"/>
    <circle cx="-38" cy="-228" r="14" fill="#6b5240" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="-228" r="14" fill="#6b5240" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="2" cy="-205" rx="46" ry="38" fill="#8b6f58" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="2" cy="-194" rx="28" ry="20" fill="#e6dcc8" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="2" cy="-198" rx="8" ry="5" fill="${INK}"/>
    ${eye}
  </g>`;
}

// Puffin apprentice
function puffin({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "surprised" ? `<circle cx="14" cy="-168" r="6" fill="${INK}"/>` : `<circle cx="14" cy="-168" r="4.5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -10 -40 L -14 0 M 10 -40 L 14 0" stroke="${CORAL}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="0" cy="-90" rx="42" ry="52" fill="#2b2e42" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="10" cy="-88" rx="24" ry="40" fill="#fff"/>
    <circle cx="8" cy="-166" r="32" fill="#2b2e42" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="16" cy="-166" rx="20" ry="18" fill="#fff"/>
    <path d="M 32 -174 L 74 -162 L 32 -150 Z" fill="${CORAL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${eye}
  </g>`;
}

const mapScroll = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="8" fill="${CREAM}" stroke="${INK}" stroke-width="5"/><path d="M 30 ${h * .7} Q ${w * .35} ${h * .3} ${w * .6} ${h * .55} T ${w - 30} ${h * .35}" stroke="${TEAL}" stroke-width="4" fill="none" stroke-dasharray="10 6"/><circle cx="${w * .78}" cy="${h * .38}" r="26" fill="none" stroke="${CORAL}" stroke-width="4"/><path d="M ${w * .78 - 18} ${h * .38} q 18 -20 36 0" stroke="${CORAL}" stroke-width="3" fill="none"/></g>`;

function wrap(text, max) { const out = []; let line = ""; for (const w of text.split(" ")) { if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w; } if (line.trim()) out.push(line.trim()); return out; }
function bubble(x, y, text, { w = 300, tail = null, size = 28, shout = false } = {}) {
  const lines = wrap(text, Math.max(8, Math.floor(w / (size * .6))));
  const h = lines.length * size * 1.25 + 40;
  const t = tail ? `<path d="M ${x - 26} ${y + h / 2 - 6} L ${tail[0]} ${tail[1]} L ${x + 22} ${y + h / 2 - 10}" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` : "";
  const shape = shout ? `<path d="${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1 : 1.18; return `${i ? "L" : "M"} ${x + Math.cos(a) * (w / 2 + 14) * r} ${y + Math.sin(a) * (h / 2 + 12) * r}`; }).join(" ")} Z" fill="#fff" stroke="${INK}" stroke-width="5"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 18}" ry="${h / 2 + 6}" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  const cover = tail ? `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 14}" ry="${h / 2 + 2}" fill="#fff"/>` : "";
  return `${t}${shape}${cover}<text x="${x}" y="${y - (lines.length - 1) * size * .62 + size * .35}" text-anchor="middle" font-size="${size}" ${FONT} font-weight="${shout ? 800 : 600}" fill="${INK}">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.25 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
}
function caption(x, y, text, { w = 420, size = 24, dark = false } = {}) {
  const lines = wrap(text, Math.floor(w / (size * .5)));
  const h = lines.length * size * 1.3 + 26;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${dark ? INK : CREAM}" stroke="${INK}" stroke-width="4"/><text x="${x + 16}" y="${y + size + 6}" font-size="${size}" ${FONT} font-style="italic" fill="${dark ? CREAM : INK}">${lines.map((l, i) => `<tspan x="${x + 16}" dy="${i ? size * 1.3 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
}
const sfx = (x, y, text, { size = 64, rot = -8, color = GLOW } = {}) => `<text x="${x}" y="${y}" font-size="${size}" ${FONT} font-weight="900" fill="${color}" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(${rot} ${x} ${y})" letter-spacing="2">${esc(text)}</text>`;

function panel(x, y, w, h, inner) {
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${inner(w, h)}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="8"/>`;
}
const page = (body, n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${body}
  ${n ? `<text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="20" ${FONT} fill="#888">${n}</text>` : ""}</svg>`;
const M = 36, G = 22;
const FW = W - 2 * M, half = (FW - G) / 2;

const out = [];
const P = (body, n) => out.push(page(body, n));

// Cover
P(`
  <rect width="${W}" height="${H}" fill="${SKY}"/>
  <rect y="1020" width="${W}" height="480" fill="#1d2c45"/>
  ${mapScroll(180, 560, 640, 360)}
  ${otter({ x: 320, y: 1380, s: 1.9, face: "happy" })}
  ${puffin({ x: 700, y: 1380, s: 1.8, flip: true })}
  <rect x="60" y="70" width="700" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="160" font-size="68" ${FONT} font-weight="900" fill="${INK}">THE WEATHER</text>
  <text x="90" y="242" font-size="54" ${FONT} font-weight="900" fill="${TEAL}">CARTOGRAPHER</text>
  <text x="90" y="302" font-size="25" ${FONT} fill="${INK}">Chapter 1 · The Storm on the Edge of the Map</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: mapping fog
P(`
  ${panel(M, M, FW, 520, (w, h) => `<rect width="${w}" height="${h}" fill="${SKY}"/>${mapScroll(120, 110, w - 240, 300)}${caption(24, 24, "Odo maps things that move: fog, frost, and a drizzle that has lasted 140 years.", { w: 600 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${puffin({ x: 150, y: h - 14, s: 1.05, face: "surprised" })}${bubble(w - 170, 110, "Master Odo! What's this red spiral in the corner?", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${otter({ x: 160, y: h - 14, s: 1.0 })}${bubble(w - 170, 110, "That's a storm that isn't due for another lifetime.", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="${SKY}"/>${sfx(w / 2, 160, "WHOOOOSH!", { size: 62, rot: -5, color: CORAL })}${caption(24, h - 100, "Outside the window, the weather vane spun north—eighty years early.", { w: 580 })}`)}`, 1);

// 2: charting it
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${otter({ x: 240, y: h - 14, s: 1.0, face: "happy" })}${puffin({ x: w - 240, y: h - 14, s: 1.0, flip: true })}${caption(24, 24, "Fresh ink, brass dividers, and two cups of ginger tea.", { w: 540 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${mapScroll(40, 90, w - 80, 260)}${caption(16, h - 90, "If a storm arrives early, you give it a clean harbour on the page.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="${SKY}"/>${puffin({ x: 160, y: h - 14, s: 1.05 })}${bubble(w - 170, 110, "It blew right past us—without dropping a single shingle!", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${otter({ x: 260, y: h - 14, s: .95, face: "happy" })}${puffin({ x: w - 260, y: h - 14, s: .95, flip: true })}${bubble(w / 2, 110, "Clear skies till Tuesday!", { w: 300, size: 28, shout: true })}`)}`, 2);

// 3: end card
P(`
  <rect width="${W}" height="${H}" fill="${SKY}"/>
  <rect y="1080" width="${W}" height="420" fill="#1d2c45"/>
  ${otter({ x: 380, y: 1260, s: 1.5, face: "happy" })}
  ${puffin({ x: 640, y: 1260, s: 1.4, flip: true })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 1</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="26" ${FONT} fill="${TEAL}">The Weather Cartographer · The Storm on the Edge of the Map</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 3);

const dir = new URL("../public/originals/weather-cartographer-1/", import.meta.url);
mkdirSync(dir, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir), svg));
console.log(`Wrote ${out.length} pages to ${dir.pathname}`);
