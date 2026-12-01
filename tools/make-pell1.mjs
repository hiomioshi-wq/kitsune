// Draws the Kitsune Original manga "Pell's Bindery, Chapter 1: The Book That Held Its Breath" as SVG pages.
// Run: node tools/make-pell1.mjs   (writes public/originals/pells-bindery-1/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#212842", NIGHT2 = "#354066", CREAM = "#fff6e6", GLOW = "#ffd36b", TEAL = "#3d7c7a", RUST = "#c6533b";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Pell: a hedgehog bookbinder in a green apron with round spectacles.
function pell({ x, y, s = 1, flip = false, face = "calm", hold = null }) {
  const eye = face === "happy" ? `<path d="M 14 -195 q 8 -8 16 0 M 44 -195 q 8 -8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : face === "surprised" ? `<circle cx="22" cy="-195" r="7" fill="${INK}"/><circle cx="52" cy="-195" r="7" fill="${INK}"/>`
    : `<circle cx="22" cy="-195" r="5" fill="${INK}"/><circle cx="52" cy="-195" r="5" fill="${INK}"/>`;
  const quills = Array.from({ length: 9 }, (_, i) => {
    const a = -2.6 + i * 0.28;
    const tx = Math.cos(a) * 86, ty = -170 + Math.sin(a) * 86;
    return `<path d="M ${Math.cos(a - 0.15) * 48} ${-170 + Math.sin(a - 0.15) * 48} L ${tx.toFixed(0)} ${ty.toFixed(0)} L ${Math.cos(a + 0.15) * 48} ${-170 + Math.sin(a + 0.15) * 48} Z" fill="#6b5444" stroke="${INK}" stroke-width="3.5"/>`;
  }).join("");
  const held = hold === "book" ? `<g transform="translate(78 -118) rotate(-8)"><rect x="-24" y="-30" width="48" height="60" fill="${RUST}" stroke="${INK}" stroke-width="3.5"/><path d="M -16 -30 v 60" stroke="${GLOW}" stroke-width="3"/></g>` : "";
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -18 -54 L -22 0 M 18 -54 L 22 0" stroke="#7c6352" stroke-width="10" stroke-linecap="round"/>
    ${quills}
    <ellipse cx="4" cy="-108" rx="52" ry="60" fill="#a88e76" stroke="${INK}" stroke-width="5"/>
    <path d="M -32 -140 L 40 -140 L 46 -52 Q 4 -42 -36 -52 Z" fill="${TEAL}" stroke="${INK}" stroke-width="4"/>
    <rect x="-12" y="-110" width="28" height="24" rx="4" fill="#2c5957" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="30" cy="-188" rx="44" ry="38" fill="#e6d6c3" stroke="${INK}" stroke-width="5"/>
    <circle cx="22" cy="-195" r="14" fill="none" stroke="${INK}" stroke-width="3"/>
    <circle cx="52" cy="-195" r="14" fill="none" stroke="${INK}" stroke-width="3"/>
    <line x1="36" y1="-195" x2="38" y2="-195" stroke="${INK}" stroke-width="3"/>
    ${eye}
    <circle cx="72" cy="-182" r="6" fill="${INK}"/>
    ${held}
  </g>`;
}

// Carp librarian from the flooded reservoir, in spectacles
function carp({ x, y, s = 1, flip = false }) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -30 -90 L -75 -135 L -65 -55 Z" fill="#e07b4f" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="0" cy="-110" rx="56" ry="70" fill="#e8945a" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="14" cy="-105" rx="28" ry="46" fill="#f7dec2"/>
    <circle cx="24" cy="-145" r="15" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
    <circle cx="26" cy="-145" r="5" fill="${INK}"/>
    <path d="M 48 -124 q 10 6 0 14" stroke="${INK}" stroke-width="4" fill="none"/>
  </g>`;
}

const stars = (n, w, h, seed = 1) => { let r = seed, out = ""; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) out += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(rnd() * 2.4 + .6).toFixed(1)}" fill="#fff" opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`; return out; };
const nightSky = (w, h, seed) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${stars(60, w, h * .65, seed)}`;
const arch = (w, h) => `<path d="M 0 ${h} V 120 Q ${w / 2} -40 ${w} 120 V ${h} Z" fill="none" stroke="${INK}" stroke-width="10"/>`;
const shelves = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#4d3b30" stroke="${INK}" stroke-width="4"/>${[0.33, 0.66].map((f) => `<line x1="0" y1="${h * f}" x2="${w}" y2="${h * f}" stroke="${INK}" stroke-width="4"/>`).join("")}${Array.from({ length: 14 }, (_, i) => `<rect x="${10 + (i % 7) * (w / 7.5)}" y="${i < 7 ? h * 0.07 : h * 0.4}" width="${w / 9}" height="${h * 0.24}" fill="${[RUST, TEAL, "#d99b38", "#5b6da8"][i % 4]}" stroke="${INK}" stroke-width="2"/>`).join("")}</g>`;

function wrap(text, max) { const out = []; let line = ""; for (const w of text.split(" ")) { if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w; } if (line.trim()) out.push(line.trim()); return out; }
function bubble(x, y, text, { w = 300, tail = null, think = false, size = 28, shout = false } = {}) {
  const lines = wrap(text, Math.max(8, Math.floor(w / (size * .6))));
  const h = lines.length * size * 1.25 + 40;
  const t = tail ? (think ? `<circle cx="${tail[0]}" cy="${tail[1]}" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="${(tail[0] + x) / 2}" cy="${(tail[1] + y + h / 2) / 2}" r="14" fill="#fff" stroke="${INK}" stroke-width="4"/>`
    : `<path d="M ${x - 26} ${y + h / 2 - 6} L ${tail[0]} ${tail[1]} L ${x + 22} ${y + h / 2 - 10}" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`) : "";
  const shape = shout ? `<path d="${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1 : 1.18; return `${i ? "L" : "M"} ${x + Math.cos(a) * (w / 2 + 14) * r} ${y + Math.sin(a) * (h / 2 + 12) * r}`; }).join(" ")} Z" fill="#fff" stroke="${INK}" stroke-width="5"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 18}" ry="${h / 2 + 6}" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  const cover = tail && !think ? `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 14}" ry="${h / 2 + 2}" fill="#fff"/>` : "";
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
  ${nightSky(W, H, 151)}
  <rect y="980" width="${W}" height="520" fill="#2b2738"/>
  ${shelves(120, 620, 260, 420)}
  ${shelves(620, 620, 260, 420)}
  <circle cx="${W / 2}" cy="760" r="180" fill="${GLOW}" opacity=".18"/>
  ${pell({ x: 460, y: 1360, s: 2.1, face: "happy", hold: "book" })}
  <rect x="60" y="70" width="660" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="88" ${FONT} font-weight="900" fill="${INK}" letter-spacing="2">PELL'S</text>
  <text x="90" y="260" font-size="74" ${FONT} font-weight="900" fill="${TEAL}">BINDERY</text>
  <text x="90" y="305" font-size="26" ${FONT} fill="${INK}">Chapter 1 · The Book That Held Its Breath</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: under the bridge
P(`
  ${panel(M, M, FW, 520, (w, h) => `${nightSky(w, h, 153)}${arch(w, h)}${shelves(80, 180, 240, 320)}${pell({ x: w / 2, y: h - 14, s: 1.15, face: "calm", hold: "book" })}${caption(24, 24, "Under the stone arch of Moonwake Bridge, Pell mends books that forgot their spines.", { w: 580 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${carp({ x: 170, y: h - 14, s: 1.0 })}${bubble(w - 170, 120, "Twenty years overdue, and completely waterlogged.", { w: 290, size: 22, tail: [230, 230] })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${pell({ x: 160, y: h - 14, s: 1.0, face: "surprised" })}${bubble(w - 170, 120, "Not waterlogged. It's holding its breath!", { w: 290, size: 24, tail: [220, 220] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><circle cx="${w / 2}" cy="${h / 2}" r="160" fill="${GLOW}" opacity=".24"/><rect x="${w / 2 - 140}" y="110" width="280" height="200" fill="${TEAL}" stroke="${INK}" stroke-width="6"/>${sfx(w / 2 + 90, 140, "hummm", { size: 46, rot: -6 })}${caption(24, 24, "If you put your ear to the cloth, you could hear a lake.", { w: 540 })}`)}`, 1);

// 2: the repair
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${shelves(60, 80, 200, 440)}${shelves(w - 260, 80, 200, 440)}${pell({ x: w / 2, y: h - 14, s: 1.05, face: "calm", hold: "book" })}${caption(24, 24, "Linen thread, beeswax, and one dry afternoon.", { w: 480 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${sfx(w / 2, 160, "stitch!", { size: 54, rot: -8, color: RUST })}${caption(16, h - 100, "Three kettle stitches along the back, slow and even.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${pell({ x: 160, y: h - 14, s: 1.05, face: "happy", hold: "book" })}${bubble(w - 170, 110, "There. Now you can let go.", { w: 280, size: 24, tail: [220, 220] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 113) % w}" cy="${(i * 61) % h}" r="${2 + (i % 3)}" fill="${GLOW}" opacity=".75"/>`).join("")}${sfx(w / 2 - 80, h / 2, "WHOOSH!", { size: 68, rot: -4 })}${caption(24, 24, "A cool breeze of pine and summer rain blew straight out of chapter four.", { w: 620 })}`)}`, 2);

// 3: the carp's receipt
P(`
  ${panel(M, M, half, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${carp({ x: 170, y: h - 14, s: 1.05 })}${bubble(w - 170, 120, "Remarkable! The fine is hereby waived.", { w: 290, size: 22, tail: [230, 220] })}`)}
  ${panel(M + half + G, M, half, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${pell({ x: 160, y: h - 14, s: 1.0, face: "happy" })}${bubble(w - 170, 120, "Just bring me the next one that hums.", { w: 290, size: 22, tail: [220, 220] })}`)}
  ${panel(M, M + 500 + G, FW, 500, (w, h) => `${nightSky(w, h, 155)}${shelves(140, 140, 240, 340)}${shelves(w - 380, 140, 240, 340)}${pell({ x: w / 2, y: h - 14, s: 1.05, face: "happy", hold: "book" })}${caption(24, 24, "At Moonwake Bridge, every mended book leaves a little light behind.", { w: 580 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><g transform="translate(${w / 2} ${h / 2})"><rect x="-130" y="-85" width="260" height="170" fill="${TEAL}" stroke="${INK}" stroke-width="6"/><text x="0" y="10" text-anchor="middle" font-size="28" ${FONT} font-weight="800" fill="${GLOW}">PELL'S BINDERY</text></g>${bubble(w - 240, 120, "Open till dawn.", { w: 260, size: 26, shout: true })}`)}`, 3);

// 4: end card
P(`
  ${nightSky(W, H, 159)}
  <rect y="1080" width="${W}" height="420" fill="#2b2738"/>
  ${pell({ x: W / 2, y: 1260, s: 1.6, face: "happy", hold: "book" })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 1</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="28" ${FONT} fill="${TEAL}">Pell's Bindery · The Book That Held Its Breath</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 4);

const dir = new URL("../public/originals/pells-bindery-1/", import.meta.url);
mkdirSync(dir, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir), svg));
console.log(`Wrote ${out.length} pages to ${dir.pathname}`);
