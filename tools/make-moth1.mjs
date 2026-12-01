// Draws the Kitsune Original manga "Moth Radio, Chapter 1: The 2 A.M. Broadcast" as SVG pages.
// Run: node tools/make-moth1.mjs   (writes public/originals/moth-radio-1/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#192038", NIGHT2 = "#2d3861", CREAM = "#fff6e6", GLOW = "#ffd36b", MINT = "#7fd6c2", CORAL = "#e86b58";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Pip: a small mouse in headphones with a glowing radio dial
function mouse({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -20 -184 q 8 -8 16 0 M 10 -184 q 8 -8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : face === "surprised" ? `<circle cx="-12" cy="-184" r="7" fill="${INK}"/><circle cx="18" cy="-184" r="7" fill="${INK}"/>`
    : `<circle cx="-12" cy="-184" r="5" fill="${INK}"/><circle cx="18" cy="-184" r="5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -30 -40 C -90 -30 -120 -80 -95 -115" stroke="#d99ca6" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-95" rx="46" ry="56" fill="#b8b2be" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="4" cy="-92" rx="26" ry="38" fill="#ece8f0"/>
    <circle cx="-38" cy="-222" r="24" fill="#b8b2be" stroke="${INK}" stroke-width="4.5"/><circle cx="-38" cy="-222" r="14" fill="#e5b8c0"/>
    <circle cx="42" cy="-222" r="24" fill="#b8b2be" stroke="${INK}" stroke-width="4.5"/><circle cx="42" cy="-222" r="14" fill="#e5b8c0"/>
    <ellipse cx="2" cy="-180" rx="42" ry="36" fill="#c7c1cd" stroke="${INK}" stroke-width="5"/>
    <path d="M -44 -180 C -44 -235 48 -235 48 -180" fill="none" stroke="${CORAL}" stroke-width="7"/>
    <rect x="-54" y="-194" width="16" height="32" rx="6" fill="${CORAL}" stroke="${INK}" stroke-width="3"/>
    <rect x="42" y="-194" width="16" height="32" rx="6" fill="${CORAL}" stroke="${INK}" stroke-width="3"/>
    ${eye}
    <circle cx="4" cy="-168" r="6" fill="#e86b58"/>
  </g>`;
}

// Tilda: a bat in a knit scarf listening on a ridge
function bat({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -20 -186 q 7 -7 14 0 M 10 -186 q 7 -7 14 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="-12" cy="-186" r="5.5" fill="${GLOW}"/><circle cx="16" cy="-186" r="5.5" fill="${GLOW}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -20 -120 Q -105 -155 -120 -65 Q -70 -85 -24 -70 Z" fill="#4f4866" stroke="${INK}" stroke-width="4.5"/>
    <path d="M 20 -120 Q 105 -155 120 -65 Q 70 -85 24 -70 Z" fill="#4f4866" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="2" cy="-105" rx="40" ry="54" fill="#5e5678" stroke="${INK}" stroke-width="5"/>
    <path d="M -28 -150 Q 2 -134 32 -150 L 36 -134 Q 2 -118 -32 -134 Z" fill="${MINT}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M -26 -212 L -36 -258 L -6 -222 Z M 30 -212 L 40 -258 L 10 -222 Z" fill="#5e5678" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="2" cy="-184" rx="38" ry="34" fill="#6d648a" stroke="${INK}" stroke-width="5"/>
    ${eye}
  </g>`;
}

const stars = (n, w, h, seed = 1) => { let r = seed, out = ""; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) out += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(rnd() * 2.4 + .6).toFixed(1)}" fill="#fff" opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`; return out; };
const nightSky = (w, h, seed) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${stars(75, w, h * .7, seed)}`;
const tower = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <line x1="-36" y1="0" x2="-22" y2="-180" stroke="#7d84a6" stroke-width="6"/><line x1="36" y1="0" x2="22" y2="-180" stroke="#7d84a6" stroke-width="6"/>
  <line x1="-30" y1="-80" x2="30" y2="-80" stroke="#7d84a6" stroke-width="5"/>
  <rect x="-56" y="-260" width="112" height="86" rx="14" fill="#46507a" stroke="${INK}" stroke-width="5"/>
  <path d="M -64 -260 L 0 -310 L 64 -260 Z" fill="#2d3454" stroke="${INK}" stroke-width="5"/>
  <line x1="0" y1="-310" x2="0" y2="-366" stroke="${INK}" stroke-width="4"/>
  <circle cx="0" cy="-366" r="10" fill="${MINT}"/><circle cx="0" cy="-366" r="28" fill="${MINT}" opacity=".22"/><circle cx="0" cy="-366" r="52" fill="${MINT}" opacity=".1"/>
  <rect x="-24" y="-234" width="48" height="32" rx="4" fill="${GLOW}" stroke="${INK}" stroke-width="3"/>
</g>`;
const radio = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-44" width="140" height="88" rx="10" fill="#5e473a" stroke="${INK}" stroke-width="5"/><rect x="-52" y="-26" width="64" height="36" rx="4" fill="${GLOW}" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="-8" r="14" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><line x1="48" y1="-44" x2="66" y2="-100" stroke="${INK}" stroke-width="4"/></g>`;
const waves = (x, y, c = MINT) => [40, 74, 108].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="10 8" opacity=".65"/>`).join("");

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
const sfx = (x, y, text, { size = 64, rot = -8, color = MINT } = {}) => `<text x="${x}" y="${y}" font-size="${size}" ${FONT} font-weight="900" fill="${color}" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(${rot} ${x} ${y})" letter-spacing="2">${esc(text)}</text>`;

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
  ${nightSky(W, H, 171)}
  <path d="M 0 ${H} L 0 1050 Q 500 940 ${W} 1080 L ${W} ${H} Z" fill="${NIGHT2}"/>
  ${tower(740, 1180, 1.8)}
  ${mouse({ x: 300, y: 1380, s: 2.0, face: "happy" })}
  <rect x="60" y="70" width="660" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="92" ${FONT} font-weight="900" fill="${INK}" letter-spacing="2">MOTH</text>
  <text x="90" y="260" font-size="74" ${FONT} font-weight="900" fill="${CORAL}">RADIO</text>
  <text x="90" y="305" font-size="26" ${FONT} fill="${INK}">Chapter 1 · The 2 A.M. Broadcast</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: 2 a.m.
P(`
  ${panel(M, M, FW, 520, (w, h) => `${nightSky(w, h, 173)}${tower(w / 2, h - 10, 1.2)}${waves(w / 2, 110)}${caption(24, 24, "At two in the morning, Pip climbs the Moonwake water tower to talk to nobody.", { w: 580 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#2b2738"/>${radio(w - 130, h - 70, 1.0)}${mouse({ x: 150, y: h - 14, s: 1.0, face: "calm" })}${bubble(w - 170, 110, "Testing, testing. Is anyone awake in the valley?", { w: 290, size: 22, tail: [210, 210] })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `${nightSky(w, h, 175)}${sfx(w / 2, 170, "hiss…", { size: 54, rot: -6 })}${caption(16, h - 95, "Only moths at the window and static on the dial.", { w: w - 32, size: 20 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `${nightSky(w, h, 177)}<path d="M 0 ${h} L 0 ${h - 140} Q ${w / 2} ${h - 220} ${w} ${h - 120} L ${w} ${h} Z" fill="${NIGHT2}"/>${bat({ x: w - 240, y: h - 40, s: 1.0, face: "happy" })}${radio(240, h - 40, 1.0)}${waves(280, h - 120, GLOW)}${caption(24, 24, "Three miles up the ridge, a pocket radio flickered green.", { w: 560 })}`)}`, 1);

// 2: the reply
P(`
  ${panel(M, M, FW, 540, (w, h) => `${nightSky(w, h, 179)}${bat({ x: 260, y: h - 14, s: 1.1, face: "happy" })}${bubble(w - 280, 130, "Loud and clear from Pine Ridge! Play something slow!", { w: 380, size: 26, tail: [340, 220] })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#2b2738"/>${mouse({ x: 160, y: h - 14, s: 1.05, face: "surprised" })}${sfx(w - 170, 120, "PING!", { size: 54, rot: 8, color: GLOW })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#2b2738"/>${mouse({ x: 160, y: h - 14, s: 1.05, face: "happy" })}${bubble(w - 170, 110, "A listener! Somebody actually wrote back!", { w: 290, size: 24, tail: [220, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `${nightSky(w, h, 181)}${tower(220, h - 10, 1.0)}${waves(220, 100, GLOW)}${bat({ x: w - 240, y: h - 20, s: .95, face: "happy" })}${caption(24, 24, "Every night after that, Moth Radio signed on at two sharp.", { w: 580 })}`)}`, 2);

// 3: end card
P(`
  ${nightSky(W, H, 183)}
  <path d="M 0 ${H} L 0 1120 Q 500 1040 ${W} 1140 L ${W} ${H} Z" fill="${NIGHT2}"/>
  ${mouse({ x: 360, y: 1260, s: 1.5, face: "happy" })}
  ${bat({ x: 640, y: 1260, s: 1.4, face: "happy" })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 1</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="28" ${FONT} fill="${CORAL}">Moth Radio · The 2 A.M. Broadcast</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 3);

const dir = new URL("../public/originals/moth-radio-1/", import.meta.url);
mkdirSync(dir, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir), svg));
console.log(`Wrote ${out.length} pages to ${dir.pathname}`);
