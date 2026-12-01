// Draws the Kitsune Original manga "Nine Umbrellas, Chapter 1: The Umbrella That Knew the Way" as SVG pages.
// Run: node tools/make-umbrellas1.mjs   (writes public/originals/nine-umbrellas-1/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#212645", CREAM = "#fff6e6", GLOW = "#ffd36b", CORAL = "#c64b4b", BLUE = "#4b7ec6";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Tamba: the old badger umbrella-maker
function badger({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -8 -170 q 6 -6 12 0 M 18 -170 q 6 -6 12 0" stroke="#fff" stroke-width="3.5" fill="none"/>`
    : `<circle cx="-2" cy="-170" r="4.5" fill="#fff"/><circle cx="24" cy="-170" r="4.5" fill="#fff"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <ellipse cx="0" cy="-80" rx="70" ry="80" fill="#7d7f86" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="10" cy="-170" rx="50" ry="42" fill="#efeee9" stroke="${INK}" stroke-width="5"/>
    <path d="M -20 -205 Q 10 -190 -10 -140 M 40 -205 Q 10 -190 30 -140" stroke="#3b3c42" stroke-width="16" fill="none"/>
    ${eye}
    <circle cx="11" cy="-148" r="7" fill="${INK}"/>
    <path d="M 40 -80 L 110 -230" stroke="#6b4a2b" stroke-width="6"/>
    <path d="M 20 -230 Q 110 -320 200 -230 Z" fill="${CORAL}" stroke="${INK}" stroke-width="5"/>
    <path d="M 110 -230 L 110 -290 M 65 -232 L 85 -284 M 155 -232 L 135 -284" stroke="${INK}" stroke-width="2" opacity=".5"/>
  </g>`;
}

const umbrella = (x, y, c = CORAL, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><line x1="0" y1="0" x2="0" y2="90" stroke="#6b4a2b" stroke-width="5"/><path d="M -52 0 Q 0 -64 52 0 Z" fill="${c}" stroke="${INK}" stroke-width="4"/></g>`;
const rain = (w, h) => Array.from({ length: 50 }, (_, i) => `<line x1="${(i * 97) % w}" y1="${(i * 53) % h}" x2="${(i * 97) % w - 10}" y2="${(i * 53) % h + 36}" stroke="#bcd" stroke-width="3" opacity=".5"/>`).join("");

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
  <rect width="${W}" height="${H}" fill="${NIGHT}"/>${rain(W, H)}
  ${Array.from({ length: 9 }, (_, i) => umbrella(110 + i * 96, 560 + (i % 2) * 50, [CORAL, GLOW, BLUE, "#6bb06b", "#9b6bc6"][i % 5], .9)).join("")}
  ${badger({ x: 380, y: 1380, s: 2.0, face: "happy" })}
  <rect x="60" y="70" width="660" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="88" ${FONT} font-weight="900" fill="${INK}" letter-spacing="2">NINE</text>
  <text x="90" y="255" font-size="68" ${FONT} font-weight="900" fill="${CORAL}">UMBRELLAS</text>
  <text x="90" y="305" font-size="25" ${FONT} fill="${INK}">Chapter 1 · The Umbrella That Knew the Way</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: the rack
P(`
  ${panel(M, M, FW, 520, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${Array.from({ length: 9 }, (_, i) => umbrella(80 + i * 100, 160, [CORAL, GLOW, BLUE, "#6bb06b", "#9b6bc6"][i % 5], .9)).join("")}${caption(24, h - 105, "Tamba keeps nine painted umbrellas behind the counter. None of them are for sale.", { w: 600 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${badger({ x: 160, y: h - 14, s: 1.0 })}${bubble(w - 170, 110, "Ask for one by name, and it will take you somewhere.", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${rain(w, h)}${umbrella(w / 2, h / 2, BLUE, 1.5)}${sfx(w / 2 + 70, 140, "snap!", { size: 52, rot: -6 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${rain(w, h)}${umbrella(w / 2, 160, BLUE, 1.3)}${caption(24, h - 100, "Number four is called East Wind. It always opens toward the sea.", { w: 560 })}`)}`, 1);

// 2: landing
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/><rect y="360" width="${w}" height="180" fill="${BLUE}"/>${badger({ x: 260, y: h - 14, s: 1.05, face: "happy" })}${caption(24, 24, "When the rain stopped, the harbour was right where the umbrella promised.", { w: 580 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${umbrella(w / 2, h / 2, BLUE, 1.4)}${caption(16, h - 90, "Folded neatly, it waited by the door.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${badger({ x: 160, y: h - 14, s: 1.0, face: "happy" })}${bubble(w - 170, 110, "Eight left on the rack. Who's next?", { w: 280, size: 24, tail: [220, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${Array.from({ length: 8 }, (_, i) => umbrella(110 + i * 100, 160, [CORAL, GLOW, "#6bb06b", "#9b6bc6"][i % 4], .85)).join("")}${bubble(w / 2, h - 110, "Bring it back dry!", { w: 280, size: 28, shout: true })}`)}`, 2);

// 3: end card
P(`
  <rect width="${W}" height="${H}" fill="${NIGHT}"/>
  ${badger({ x: W / 2, y: 1260, s: 1.6, face: "happy" })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 1</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="28" ${FONT} fill="${CORAL}">Nine Umbrellas · The Umbrella That Knew the Way</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 3);

const dir = new URL("../public/originals/nine-umbrellas-1/", import.meta.url);
mkdirSync(dir, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir), svg));
console.log(`Wrote ${out.length} pages to ${dir.pathname}`);
