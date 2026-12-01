// Draws the Kitsune Original manga "The Tea Shop at the End of the Line, Chapter 1: One Green Button" as SVG pages.
// Run: node tools/make-teashop1.mjs   (writes public/originals/tea-shop-1/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#202a3d", CREAM = "#fff6e6", GLOW = "#ffd36b", MATCHA = "#6da36d", WOOD = "#6e4c36", SEA = "#3b658c";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Bram: a tanuki tea-shop keeper in a matcha apron
function tanuki({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -22 -192 q 8 -8 16 0 M 10 -192 q 8 -8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="-14" cy="-192" r="5.5" fill="${INK}"/><circle cx="18" cy="-192" r="5.5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -30 -55 C -105 -50 -125 -115 -88 -145 C -76 -110 -50 -90 -24 -85 Z" fill="#8b694e" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="0" cy="-108" rx="58" ry="66" fill="#9c785c" stroke="${INK}" stroke-width="5"/>
    <path d="M -38 -144 L 38 -144 L 44 -48 Q 0 -38 -44 -48 Z" fill="${MATCHA}" stroke="${INK}" stroke-width="4"/>
    <circle cx="-36" cy="-224" r="14" fill="#8b694e" stroke="${INK}" stroke-width="4"/><circle cx="38" cy="-224" r="14" fill="#8b694e" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="2" cy="-188" rx="46" ry="38" fill="#d9c6b0" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="-14" cy="-192" rx="16" ry="13" fill="#594333"/><ellipse cx="18" cy="-192" rx="16" ry="13" fill="#594333"/>
    ${eye}
    <circle cx="2" cy="-178" r="6" fill="${INK}"/>
  </g>`;
}

// Young hedgehog traveler
function traveler({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M 10 -158 q 7 -7 14 0 M 36 -158 q 7 -7 14 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="17" cy="-158" r="5" fill="${INK}"/><circle cx="43" cy="-158" r="5" fill="${INK}"/>`;
  const quills = Array.from({ length: 7 }, (_, i) => {
    const a = -2.5 + i * 0.34;
    return `<path d="M ${Math.cos(a - 0.15) * 40} ${-138 + Math.sin(a - 0.15) * 40} L ${(Math.cos(a) * 72).toFixed(0)} ${(-138 + Math.sin(a) * 72).toFixed(0)} L ${Math.cos(a + 0.15) * 40} ${-138 + Math.sin(a + 0.15) * 40} Z" fill="#6b5444" stroke="${INK}" stroke-width="3.5"/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -14 -44 L -18 0 M 14 -44 L 18 0" stroke="#7c6352" stroke-width="9" stroke-linecap="round"/>
    ${quills}
    <ellipse cx="4" cy="-90" rx="44" ry="50" fill="#556b8c" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="24" cy="-154" rx="38" ry="32" fill="#e6d6c3" stroke="${INK}" stroke-width="4.5"/>
    ${eye}
    <circle cx="60" cy="-148" r="5" fill="${INK}"/>
  </g>`;
}

const sky = (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>`;
const sea = (w, h, y) => `<rect y="${y}" width="${w}" height="${h - y}" fill="${SEA}"/>`;
const train = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-84" width="300" height="84" rx="12" fill="#c6533b" stroke="${INK}" stroke-width="5"/><rect x="-130" y="-66" width="60" height="36" rx="4" fill="${GLOW}" stroke="${INK}" stroke-width="3"/><rect x="-40" y="-66" width="60" height="36" rx="4" fill="${GLOW}" stroke="${INK}" stroke-width="3"/><rect x="50" y="-66" width="60" height="36" rx="4" fill="${GLOW}" stroke="${INK}" stroke-width="3"/><circle cx="-100" cy="4" r="14" fill="${INK}"/><circle cx="100" cy="4" r="14" fill="${INK}"/></g>`;
const teacup = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -26 -24 H 26 Q 24 14 0 14 Q -24 14 -26 -24 Z" fill="${CREAM}" stroke="${INK}" stroke-width="4"/><path d="M -12 -36 q 6 -14 0 -24 M 8 -36 q 6 -14 0 -24" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></g>`;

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
  ${sky(W, H)}${sea(W, H, 1020)}
  ${train(720, 1020, 1.5)}
  ${tanuki({ x: 300, y: 1380, s: 2.0, face: "happy" })}
  <rect x="60" y="70" width="700" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="76" ${FONT} font-weight="900" fill="${INK}" letter-spacing="1">THE TEA SHOP</text>
  <text x="90" y="250" font-size="44" ${FONT} font-weight="900" fill="${MATCHA}">AT THE END OF THE LINE</text>
  <text x="90" y="302" font-size="25" ${FONT} fill="${INK}">Chapter 1 · One Green Button</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: last stop
P(`
  ${panel(M, M, FW, 520, (w, h) => `${sky(w, h)}${sea(w, h, 360)}${train(w / 2, 360, 1.2)}${sfx(w / 2 + 180, 180, "chuff!", { size: 52, rot: -6 })}${caption(24, 24, "Where the little seaside train stops, Bram keeps tea hot and a shelf of lost things.", { w: 580 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${tanuki({ x: 160, y: h - 14, s: 1.0, face: "happy" })}${teacup(w - 110, h - 40, 1.2)}${bubble(w - 170, 110, "Roasted barley or matcha?", { w: 280, size: 24, tail: [220, 210] })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${traveler({ x: 150, y: h - 14, s: 1.0 })}${bubble(w - 170, 110, "I'm looking for one green button from Tuesday's train.", { w: 290, size: 22, tail: [220, 220] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="${WOOD}"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${120 + i * 110}" cy="${h / 2}" r="26" fill="${[MATCHA, GLOW, "#c6533b", "#556b8c"][i % 4]}" stroke="${INK}" stroke-width="4"/>`).join("")}${caption(24, 24, "Forty jars of buttons, three umbrellas, and one brass compass.", { w: 560 })}`)}`, 1);

// 2: found
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/><circle cx="${w / 2}" cy="${h / 2}" r="110" fill="${MATCHA}" stroke="${INK}" stroke-width="6"/><circle cx="${w / 2 - 22}" cy="${h / 2 - 22}" r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle cx="${w / 2 + 22}" cy="${h / 2 - 22}" r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle cx="${w / 2 - 22}" cy="${h / 2 + 22}" r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle cx="${w / 2 + 22}" cy="${h / 2 + 22}" r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>${caption(24, 24, "Jar number seven. Sea-glass green, four holes.", { w: 480 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${traveler({ x: 150, y: h - 14, s: 1.05, face: "happy" })}${bubble(w - 170, 110, "That's the exact one! My coat feels whole again!", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${tanuki({ x: 160, y: h - 14, s: 1.0, face: "happy" })}${bubble(w - 170, 110, "Everything finds its owner if you wait at the last stop.", { w: 290, size: 22, tail: [220, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `${sky(w, h)}${sea(w, h, 260)}${train(w - 240, 260, 1.0)}${tanuki({ x: 220, y: h - 14, s: .95, face: "happy" })}${teacup(310, h - 30, 1.0)}${bubble(w / 2, 110, "Same time tomorrow!", { w: 280, size: 26, shout: true })}`)}`, 2);

// 3: end card
P(`
  ${sky(W, H)}${sea(W, H, 1080)}
  ${tanuki({ x: W / 2, y: 1260, s: 1.6, face: "happy" })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 1</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="26" ${FONT} fill="${MATCHA}">The Tea Shop at the End of the Line · One Green Button</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 3);

const dir = new URL("../public/originals/tea-shop-1/", import.meta.url);
mkdirSync(dir, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir), svg));
console.log(`Wrote ${out.length} pages to ${dir.pathname}`);
