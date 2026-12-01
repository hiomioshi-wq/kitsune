// Draws the Kitsune Original manga "Kitsu Delivers, Chapter 4: The Address on the Spine" as SVG pages.
// Run: node tools/make-kitsu4.mjs   (writes public/originals/kitsu-delivers-4/000.svg …)
// The characters and art are original to Kitsune and released under CC BY 4.0.
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1000, H = 1500;
const INK = "#1b1d33", NIGHT = "#262b4f", NIGHT2 = "#3a4170", FOX = "#e0702f", FOX2 = "#b8521b", CREAM = "#fff6e6", SCARF = "#c8283a", GLOW = "#ffd36b";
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
  const held = hold === "book" ? `<g transform="translate(88 -144) rotate(-8)"><rect x="-28" y="-34" width="56" height="68" fill="#c64b4b" stroke="${INK}" stroke-width="4"/><path d="M -20 -34 v 68" stroke="${GLOW}" stroke-width="3"/></g>` : "";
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

// Old owl clockmaker in spectacles
function owl({ x, y, s = 1, flip = false, face = "calm" }) {
  const eye = face === "happy" ? `<path d="M -26 -215 q 10 -10 20 0 M 10 -215 q 10 -10 20 0" stroke="${INK}" stroke-width="4" fill="none"/>`
    : `<circle cx="-16" cy="-215" r="8" fill="${INK}"/><circle cx="20" cy="-215" r="8" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M -18 -60 L -24 0 M 18 -60 L 24 0" stroke="#c9a46a" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="0" cy="-120" rx="64" ry="74" fill="#8b7355" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="0" cy="-115" rx="38" ry="52" fill="#e6dcc8"/>
    <ellipse cx="0" cy="-210" rx="52" ry="46" fill="#9c8263" stroke="${INK}" stroke-width="5"/>
    <path d="M -42 -246 L -54 -278 L -20 -250 Z M 42 -246 L 54 -278 L 20 -250 Z" fill="#8b7355" stroke="${INK}" stroke-width="4"/>
    <circle cx="-16" cy="-215" r="18" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="20" cy="-215" r="18" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/>
    <line x1="2" y1="-215" x2="2" y2="-215" stroke="${INK}" stroke-width="4"/>
    ${eye}
    <path d="M -6 -202 L 8 -202 L 1 -186 Z" fill="#e3b04b" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

const stars = (n, w, h, seed = 1) => { let r = seed, out = ""; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) out += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(rnd() * 2.4 + .6).toFixed(1)}" fill="#fff" opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`; return out; };
const nightSky = (w, h, seed) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>${stars(70, w, h * .7, seed)}`;
const mountains = (w, h, y, c = NIGHT2) => `<path d="M 0 ${h} L 0 ${y} L ${w * .18} ${y - 140} L ${w * .32} ${y - 40} L ${w * .5} ${y - 200} L ${w * .7} ${y - 60} L ${w * .85} ${y - 150} L ${w} ${y - 30} L ${w} ${h} Z" fill="${c}"/>`;
const ground = (w, h, y, c = "#1d2140") => `<path d="M 0 ${h} L 0 ${y} Q ${w / 2} ${y - 40} ${w} ${y + 10} L ${w} ${h} Z" fill="${c}"/>`;
const house = (x, y, s = 1, lit = true) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-95" width="140" height="95" fill="#4b4060" stroke="${INK}" stroke-width="4"/><path d="M -90 -90 L 0 -160 L 90 -90 Z" fill="#2e2742" stroke="${INK}" stroke-width="4"/><rect x="-42" y="-66" width="32" height="32" fill="${lit ? GLOW : "#333"}" stroke="${INK}" stroke-width="3"/><rect x="14" y="-66" width="28" height="66" fill="#3a2f4d" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-120" r="18" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><path d="M 0 -120 v -12 M 0 -120 l 8 6" stroke="${INK}" stroke-width="3"/></g>`;
const clock = (x, y, r = 64) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${CREAM}" stroke="${INK}" stroke-width="6"/><circle r="${r - 12}" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/><path d="M 0 0 v ${-r * .55} M 0 0 l ${r * .42} ${r * .2}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`;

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
  ${nightSky(W, H, 91)}${mountains(W, H, 980)}
  ${ground(W, H, 1120, "#23284a")}
  ${house(760, 1130, 1.8, true)}
  ${kitsu({ x: 310, y: 1390, s: 2.0, face: "determined", walk: true, hold: "book" })}
  <rect x="60" y="70" width="640" height="260" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="90" y="170" font-size="94" ${FONT} font-weight="900" fill="${INK}" letter-spacing="2">KITSU</text>
  <text x="90" y="260" font-size="74" ${FONT} font-weight="900" fill="${SCARF}">DELIVERS</text>
  <text x="90" y="305" font-size="26" ${FONT} fill="${INK}">Chapter 4 · The Address on the Spine</text>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="24" ${FONT} fill="${CREAM}">A Kitsune Original · CC BY 4.0</text>`, 0);

// 1: the stitched name
P(`
  ${panel(M, M, FW, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><g transform="translate(${w / 2} ${h / 2})"><rect x="-150" y="-100" width="300" height="200" fill="#c64b4b" stroke="${INK}" stroke-width="6"/><path d="M -110 -100 v 200" stroke="${GLOW}" stroke-width="6"/><text x="16" y="12" text-anchor="middle" font-size="34" ${FONT} font-weight="800" fill="${GLOW}">TO: OREN</text></g>${caption(24, 24, "Gold thread on red cloth. Every stitch was warm to the touch.", { w: 540, size: 22 })}`)}
  ${panel(M, M + 500 + G, half, 480, (w, h) => `${nightSky(w, h, 93)}${kitsu({ x: 170, y: h - 14, s: 1.05, face: "calm", lantern: true, hold: "book" })}${bubble(w - 170, 120, "Oren the clockmaker. Past the third bridge.", { w: 290, size: 24, tail: [240, 220] })}`)}
  ${panel(M + half + G, M + 500 + G, half, 480, (w, h) => `${nightSky(w, h, 95)}${ground(w, h, h - 110)}${house(w / 2, h - 18, 1.3, false)}${sfx(w / 2 + 80, 110, "tick…", { size: 52, rot: 5 })}${caption(16, 16, "At the end of Lantern Street, every clock in the window had stopped.", { w: w - 32, size: 20 })}`)}
  ${panel(M, M + 980 + 2 * G, FW, 1500 - (M + 980 + 2 * G) - M - 20, (w, h) => `${nightSky(w, h, 97)}${ground(w, h, h - 110)}${house(w - 220, h - 20, 1.2, true)}${kitsu({ x: 240, y: h - 14, s: .95, face: "determined", walk: true, hold: "book" })}${sfx(w - 420, 140, "KNOCK", { size: 64, rot: -6 })}`)}`, 1);

// 2: the clockmaker's shop
P(`
  ${panel(M, M, FW, 560, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${clock(180, 160, 70)}${clock(380, 140, 52)}${clock(580, 170, 82)}${clock(780, 150, 60)}${owl({ x: w / 2, y: h - 14, s: 1.1, face: "calm" })}${caption(24, h - 105, "Forty clocks on the wall, and every single one three seconds behind.", { w: 580, size: 22 })}`)}
  ${panel(M, M + 560 + G, half, 440, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${owl({ x: 160, y: h - 14, s: 1.0 })}${bubble(w - 170, 110, "You're late, courier. Only by forty years.", { w: 290, size: 24, tail: [220, 220] })}`)}
  ${panel(M + half + G, M + 560 + G, half, 440, (w, h) => `${nightSky(w, h, 99)}${kitsu({ x: 170, y: h - 14, s: 1.05, face: "surprised", lantern: false, hold: "book" })}${bubble(w - 170, 110, "It only just got its name back last night!", { w: 290, size: 24, tail: [240, 210] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${owl({ x: 260, y: h - 14, s: .95 })}${kitsu({ x: w - 260, y: h - 14, s: .95, flip: true, lantern: false, hold: "book" })}${caption(24, 24, "Oren opened the cover. Not a word inside. Just the faint smell of pine smoke.", { w: 620, size: 22 })}`)}`, 2);

// 3: why it was blank
P(`
  ${panel(M, M, half, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${owl({ x: 170, y: h - 14, s: .95 })}${bubble(w - 170, 120, "I sent my story to the Night Market to keep it safe.", { w: 290, size: 22, tail: [230, 220] })}`)}
  ${panel(M + half + G, M, half, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${owl({ x: 170, y: h - 14, s: .95 })}${bubble(w - 170, 120, "Then I forgot what I meant to write on page one.", { w: 290, size: 22, tail: [230, 220] })}`)}
  ${panel(M, M + 500 + G, FW, 500, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><circle cx="${w / 2}" cy="${h / 2}" r="180" fill="${GLOW}" opacity=".2"/><rect x="${w / 2 - 160}" y="120" width="320" height="240" fill="#fff" stroke="${INK}" stroke-width="5"/><line x1="${w / 2}" y1="120" x2="${w / 2}" y2="360" stroke="${INK}" stroke-width="3"/><text x="${w / 2 - 80}" y="240" text-anchor="middle" font-size="22" ${FONT} fill="#bbb">blank</text><text x="${w / 2 + 80}" y="240" text-anchor="middle" font-size="22" ${FONT} fill="#bbb">blank</text>${caption(24, 24, "A book can't remember a story if nobody is listening.", { w: 540, size: 22 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `${nightSky(w, h, 101)}${kitsu({ x: 240, y: h - 14, s: 1.05, face: "happy", lantern: true })}${bubble(w - 280, 140, "Tell it to me, then. I'm very good at remembering addresses.", { w: 380, size: 26, tail: [340, 230] })}`)}`, 3);

// 4: the first line
P(`
  ${panel(M, M, FW, 540, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${owl({ x: 240, y: h - 14, s: 1.0, face: "happy" })}${kitsu({ x: w - 240, y: h - 14, s: 1.0, flip: true, face: "calm", lantern: true })}${caption(24, 24, "So Oren told the story of a town where every lost minute lands in a tea kettle.", { w: 620, size: 22 })}`)}
  ${panel(M, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#f4eede"/><circle cx="${w / 2}" cy="${h / 2}" r="140" fill="${GLOW}" opacity=".25"/>${sfx(w / 2, 160, "scratch", { size: 48, rot: -6 })}${caption(16, h - 100, "And on page one, ink began to appear all by itself.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 540 + G, half, 460, (w, h) => `<rect width="${w}" height="${h}" fill="#3a2f33"/>${clock(w / 2, h / 2 - 20, 96)}${sfx(w / 2 + 80, 120, "TOCK!", { size: 54, rot: 8 })}${caption(16, h - 90, "All forty clocks caught up at once.", { w: w - 32, size: 20 })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/>${owl({ x: 260, y: h - 14, s: .95, face: "happy" })}${bubble(w - 280, 130, "Thank you, Kitsu. Keep the spare key to the bell tower.", { w: 380, size: 26, tail: [330, 220] })}`)}`, 4);

// 5: the dawn road
P(`
  ${panel(M, M, FW, 520, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${mountains(w, h, 380, "#c9a07a")}${ground(w, h, 420, "#b88a64")}${house(220, 440, 1.1, true)}${kitsu({ x: w - 260, y: h - 16, s: 1.0, face: "happy", walk: true, lantern: true })}${caption(24, 24, "When Kitsu stepped outside, the morning bells were right on time.", { w: 580, size: 24 })}`)}
  ${panel(M, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#e9e1cf"/><circle cx="${w / 2}" cy="${h / 2}" r="90" fill="${GLOW}" stroke="${INK}" stroke-width="5"/><rect x="${w / 2 - 12}" y="${h / 2 + 70}" width="24" height="90" fill="#c9a46a" stroke="${INK}" stroke-width="4"/>${caption(16, 16, "A brass key, warm from forty years of waiting.", { w: w - 32, size: 20 })}`)}
  ${panel(M + half + G, M + 520 + G, half, 480, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${kitsu({ x: 180, y: h - 14, s: 1.05, face: "happy", lantern: false })}${bubble(w - 170, 120, "One more parcel in the satchel. Let's see where it goes!", { w: 290, size: 24, tail: [250, 220] })}`)}
  ${panel(M, M + 1000 + 2 * G, FW, 1500 - (M + 1000 + 2 * G) - M - 20, (w, h) => `<rect width="${w}" height="${h}" fill="#f6d9b0"/>${mountains(w, h, 260, "#c9a07a")}${ground(w, h, 320, "#a87954")}${kitsu({ x: 300, y: h - 14, s: 1.0, face: "determined", walk: true, lantern: true })}${bubble(w - 260, 140, "Every story finds its reader.", { w: 340, size: 28, shout: true })}`)}`, 5);

// 6: end card
P(`
  ${nightSky(W, H, 105)}${mountains(W, H, 1050)}
  ${ground(W, H, 1160, "#23284a")}
  ${kitsu({ x: W / 2, y: 1260, s: 1.6, face: "happy", lantern: true })}
  <rect x="140" y="180" width="720" height="320" rx="20" fill="${CREAM}" stroke="${INK}" stroke-width="8"/>
  <text x="${W / 2}" y="280" text-anchor="middle" font-size="48" ${FONT} font-weight="900" fill="${INK}">END OF CHAPTER 4</text>
  <text x="${W / 2}" y="346" text-anchor="middle" font-size="28" ${FONT} fill="${SCARF}">Kitsu Delivers · The Address on the Spine</text>
  <text x="${W / 2}" y="420" text-anchor="middle" font-size="22" ${FONT} fill="#555">A Kitsune Original · Released under CC BY 4.0</text>`, 6);

const dir4 = new URL("../public/originals/kitsu-delivers-4/", import.meta.url);
mkdirSync(dir4, { recursive: true });
out.forEach((svg, i) => writeFileSync(new URL(String(i).padStart(3, "0") + ".svg", dir4), svg));
console.log(`Wrote ${out.length} pages to ${dir4.pathname}`);
