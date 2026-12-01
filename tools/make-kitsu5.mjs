// Draws the Kitsune Original manga "Kitsu Delivers, Chapter 5: The Bell Tower at High Tide" as SVG pages.
// Run: node tools/make-kitsu5.mjs   (writes public/originals/kitsu-delivers-5/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#262b4f", NIGHT2 = "#3a4170", FOX = "#e0702f", FOX2 = "#b8521b", CREAM = "#fff6e6", SCARF = "#c8283a", GLOW = "#ffd36b", SEA = "#2c4c73";
const FONT = `font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function kitsu({ x, y, s = 1, flip = false, face = "calm", lantern = true, walk = false, hold = null }) {
  const eye = face === "happy" ? `<path d="M 52 -238 q 9 -9 18 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : face === "surprised" ? `<circle cx="61" cy="-238" r="8" fill="${INK}"/><circle cx="64" cy="-241" r="2.5" fill="#fff"/>`
    : face === "determined" ? `<path d="M 50 -246 l 20 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="62" cy="-234" r="5.5" fill="${INK}"/>`
    : `<circle cx="61" cy="-236" r="6" fill="${INK}"/>`;
  const mouth = face === "surprised" ? `<ellipse cx="88" cy="-205" rx="5" ry="7" fill="${INK}"/>` : face === "happy" ? `<path d="M 80 -208 q 8 8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>` : "";
  const legA = walk ? `<path d="M -18 -70 L -40 0" stroke="${FOX2}" stroke-width="18" stroke-linecap="round"/>` : `<path d="M -18 -70 L -22 0" stroke="${FOX2}" stroke-width="18" stroke-linecap="round"/>`;
  const legB = walk ? `<path d="M 18 -70 L 38 -4" stroke="${FOX2}" stroke-width="18" stroke-linecap="round"/>` : `<path d="M 18 -70 L 22 0" stroke="${FOX2}" stroke-width="18" stroke-linecap="round"/>`;
  const lant = lantern ? `<path d="M 10 -150 L 150 -230" stroke="#6b4a2b" stroke-width="7" stroke-linecap="round"/>
      <circle cx="150" cy="-185" r="62" fill="${GLOW}" opacity=".28"/>
      <line x1="150" y1="-230" x2="150" y2="-214" stroke="${INK}" stroke-width="3"/>
      <rect x="128" y="-214" width="44" height="58" rx="18" fill="${GLOW}" stroke="${INK}" stroke-width="4"/>
      <path d="M 130 -195 h 40 M 130 -176 h 40" stroke="${INK}" stroke-width="2" opacity=".5"/>` : "";
  const held = hold === "boat" ? `<g transform="translate(88 -144) rotate(-6)"><path d="M -34 0 L 34 0 L 20 22 L -20 22 Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/><path d="M -18 0 L 0 -24 L 18 0 Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/></g>`
    : hold === "key" ? `<g transform="translate(88 -144) rotate(-25)"><circle cx="-14" cy="0" r="14" fill="${GLOW}" stroke="${INK}" stroke-width="3.5"/><path d="M 0 0 h 34 M 22 0 v 12 M 32 0 v 12" stroke="${INK}" stroke-width="4"/></g>` : "";
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -40 -95 C -150 -110 -170 -230 -95 -250 C -110 -190 -80 -150 -30 -130 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M -95 -250 C -120 -230 -122 -205 -112 -188 C -100 -205 -95 -225 -95 -250 Z" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${legA}${legB}
    <ellipse cx="0" cy="-115" rx="52" ry="62" fill="${FOX}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="14" cy="-108" rx="26" ry="40" fill="${CREAM}"/>
    <path d="M -50 -150 L 45 -62" stroke="#6b4a2b" stroke-width="7"/>
    <rect x="-70" y="-110" width="46" height="40" rx="6" fill="#8a5a33" stroke="${INK}" stroke-width="4"/>
    <path d="M -70 -98 h 46" stroke="${INK}" stroke-width="3"/>
    ${lant}${held}
    <path d="M -30 -170 Q 0 -150 46 -172 L 50 -156 Q 0 -134 -34 -154 Z" fill="${SCARF}" stroke="${INK}" stroke-width="4"/>
    <path d="M -30 -164 Q -80 -150 -110 -120 L -100 -108 Q -70 -136 -24 -150 Z" fill="${SCARF}" stroke="${INK}" stroke-width="4"/>
    <path d="M 0 -170 L -18 -250 L 8 -215 Z" fill="${FOX2}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 64 -260 L 70 -310 L 88 -262 Z M 20 -262 L 12 -312 L 44 -270 Z" fill="${FOX}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="50" cy="-228" rx="52" ry="44" fill="${FOX}" stroke="${INK}" stroke-width="5"/>
    <path d="M 70 -222 L 118 -210 L 78 -196 Q 60 -196 54 -210 Z" fill="${CREAM}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="117" cy="-210" r="6" fill="${INK}"/>
    ${eye}${mouth}
  </g>`;
}

// Sea-otter bell-ringer in a yellow oilskin scarf
function otter({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -22 -208 q 8 -8 16 0 M 10 -208 q 8 -8 16 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="-14" cy="-208" r="5.5" fill="${INK}"/><circle cx="18" cy="-208" r="5.5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -28 -65 C -95 -60 -115 -115 -80 -140 C -70 -105 -45 -90 -20 -85 Z" fill="#6b5240" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="0" cy="-115" rx="52" ry="66" fill="#7c604b" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="2" cy="-110" rx="30" ry="46" fill="#d9cbb8"/>
    <path d="M -38 -164 Q 0 -144 42 -164 L 46 -146 Q 0 -126 -42 -146 Z" fill="${GLOW}" stroke="${INK}" stroke-width="4"/>
    <circle cx="-38" cy="-228" r="14" fill="#6b5240" stroke="${INK}" stroke-width="4"/><circle cx="42" cy="-228" r="14" fill="#6b5240" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="2" cy="-205" rx="46" ry="38" fill="#8b6f58" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="2" cy="-194" rx="28" ry="20" fill="#e6dcc8" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="2" cy="-198" rx="8" ry="5" fill="${INK}"/>
    ${eye}
  </g>`;
}

const stars = (n, w, h, seed = 1) => { let r = seed, out = ""; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) out += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(rnd() * 2.4 + .6).toFixed(1)}" fill="#fff" opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`; return out; };
const nightSky = (w, h, seed) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${stars(70, w, h * .7, seed)}`;
const sea = (w, h, y) => `<rect y="${y}" width="${w}" height="${h - y}" fill="${SEA}"/>${Array.from({ length: 8 }, (_, i) => `<path d="M ${(i * 140) % w} ${y + 30 + (i % 3) * 28} q 55 -10 110 0" stroke="#7ea6cc" stroke-width="3" fill="none" opacity=".4"/>`).join("")}`;
const belltower = (x, y, s = 1, glow = true) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${glow ? `<circle cx="0" cy="-270" r="120" fill="${GLOW}" opacity=".16"/>` : ""}
  <path d="M -54 0 L -38 -250 L 38 -250 L 54 0 Z" fill="#5e5b73" stroke="${INK}" stroke-width="5"/>
  <rect x="-44" y="-320" width="88" height="70" fill="#3a384d" stroke="${INK}" stroke-width="5"/>
  <path d="M -56 -320 L 0 -376 L 56 -320 Z" fill="#2b293b" stroke="${INK}" stroke-width="5"/>
  <path d="M -22 -255 Q 0 -300 22 -255 Z" fill="${GLOW}" stroke="${INK}" stroke-width="4"/>
</g>`;
const bell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -70 40 C -55 -40 -40 -70 0 -70 C 40 -70 55 -40 70 40 Z" fill="${GLOW}" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="48" r="14" fill="#c9a46a" stroke="${INK}" stroke-width="4"/></g>`;

function wrap(text, max) { const out = []; let line = ""; for (const w of text.split(" ")) { if ((line + " " + w).trim().length > max) { out.push(line.trim()); line = w; } else line += " " + w; } if (line.trim()) out.push(line.trim()); return out; }
function bubble(x, y, text, { w = 300, tail = null, think = false, size = 30, shout = false } = {}) {
  const lines = wrap(text, Math.max(8, Math.floor(w / (size * .6))));
  const h = lines.length * size * 1.25 + 40;
  const t = tail ? (think ? `<circle cx="${tail[0]}" cy="${tail[1]}" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="${(tail[0] + x) / 2}" cy="${(tail[1] + y + h / 2) / 2}" r="14" fill="#fff" stroke="${INK}" stroke-width="4"/>`
    : `<path d="M ${x - 26} ${y + h / 2 - 6} L ${tail[0]} ${tail[1]} L ${x + 22} ${y + h / 2 - 10}" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`) : "";
  const shape = shout ? `<path d="${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1 : 1.18; return `${i ? "L" : "M"} ${x + Math.cos(a) * (w / 2 + 14) * r} ${y + Math.sin(a) * (h / 2 + 12) * r}`; }).join(" ")} Z" fill="#fff" stroke="${INK}" stroke-width="5"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 18}" ry="${h / 2 + 6}" fill="#fff" stroke="${INK}" stroke-width="5" ${think ? `stroke-dasharray="2 10" stroke-linecap="round"` : ""}/>`;
  const cover = tail && !think ? `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 14}" ry="${h / 2 + 2}" fill="#fff"/>` : "";
  return `${t}${shape}${cover}<text x="${x}" y="${y - (lines.length - 1) * size * .62 + size * .35}" text-anchor="middle" font-size="${size}" ${FONT} font-weight="${shout ? 800 : 600}" fill="${INK}">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.25 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
}
function caption(x, y, text, { w = 420, size = 26, dark = false } = {}) {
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
  ${nightSky(W, H, 121)}${sea(W, H, 1020)}
  ${belltower(770, 1180, 1.9, true)}
  ${kitsu({ x: 300, y: 1380, s: 2.0, face: "happy", walk: true, hold: "key" })}
  <rect x="60" y="70" width="660" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="94" ${FONT} font-weight="900" fill="${INK}" letter-spacing="2">KITSU</text>
  <text x="90" y="260" font-size="74" ${FONT} font-weight="900" fill="${SCARF}">DELIVERS</text>
  <text x="90" y="305" font-size="26" ${FONT} fill="${INK}">Chapter 5 · The Bell Tower at High Tide</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: high tide
P(`
  ${panel(M, M, FW, 520, (w, h) => `${nightSky(w, h, 123)}${sea(w, h, 360)}${belltower(w - 220, 440, 1.15, true)}${kitsu({ x: 200, y: 400, s: .95, face: "determined", walk: true, hold: "key" })}${caption(24, 24, "At high tide, the old stone bell tower stands knee-deep in Moonwake Bay.", { w: 580, size: 22 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#3a384d"/>${sfx(w / 2, 160, "CLICK", { size: 58, rot: -6 })}${caption(16, h - 100, "Oren's brass key turned like it had been waiting all week.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `${nightSky(w, h, 125)}${kitsu({ x: 170, y: h - 14, s: 1.05, face: "surprised", lantern: true })}${bubble(w - 170, 110, "A folded paper boat. Why is it glowing?", { w: 290, size: 24, tail: [240, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#3a384d"/>${bell(w / 2, 180, 1.2)}${sfx(w / 2 + 120, 140, "DONG!", { size: 64, rot: 8 })}${caption(24, h - 100, "Sixty steps up, somebody was ringing the fog bell by hand.", { w: 560, size: 22 })}`)}`, 1);

// 2: the bell-ringer
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#2b293b"/>${bell(w - 240, 180, 1.3)}${otter({ x: 260, y: h - 14, s: 1.1, face: "calm" })}${caption(24, 24, "Milo the sea otter kept the bay safe whenever fog rolled past the breakwater.", { w: 580, size: 22 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#2b293b"/>${otter({ x: 170, y: h - 14, s: 1.0, face: "happy" })}${bubble(w - 170, 110, "A paper boat? From the mainland?", { w: 290, size: 24, tail: [230, 210] })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `${nightSky(w, h, 127)}${kitsu({ x: 170, y: h - 14, s: 1.05, face: "happy", lantern: false, hold: "boat" })}${bubble(w - 170, 110, "Last parcel in my satchel! Handle with care.", { w: 290, size: 24, tail: [240, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><circle cx="${w / 2}" cy="${h / 2}" r="180" fill="${GLOW}" opacity=".25"/><rect x="${w / 2 - 220}" y="90" width="440" height="240" fill="${CREAM}" stroke="${INK}" stroke-width="5"/><path d="M ${w / 2 - 180} 260 Q ${w / 2} 140 ${w / 2 + 180} 220" stroke="${SEA}" stroke-width="4" fill="none" stroke-dasharray="10 8"/>${[[-140, 230], [-20, 175], [140, 210]].map(([dx, py]) => `<circle cx="${w / 2 + dx}" cy="${py}" r="12" fill="${GLOW}" stroke="${INK}" stroke-width="3"/>`).join("")}${caption(24, 24, "Unfolded, the boat wasn't a boat at all. It was a chart of every lighthouse on the coast.", { w: 620, size: 22 })}`)}`, 2);

// 3: the chart
P(`
  ${panel(M, M, half, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#2b293b"/>${otter({ x: 170, y: h - 14, s: 1.0, face: "happy" })}${bubble(w - 170, 120, "Three new beacons! Now we can ring in harmony!", { w: 290, size: 22, tail: [230, 220] })}`)}
  ${panel(M + half + G, M, half, 500, (w, h) => `${nightSky(w, h, 129)}${sea(w, h, 320)}${bell(w / 2, 140, .8)}${sfx(w / 2, 260, "CHIME!", { size: 58, rot: -4 })}`)}
  ${panel(M, M + 500 + G, FW, 500, (w, h) => `${nightSky(w, h, 131)}${sea(w, h, 300)}${[180, 480, 780].map((x) => `<circle cx="${x}" cy="290" r="38" fill="${GLOW}" opacity=".4"/><rect x="${x - 10}" y="220" width="20" height="80" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>`).join("")}${caption(24, 24, "Across the water, three distant lanterns answered one by one.", { w: 580, size: 22 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${otter({ x: 250, y: h - 14, s: .95, face: "happy" })}${kitsu({ x: w - 250, y: h - 14, s: .95, flip: true, face: "happy", lantern: true })}${bubble(w / 2, 110, "Empty satchel! Time to head home before sunrise.", { w: 380, size: 24 })}`)}`, 3);

// 4: the empty satchel
P(`
  ${panel(M, M, FW, 540, (w, h) => `${nightSky(w, h, 133)}${sea(w, h, 380)}${belltower(220, 440, 1.1, true)}${kitsu({ x: w - 280, y: 400, s: 1.0, flip: true, face: "happy", walk: true, lantern: true })}${caption(24, 24, "The fog lifted like a curtain, leaving the bay clear as glass.", { w: 560, size: 22 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${kitsu({ x: 180, y: h - 14, s: 1.05, face: "calm", lantern: false })}${bubble(w - 170, 110, "A letter, a reply, a spool of thread, a blank book, and a paper boat.", { w: 290, size: 22, tail: [240, 210] })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${kitsu({ x: 180, y: h - 14, s: 1.05, face: "happy", lantern: true })}${bubble(w - 170, 110, "Not bad for one night's route.", { w: 280, size: 26, tail: [240, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${sea(w, h, 260)}${kitsu({ x: 300, y: h - 14, s: 1.0, face: "happy", walk: true, lantern: true })}${bubble(w - 260, 140, "Next route starts tonight!", { w: 320, size: 28, shout: true })}`)}`, 4);

// 5: end card
P(`
  ${nightSky(W, H, 135)}${sea(W, H, 1100)}
  ${belltower(780, 1180, 1.4, true)}
  ${kitsu({ x: 380, y: 1260, s: 1.5, face: "happy", lantern: true })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 5</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="28" ${FONT} fill="${SCARF}">Kitsu Delivers · The Bell Tower at High Tide</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 5);

const dir5 = new URL("../public/originals/kitsu-delivers-5/", import.meta.url);
mkdirSync(dir5, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir5), svg));
console.log(`Wrote ${out.length} pages to ${dir5.pathname}`);
