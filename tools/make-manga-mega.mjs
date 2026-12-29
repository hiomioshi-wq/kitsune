// Generates 60 brand-new Kitsune Original manga chapters (12 series x 5 chapters)
// into public/originals/<slug>/000.svg ... 006.svg (1 cover + 6 story pages = 420 SVGs).
// Every artwork is original vector SVG with zero external dependencies and CC BY 4.0 license.
// Run: node tools/make-manga-mega.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "public", "originals");

const W = 1000, H = 1500;
const FONT = `'Trebuchet MS','Segoe UI',system-ui,sans-serif`;
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(text, max) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Deterministic pseudo-random for rich, repeatable stars/rain/petals/windows
function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawStars(r, w, h, count = 42, color = "#fff6d8") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = (r() * w).toFixed(1);
    const y = (r() * h * 0.65).toFixed(1);
    const rad = (r() * 2.2 + 0.6).toFixed(1);
    const op = (r() * 0.55 + 0.25).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${color}" opacity="${op}"/>`;
  }
  return out;
}

function drawRain(r, w, h, count = 36, color = "#cde4f7") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, len = 26 + r() * 34;
    out += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 10).toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="${color}" stroke-width="2" opacity="${(0.2 + r() * 0.35).toFixed(2)}"/>`;
  }
  return out;
}

function drawPetals(r, w, h, count = 16, color = "#ffd0dc") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = (r() * w).toFixed(1), y = (r() * h).toFixed(1), a = (r() * 360).toFixed(0);
    out += `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="${color}" opacity="${(0.4 + r() * 0.45).toFixed(2)}" transform="rotate(${a} ${x} ${y})"/>`;
  }
  return out;
}

// ---------- Rich Scene Library (16 distinct motifs) ----------
function drawMotif(motif, w, h, pal, seed) {
  const cx = w * 0.5, cy = h * 0.56;
  const r = rng(seed);
  const { ink, accent, accent2, cream, sky2 } = pal;
  switch (motif) {
    case "lantern":
      return `
        <path d="M ${cx - 260} ${h * 0.2} Q ${cx} ${h * 0.35} ${cx + 260} ${h * 0.18}" fill="none" stroke="${ink}" stroke-width="4" opacity=".6"/>
        ${[-180, -60, 60, 180].map((dx, i) => {
          const lx = cx + dx, ly = h * 0.24 + (i % 2 ? 22 : 6), rad = i === 1 ? 56 : 42;
          return `<circle cx="${lx}" cy="${ly + 34}" r="${rad * 1.9}" fill="${accent}" opacity=".2"/>
            <line x1="${lx}" y1="${ly - 14}" x2="${lx}" y2="${ly}" stroke="${ink}" stroke-width="3"/>
            <rect x="${lx - rad * 0.65}" y="${ly}" width="${rad * 1.3}" height="${rad * 1.5}" rx="20" fill="${i % 2 ? accent : accent2}" stroke="${ink}" stroke-width="4"/>
            <line x1="${lx - rad * 0.55}" y1="${ly + rad * 0.5}" x2="${lx + rad * 0.55}" y2="${ly + rad * 0.5}" stroke="${ink}" stroke-width="2" opacity=".45"/>
            <line x1="${lx - rad * 0.55}" y1="${ly + rad}" x2="${lx + rad * 0.55}" y2="${ly + rad}" stroke="${ink}" stroke-width="2" opacity=".45"/>
            <rect x="${lx - 14}" y="${ly + rad * 1.45}" width="28" height="10" rx="3" fill="${ink}"/>`;
        }).join("")}
        <g transform="translate(${cx} ${h * 0.82})">
          <ellipse cx="0" cy="-70" rx="52" ry="62" fill="${ink}" opacity=".9"/>
          <circle cx="0" cy="-148" r="32" fill="${ink}" opacity=".9"/>
          <path d="M -28 -164 L -38 -206 L -6 -174 Z M 28 -164 L 38 -206 L 6 -174 Z" fill="${ink}"/>
        </g>`;

    case "train":
      return `
        <line x1="0" y1="${h * 0.68}" x2="${w}" y2="${h * 0.68}" stroke="${ink}" stroke-width="6"/>
        <line x1="0" y1="${h * 0.695}" x2="${w}" y2="${h * 0.695}" stroke="${accent}" stroke-width="3" opacity=".5"/>
        <g transform="translate(${cx - 210} ${h * 0.44})">
          <rect x="0" y="0" width="420" height="118" rx="18" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="0" y="76" width="420" height="22" fill="${accent}"/>
          ${[28, 108, 188, 268, 348].map((wx) => `<rect x="${wx}" y="20" width="56" height="44" rx="7" fill="${sky2}" stroke="${ink}" stroke-width="3"/><rect x="${wx + 6}" y="26" width="44" height="32" rx="4" fill="${accent}" opacity=".55"/>`).join("")}
          <circle cx="64" cy="122" r="18" fill="${ink}"/><circle cx="136" cy="122" r="18" fill="${ink}"/>
          <circle cx="284" cy="122" r="18" fill="${ink}"/><circle cx="356" cy="122" r="18" fill="${ink}"/>
          <circle cx="422" cy="54" r="14" fill="${accent}" stroke="${ink}" stroke-width="3"/>
          <path d="M 432 54 L 620 20 L 620 88 Z" fill="${accent}" opacity=".2"/>
        </g>`;

    case "library":
      return `
        <rect x="${w * 0.08}" y="${h * 0.14}" width="${w * 0.84}" height="${h * 0.7}" rx="10" fill="${ink}" opacity=".28"/>
        ${[0, 1, 2].map((row) => {
          const sy = h * 0.28 + row * (h * 0.19);
          let books = `<rect x="${w * 0.1}" y="${sy}" width="${w * 0.8}" height="12" fill="${ink}"/>`;
          for (let x = w * 0.12; x < w * 0.86; x += 26 + Math.floor(r() * 14)) {
            const bh = 62 + r() * 48;
            const col = [accent, accent2, cream, sky2][Math.floor(r() * 4)];
            books += `<rect x="${x.toFixed(1)}" y="${(sy - bh).toFixed(1)}" width="22" height="${bh.toFixed(1)}" rx="3" fill="${col}" stroke="${ink}" stroke-width="2.5"/>`;
          }
          return books;
        }).join("")}
        <circle cx="${cx}" cy="${h * 0.45}" r="110" fill="${accent}" opacity=".16"/>`;

    case "observatory":
      return `
        <circle cx="${w * 0.76}" cy="${h * 0.22}" r="54" fill="${cream}" opacity=".9"/>
        <circle cx="${w * 0.73}" cy="${h * 0.19}" r="12" fill="${sky2}" opacity=".25"/>
        <g transform="translate(${cx} ${h * 0.72})">
          <path d="M -130 0 L -110 -140 A 110 110 0 0 1 110 -140 L 130 0 Z" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M -28 -248 L 36 -236 L 68 -134 L -12 -140 Z" fill="${ink}"/>
          <line x1="20" y1="-210" x2="128" y2="-318" stroke="${ink}" stroke-width="22" stroke-linecap="round"/>
          <line x1="20" y1="-210" x2="128" y2="-318" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
          <rect x="-32" y="-82" width="64" height="82" rx="32" fill="${accent}" opacity=".85" stroke="${ink}" stroke-width="4"/>
        </g>`;

    case "bakery":
      return `
        <g transform="translate(${cx} ${h * 0.68})">
          <rect x="-190" y="-170" width="380" height="190" rx="8" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M -220 -170 L -180 -230 L 180 -230 L 220 -170 Z" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
          ${[-180, -120, -60, 0, 60, 120].map((ax, i) => `<path d="M ${ax} -170 v 34 a 30 22 0 0 0 60 0 v -34 Z" fill="${i % 2 ? accent : cream}" stroke="${ink}" stroke-width="3"/>`).join("")}
          <rect x="-150" y="-110" width="170" height="96" rx="8" fill="${accent}" opacity=".75" stroke="${ink}" stroke-width="4"/>
          <ellipse cx="-100" cy="-48" rx="30" ry="18" fill="#c98542" stroke="${ink}" stroke-width="3"/>
          <ellipse cx="-30" cy="-48" rx="28" ry="16" fill="#d99a56" stroke="${ink}" stroke-width="3"/>
          <rect x="65" y="-110" width="90" height="130" rx="6" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
          <circle cx="136" cy="-40" r="6" fill="${accent}"/>
        </g>`;

    case "harbor":
      return `
        <circle cx="${w * 0.5}" cy="${h * 0.42}" r="95" fill="${accent}" opacity=".4"/>
        <circle cx="${w * 0.5}" cy="${h * 0.42}" r="58" fill="${cream}" opacity=".85"/>
        <rect x="0" y="${h * 0.56}" width="${w}" height="${h * 0.44}" fill="${sky2}" opacity=".75"/>
        ${[0, 1, 2, 3].map((i) => `<line x1="${w * (0.2 + i * 0.08)}" y1="${h * (0.62 + i * 0.05)}" x2="${w * (0.8 - i * 0.08)}" y2="${h * (0.62 + i * 0.05)}" stroke="${cream}" stroke-width="3" opacity="${0.5 - i * 0.1}"/>`).join("")}
        <g transform="translate(${cx - 110} ${h * 0.56})">
          <path d="M -80 0 Q 0 38 80 0 L 60 -20 L -60 -20 Z" fill="${ink}"/>
          <line x1="0" y1="-20" x2="0" y2="-160" stroke="${ink}" stroke-width="6"/>
          <path d="M 4 -154 L 78 -42 L 4 -34 Z" fill="${cream}" stroke="${ink}" stroke-width="4"/>
        </g>
        <g transform="translate(${w * 0.8} ${h * 0.56})">
          <path d="M -28 0 L -18 -170 L 18 -170 L 28 0 Z" fill="${cream}" stroke="${ink}" stroke-width="4"/>
          <rect x="-24" y="-60" width="48" height="28" fill="${accent2}"/>
          <rect x="-20" y="-130" width="40" height="24" fill="${accent2}"/>
          <rect x="-20" y="-196" width="40" height="26" fill="${accent}" stroke="${ink}" stroke-width="4"/>
          <path d="M -20 -183 L -220 -230 L -220 -140 Z" fill="${accent}" opacity=".18"/>
        </g>`;

    case "greenhouse":
      return `
        <g transform="translate(${cx} ${h * 0.74})">
          <path d="M -200 0 L -200 -160 Q 0 -300 200 -160 L 200 0 Z" fill="${cream}" opacity=".22" stroke="${ink}" stroke-width="5"/>
          <line x1="0" y1="-230" x2="0" y2="0" stroke="${ink}" stroke-width="4"/>
          <line x1="-100" y1="-204" x2="-100" y2="0" stroke="${ink}" stroke-width="3"/>
          <line x1="100" y1="-204" x2="100" y2="0" stroke="${ink}" stroke-width="3"/>
          <line x1="-200" y1="-100" x2="200" y2="-100" stroke="${ink}" stroke-width="3"/>
          <path d="M -140 0 Q -120 -110 -70 -160 Q -40 -70 -50 0 Z" fill="${accent}" opacity=".85" stroke="${ink}" stroke-width="3"/>
          <path d="M 40 0 Q 20 -130 90 -180 Q 150 -100 130 0 Z" fill="${accent2}" opacity=".85" stroke="${ink}" stroke-width="3"/>
          <circle cx="-10" cy="-120" r="24" fill="${cream}" stroke="${ink}" stroke-width="3"/>
        </g>`;

    case "arcade":
      return `
        ${[-165, 0, 165].map((dx, i) => `<g transform="translate(${cx + dx} ${h * 0.62})">
          <rect x="-58" y="-135" width="116" height="230" rx="10" fill="${i === 1 ? accent2 : sky2}" stroke="${ink}" stroke-width="5"/>
          <rect x="-44" y="-108" width="88" height="68" rx="8" fill="${i === 1 ? accent : cream}" stroke="${ink}" stroke-width="4"/>
          <rect x="-44" y="-26" width="88" height="26" rx="4" fill="${ink}"/>
          <circle cx="-18" cy="-13" r="6" fill="${accent}"/>
          <circle cx="14" cy="-13" r="5" fill="${accent2}"/>
          <circle cx="30" cy="-13" r="5" fill="${cream}"/>
        </g>`).join("")}`;

    case "shrine":
      return `
        <g transform="translate(${cx} ${h * 0.72})">
          <rect x="-150" y="-200" width="28" height="210" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <rect x="122" y="-200" width="28" height="210" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <path d="M -210 -215 Q 0 -195 210 -215 L 195 -186 Q 0 -170 -195 -186 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <rect x="-185" y="-145" width="370" height="22" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <rect x="-24" y="-186" width="48" height="62" rx="4" fill="${ink}"/>
          <line x1="0" y1="-123" x2="0" y2="-70" stroke="${cream}" stroke-width="3"/>
          <path d="M -60 10 L 60 10 L 90 120 L -90 120 Z" fill="${cream}" opacity=".35"/>
        </g>`;

    case "clockwork":
      return `
        ${[
          [cx - 80, h * 0.44, 118, accent],
          [cx + 100, h * 0.52, 76, accent2],
          [cx + 10, h * 0.28, 52, cream],
        ].map(([gx, gy, gr, col]) => {
          let teeth = "";
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            const tx = gx + Math.cos(a) * (gr + 10), ty = gy + Math.sin(a) * (gr + 10);
            teeth += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="11" fill="${col}" stroke="${ink}" stroke-width="3"/>`;
          }
          return `${teeth}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="${col}" stroke="${ink}" stroke-width="5"/><circle cx="${gx}" cy="${gy}" r="${gr * 0.42}" fill="${sky2}" stroke="${ink}" stroke-width="4"/>`;
        }).join("")}
        <line x1="${cx - 80}" y1="${h * 0.44}" x2="${cx - 80}" y2="${h * 0.44 - 72}" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
        <line x1="${cx - 80}" y1="${h * 0.44}" x2="${cx - 32}" y2="${h * 0.44 + 28}" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`;

    case "mountain":
      return `
        <circle cx="${w * 0.28}" cy="${h * 0.24}" r="62" fill="${accent}" opacity=".85"/>
        <path d="M 0 ${h} L 0 ${h * 0.62} L ${w * 0.22} ${h * 0.36} L ${w * 0.42} ${h * 0.56} L ${w * 0.66} ${h * 0.26} L ${w * 0.88} ${h * 0.5} L ${w} ${h * 0.42} L ${w} ${h} Z" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
        <path d="M ${w * 0.66} ${h * 0.26} L ${w * 0.58} ${h * 0.36} L ${w * 0.64} ${h * 0.38} L ${w * 0.69} ${h * 0.35} L ${w * 0.74} ${h * 0.36} Z" fill="${cream}"/>
        <path d="M 0 ${h} L 0 ${h * 0.72} Q ${w * 0.35} ${h * 0.58} ${w * 0.65} ${h * 0.74} T ${w} ${h * 0.66} L ${w} ${h} Z" fill="${ink}" opacity=".45"/>`;

    case "bookshop":
      return `
        <g transform="translate(${cx} ${h * 0.68})">
          <rect x="-210" y="-190" width="420" height="205" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M -230 -190 L 0 -255 L 230 -190 Z" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
          <rect x="-175" y="-130" width="190" height="105" rx="6" fill="${accent}" opacity=".65" stroke="${ink}" stroke-width="4"/>
          <rect x="65" y="-130" width="110" height="145" rx="6" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
          <circle cx="-110" cy="-76" r="24" fill="${cream}" stroke="${ink}" stroke-width="3"/>
          <path d="M -134 -76 Q -110 -56 -86 -76" fill="none" stroke="${ink}" stroke-width="3"/>
          <rect x="-28" y="-212" width="56" height="24" rx="4" fill="${ink}"/>
        </g>`;

    case "submarine":
      return `
        <rect x="0" y="0" width="${w}" height="${h}" fill="${sky2}" opacity=".35"/>
        <circle cx="${w * 0.25}" cy="${h * 0.26}" r="14" fill="${cream}" opacity=".35"/>
        <circle cx="${w * 0.78}" cy="${h * 0.34}" r="10" fill="${cream}" opacity=".35"/>
        <circle cx="${w * 0.64}" cy="${h * 0.2}" r="18" fill="${cream}" opacity=".25"/>
        <g transform="translate(${cx} ${h * 0.5})">
          <rect x="-40" y="-100" width="76" height="54" rx="10" fill="${accent}" stroke="${ink}" stroke-width="5"/>
          <line x1="0" y1="-100" x2="0" y2="-135" stroke="${ink}" stroke-width="8"/>
          <line x1="0" y1="-135" x2="28" y2="-135" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="0" cy="0" rx="190" ry="68" fill="${accent}" stroke="${ink}" stroke-width="5"/>
          ${[-90, -30, 30, 90].map((px) => `<circle cx="${px}" cy="0" r="20" fill="${cream}" stroke="${ink}" stroke-width="4"/>`).join("")}
          <path d="M -190 0 L -230 -40 L -230 40 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <path d="M 185 -10 L 390 -90 L 390 70 Z" fill="${cream}" opacity=".18"/>
        </g>`;

    case "desert":
      return `
        <circle cx="${w * 0.72}" cy="${h * 0.28}" r="78" fill="${accent}" opacity=".9"/>
        <path d="M 0 ${h} L 0 ${h * 0.62} Q ${w * 0.3} ${h * 0.48} ${w * 0.58} ${h * 0.64} T ${w} ${h * 0.56} L ${w} ${h} Z" fill="${accent2}" opacity=".75"/>
        <path d="M 0 ${h} L 0 ${h * 0.74} Q ${w * 0.42} ${h * 0.64} ${w * 0.78} ${h * 0.78} L ${w} ${h * 0.72} L ${w} ${h} Z" fill="${ink}" opacity=".32"/>
        <g transform="translate(${w * 0.34} ${h * 0.6})">
          <path d="M -10 0 L -10 -70 L 10 -70 L 10 0 Z" fill="${ink}" opacity=".85"/>
          <path d="M -38 -36 L -10 -36 L -10 -50 L -28 -50 L -28 -68 L -38 -68 Z" fill="${ink}" opacity=".85"/>
          <path d="M 10 -46 L 34 -46 L 34 -74 L 24 -74 L 24 -56 L 10 -56 Z" fill="${ink}" opacity=".85"/>
        </g>`;

    case "catcafe":
      return `
        <g transform="translate(${cx} ${h * 0.64})">
          <ellipse cx="0" cy="40" rx="180" ry="30" fill="${ink}" opacity=".25"/>
          <rect x="-78" y="-36" width="110" height="80" rx="14" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M 32 -16 a 22 22 0 1 1 0 40" fill="none" stroke="${cream}" stroke-width="10"/>
          <path d="M 32 -16 a 22 22 0 1 1 0 40" fill="none" stroke="${ink}" stroke-width="3"/>
          <path d="M -42 -58 Q -58 -86 -36 -110" fill="none" stroke="${cream}" stroke-width="5" opacity=".7" stroke-linecap="round"/>
          <path d="M -10 -58 Q 6 -86 -12 -114" fill="none" stroke="${cream}" stroke-width="5" opacity=".7" stroke-linecap="round"/>
          <g transform="translate(105 -20)">
            <ellipse cx="0" cy="18" rx="46" ry="52" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
            <circle cx="0" cy="-42" r="34" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
            <path d="M -26 -62 L -36 -94 L -6 -72 Z M 26 -62 L 36 -94 L 6 -72 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
            <circle cx="-12" cy="-44" r="4" fill="${ink}"/><circle cx="12" cy="-44" r="4" fill="${ink}"/>
          </g>
        </g>`;

    default: // theatre
      return `
        <path d="M 0 0 Q ${w * 0.18} ${h * 0.45} 0 ${h} L 0 0 Z" fill="${accent2}" opacity=".85"/>
        <path d="M ${w} 0 Q ${w * 0.82} ${h * 0.45} ${w} ${h} L ${w} 0 Z" fill="${accent2}" opacity=".85"/>
        <path d="M ${cx} 0 L ${cx - 240} ${h} L ${cx + 240} ${h} Z" fill="${accent}" opacity=".2"/>
        <ellipse cx="${cx}" cy="${h * 0.78}" rx="230" ry="38" fill="${cream}" opacity=".35"/>
        <g transform="translate(${cx} ${h * 0.75})">
          <ellipse cx="0" cy="-64" rx="34" ry="56" fill="${ink}"/>
          <circle cx="0" cy="-140" r="24" fill="${ink}"/>
        </g>`;
  }
}

function drawCaption(x, y, maxW, speaker, text, pal) {
  const lines = wrap(text, Math.floor(maxW / 16.5));
  const lineH = 32;
  const padY = speaker ? 46 : 22;
  const boxH = padY + lines.length * lineH + 14;
  return `
    <g>
      <rect x="${x}" y="${y}" width="${maxW}" height="${boxH}" rx="12" fill="${pal.cream}" stroke="${pal.ink}" stroke-width="4"/>
      ${speaker ? `<text x="${x + 22}" y="${y + 30}" fill="${pal.accent2}" font-family="${FONT}" font-size="18" font-weight="800" letter-spacing="1.5">${esc(speaker.toUpperCase())}</text>` : ""}
      ${lines.map((ln, i) => `<text x="${x + 22}" y="${y + (speaker ? 64 : 42) + i * lineH}" fill="${pal.ink}" font-family="${FONT}" font-size="25" font-weight="600">${esc(ln)}</text>`).join("")}
    </g>`;
}

function drawPanel(x, y, pw, ph, spec, pal, seed) {
  const id = `cp-${seed}`;
  const r = rng(seed);
  const sky = spec.weather === "rain" ? drawRain(r, pw, ph, 38) : spec.weather === "petals" ? drawPetals(r, pw, ph, 18, pal.accent) : drawStars(r, pw, ph, 36, pal.cream);
  const textY = spec.pos === "top" ? 22 : ph - 165;
  return `
    <g transform="translate(${x} ${y})">
      <defs>
        <clipPath id="${id}"><rect width="${pw}" height="${ph}" rx="6"/></clipPath>
        <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.sky}"/>
          <stop offset="1" stop-color="${pal.sky2}"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#${id})">
        <rect width="${pw}" height="${ph}" fill="url(#${id}-g)"/>
        ${sky}
        ${drawMotif(spec.motif, pw, ph, pal, seed)}
        ${drawCaption(24, Math.max(18, Math.min(textY, ph - 150)), pw - 48, spec.speaker || "", spec.line, pal)}
      </g>
      <rect width="${pw}" height="${ph}" rx="6" fill="none" stroke="${pal.ink}" stroke-width="6"/>
    </g>`;
}

function renderCover(series, ch, pal, seed) {
  const r = rng(seed);
  const titleLines = wrap(series.title, 18);
  const subLines = wrap(`Ch. ${ch.num}: ${ch.title}`, 28);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <title>${esc(series.title)} · Ch. ${ch.num}: ${esc(ch.title)} (Cover)</title>
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${pal.sky}"/>
        <stop offset="1" stop-color="${pal.sky2}"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${drawStars(r, W, H, 65, pal.cream)}
    ${drawMotif(series.motif, W, H, pal, seed)}
    <rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="18" fill="none" stroke="${pal.cream}" stroke-width="3" opacity=".35"/>
    <rect x="72" y="78" width="${W - 144}" height="${130 + titleLines.length * 74 + subLines.length * 40}" rx="16" fill="${pal.ink}" opacity=".9"/>
    <text x="${W / 2}" y="138" text-anchor="middle" fill="${pal.accent}" font-family="${FONT}" font-size="24" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · MANGA</text>
    ${titleLines.map((ln, i) => `<text x="${W / 2}" y="${220 + i * 74}" text-anchor="middle" fill="${pal.cream}" font-family="${FONT}" font-size="64" font-weight="900">${esc(ln)}</text>`).join("")}
    ${subLines.map((ln, i) => `<text x="${W / 2}" y="${226 + titleLines.length * 74 + i * 38}" text-anchor="middle" fill="${pal.accent}" font-family="${FONT}" font-size="30" font-weight="700">${esc(ln)}</text>`).join("")}
    <rect x="280" y="1340" width="440" height="60" rx="30" fill="${pal.cream}" stroke="${pal.ink}" stroke-width="4"/>
    <text x="${W / 2}" y="1379" text-anchor="middle" fill="${pal.ink}" font-family="${FONT}" font-size="22" font-weight="800" letter-spacing="2">VOLUME ${ch.num} · CC BY 4.0</text>
  </svg>\n`;
}

function renderStoryPage(series, ch, pageIdx, pair, pal, seed) {
  const split = pageIdx % 2 === 0 ? 730 : 620;
  const bottomH = 1356 - split;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <title>${esc(series.title)} · Ch. ${ch.num} · Page ${pageIdx + 1}</title>
    <rect width="${W}" height="${H}" fill="${pal.cream}"/>
    ${drawPanel(44, 44, 912, split, pair[0], pal, seed * 31 + 1)}
    ${drawPanel(44, 68 + split, 912, bottomH, pair[1], pal, seed * 31 + 2)}
    <text x="64" y="1464" fill="${pal.ink}" font-family="${FONT}" font-size="20" font-weight="700" opacity=".6">${esc(series.title)} · Ch. ${ch.num}</text>
    <text x="936" y="1464" text-anchor="end" fill="${pal.ink}" font-family="${FONT}" font-size="22" font-weight="800" opacity=".75">${pageIdx + 1} / 6</text>
  </svg>\n`;
}

// ---------- 12 Original Series x 5 Chapters = 60 Manga Chapters ----------
const SERIES_DEFS = [
  {
    slug: "neon-lantern-courier",
    title: "Neon Lantern Courier",
    genre: "Urban Fantasy",
    motif: "lantern",
    pal: { sky: "#181d38", sky2: "#312d59", ink: "#121426", accent: "#ffcf66", accent2: "#e85d75", cream: "#fff7e8" },
    hero: "Ren",
    weather: "rain",
    chapters: [
      { num: 1, title: "The Midnight Alley", blurb: "Ren carries a paper lantern that only glows when a lost promise walks nearby." },
      { num: 2, title: "Umbrella Debt", blurb: "A shrine cat trades a borrowed umbrella for a map of the rooftops." },
      { num: 3, title: "Rain on Platform Zero", blurb: "The last train stops long enough for a letter to find its sender." },
      { num: 4, title: "The Second Shadow", blurb: "Under the market lamps, someone's shadow refuses to leave the noodle stall." },
      { num: 5, title: "Dawn at the Overpass", blurb: "When the last lantern goes out, the whole ward remembers its oldest wish." },
    ],
  },
  {
    slug: "midnight-platform-9",
    title: "Midnight Platform 9",
    genre: "Slice of Life · Mystery",
    motif: "train",
    pal: { sky: "#1e2e47", sky2: "#3e5878", ink: "#162030", accent: "#f4b95a", accent2: "#79b4b7", cream: "#f8f3e9" },
    hero: "Hana",
    weather: "stars",
    chapters: [
      { num: 1, title: "Ticket to Tuesday", blurb: "Hana punches a ticket stamped for a morning that never quite arrived." },
      { num: 2, title: "The Conductor's Thermos", blurb: "Hot ginger tea opens a conversation between two strangers riding in circles." },
      { num: 3, title: "Window Seat for a Ghost", blurb: "A folded crane left on seat 4B guides the sleeper car through sea fog." },
      { num: 4, title: "Station of Borrowed Coats", blurb: "Every forgotten scarf hangs waiting at the stop between autumn and snow." },
      { num: 5, title: "First Light Express", blurb: "At sunrise the loop finally branches out toward the open coast." },
    ],
  },
  {
    slug: "starlight-archive",
    title: "Starlight Archive",
    genre: "Fantasy · Cozy",
    motif: "library",
    pal: { sky: "#231e3d", sky2: "#493e6d", ink: "#171429", accent: "#ffd782", accent2: "#a288e3", cream: "#fbf5ec" },
    hero: "Mina",
    weather: "stars",
    chapters: [
      { num: 1, title: "The Uncataloged Shelf", blurb: "A quiet stack in the west attic hums whenever rain hits the skylight." },
      { num: 2, title: "Bookmarks of Brass", blurb: "Mina traces a borrowed poem across six centuries of marginalia." },
      { num: 3, title: "The Whispering Index", blurb: "Every card in drawer Q holds the first line of an unwritten story." },
      { num: 4, title: "Late Fees for Dragons", blurb: "A sleepy wyrm returns a cookbook fifty years overdue—with scones." },
      { num: 5, title: "Night Inventory", blurb: "Counting every volume by lantern light reveals one book that counts back." },
    ],
  },
  {
    slug: "cloud-observatory",
    title: "Cloud Observatory",
    genre: "Sci-Fi · Wonder",
    motif: "observatory",
    pal: { sky: "#102136", sky2: "#24476e", ink: "#0e1928", accent: "#9ce5ff", accent2: "#f5c16c", cream: "#f4f7fb" },
    hero: "Sora",
    weather: "stars",
    chapters: [
      { num: 1, title: "A Lens for Yesterday", blurb: "Tuning the brass telescope reveals constellations that moved centuries ago." },
      { num: 2, title: "The Comet's Postcard", blurb: "A tiny meteor shower drops a silver key right onto the observatory deck." },
      { num: 3, title: "Eclipse Tea", blurb: "When the sky turns copper, the town climbs the hill with folding chairs." },
      { num: 4, title: "Static from Europa", blurb: "Sora decodes a slow lullaby bouncing back off the ring of Jupiter." },
      { num: 5, title: "Clear Skies Ahead", blurb: "After a month of fog, the dome opens to a sky nobody has charted yet." },
    ],
  },
  {
    slug: "harbor-bakery",
    title: "Harbor Bakery",
    genre: "Cozy · Culinary",
    motif: "bakery",
    pal: { sky: "#2e4057", sky2: "#6b879e", ink: "#212a36", accent: "#ffd28a", accent2: "#d96b6b", cream: "#fff8ee" },
    hero: "Toma",
    weather: "petals",
    chapters: [
      { num: 1, title: "Salt-Butter Morning", blurb: "Before the ferries leave, Toma pulls the first cardamom buns from the oven." },
      { num: 2, title: "The Gull's Order", blurb: "A regular customer brings a brass coin nobody has minted since 1962." },
      { num: 3, title: "Brioche for the Storm", blurb: "When the gale cancels the boat, the whole pier moves into the warm kitchen." },
      { num: 4, title: "Cinnamon & Compass", blurb: "An old sea captain trades a hand-drawn recipe for a loaf of rye." },
      { num: 5, title: "Lantern Loaf", blurb: "On midsummer night, the bakery stays open until the lighthouse blinks twice." },
    ],
  },
  {
    slug: "salt-and-compass",
    title: "Salt & Compass",
    genre: "Adventure · Sea",
    motif: "harbor",
    pal: { sky: "#18334a", sky2: "#316885", ink: "#12212e", accent: "#ffe08c", accent2: "#e06d53", cream: "#f7f3eb" },
    hero: "Kai",
    weather: "stars",
    chapters: [
      { num: 1, title: "Chart of Empty Islands", blurb: "Kai inherits a nautical chart where the ink shifts with the tide." },
      { num: 2, title: "The Paper Lighthouse", blurb: "A lantern keeper guides lost trawlers with origami cranes and warm tea." },
      { num: 3, title: "Bell Buoy #7", blurb: "A brass bell rings in harmony with a pod of migrating whales." },
      { num: 4, title: "Low Tide Market", blurb: "Once a season, stalls sprout on the sandbar for three quiet hours." },
      { num: 5, title: "Harbor Home", blurb: "Every compass needle settles west when the crew sights the red cliff." },
    ],
  },
  {
    slug: "glasshouse-alchemy",
    title: "Glasshouse Alchemy",
    genre: "Fantasy · Botanical",
    motif: "greenhouse",
    pal: { sky: "#1d382c", sky2: "#3c6b54", ink: "#14261e", accent: "#b8f2a6", accent2: "#f5b873", cream: "#f7f9f2" },
    hero: "Aoi",
    weather: "petals",
    chapters: [
      { num: 1, title: "The Night-Blooming Clock", blurb: "A glasshouse orchid only opens when someone tells it a true secret." },
      { num: 2, title: "Rainwater & Mint", blurb: "Aoi bottles morning dew to wake a fern sleeping since the winter flood." },
      { num: 3, title: "Spore Mail", blurb: "Dandelion seeds carry tiny folded notes down to the valley gardens." },
      { num: 4, title: "The Terrarium Town", blurb: "Inside a cracked bell jar, three beetles run a very tiny café." },
      { num: 5, title: "Solstice Harvest", blurb: "Lanterns hang among the vines as the first summer fruit turns gold." },
    ],
  },
  {
    slug: "quarter-slot-chronicles",
    title: "Quarter-Slot Chronicles",
    genre: "Retro Sci-Fi · Comedy",
    motif: "arcade",
    pal: { sky: "#21153a", sky2: "#4d276b", ink: "#150e26", accent: "#69f0e0", accent2: "#ff6b9d", cream: "#fbf4ff" },
    hero: "Niko",
    weather: "stars",
    chapters: [
      { num: 1, title: "Player Two Enters", blurb: "A high score from 1989 starts blinking with a message for the night clerk." },
      { num: 2, title: "Coin Return Fortune", blurb: "Every bent quarter from the change machine buys a strange new level." },
      { num: 3, title: "The Pinball Comet", blurb: "One silver ball bounces clean across three cabinets and opens a secret menu." },
      { num: 4, title: "Bonus Stage Rain", blurb: "When the power flickers, the arcade characters step out to play checkers." },
      { num: 5, title: "Credits Never Roll", blurb: "Niko finds the initials of the friend who built the very last machine." },
    ],
  },
  {
    slug: "vermilion-gate",
    title: "Vermilion Gate",
    genre: "Folklore · Supernatural",
    motif: "shrine",
    pal: { sky: "#291a2e", sky2: "#5a324c", ink: "#1b101f", accent: "#ffd68a", accent2: "#d94343", cream: "#fff5ed" },
    hero: "Mei",
    weather: "petals",
    chapters: [
      { num: 1, title: "Steps Above the Cedars", blurb: "At dusk the stone stairs gain an extra step nobody remembers climbing." },
      { num: 2, title: "Foxfire Tea Ceremony", blurb: "Two polite kitsune offer warm hojicha in exchange for a riddle." },
      { num: 3, title: "The Cedar Bell", blurb: "One gentle ring clears a week of mountain mist." },
      { num: 4, title: "Festival of Masks", blurb: "Everyone wears a smile they painted for someone they miss." },
      { num: 5, title: "Red String at Sunrise", blurb: "The gate stands quiet again—except for two small pawprints in the dew." },
    ],
  },
  {
    slug: "brass-hour-guild",
    title: "Brass Hour Guild",
    genre: "Steampunk · Mystery",
    motif: "clockwork",
    pal: { sky: "#26201a", sky2: "#4d3f31", ink: "#191410", accent: "#f2c16b", accent2: "#c7724c", cream: "#faf3e6" },
    hero: "Eli",
    weather: "stars",
    chapters: [
      { num: 1, title: "The Missing Second", blurb: "Every tower clock in the quarter agrees to pause at 11:59." },
      { num: 2, title: "Mainspring Lullaby", blurb: "Eli oils a pocket watch that hums the melody of a vanished opera." },
      { num: 3, title: "Pendulum Bridge", blurb: "A walkway swings into alignment once every twelve chimes." },
      { num: 4, title: "The Apprentice's Gear", blurb: "A tiny copper tooth fits the oldest engine under City Hall." },
      { num: 5, title: "Noon in Tandem", blurb: "When the great bell strikes, every clock keeps time together again." },
    ],
  },
  {
    slug: "ridge-and-cloud",
    title: "Ridge & Cloud",
    genre: "Travel · Slice of Life",
    motif: "mountain",
    pal: { sky: "#23394d", sky2: "#547c96", ink: "#182531", accent: "#ffd791", accent2: "#d97b66", cream: "#f9f6f0" },
    hero: "Yuki",
    weather: "stars",
    chapters: [
      { num: 1, title: "First Camp Above Timber", blurb: "Yuki brews cocoa over a brass stove while the valley fills with clouds." },
      { num: 2, title: "The Trail Marker's Song", blurb: "A weathered cairn holds a tin box full of travelers' sketches." },
      { num: 3, title: "Passing the Summit Hut", blurb: "Warm soup and dry socks turn strangers into a hiking crew." },
      { num: 4, title: "Snowline Postcard", blurb: "A bright red mailbox stands solitary beside a frozen ridge." },
      { num: 5, title: "Alpenglow Descent", blurb: "The mountains turn rose-gold for three unforgettable minutes." },
    ],
  },
  {
    slug: "velvet-curtain-players",
    title: "Velvet Curtain Players",
    genre: "Drama · Mystery",
    motif: "theatre",
    pal: { sky: "#241624", sky2: "#4d2b44", ink: "#170d17", accent: "#ffd479", accent2: "#b83b5e", cream: "#fff6ec" },
    hero: "Jun",
    weather: "stars",
    chapters: [
      { num: 1, title: "Rehearsal for Nobody", blurb: "The stage lights come on by themselves every Tuesday at midnight." },
      { num: 2, title: "The Prompt Book", blurb: "Jun finds penciled lines from an act the playwright never finished." },
      { num: 3, title: "Footlight Ghosts", blurb: "Two old props whisper cues from the velvet wings." },
      { num: 4, title: "Matinee Rain", blurb: "A full house appears the moment the thunder rolls over the marquee." },
      { num: 5, title: "Standing Ovation", blurb: "The curtain falls on a final bow meant for the empty balcony." },
    ],
  },
];

function buildPages(series, ch) {
  const h = series.hero;
  const t = ch.title;
  return [
    [
      { motif: series.motif, weather: series.weather, pos: "bottom", speaker: "", line: `${series.title} — ${t}. ${ch.blurb}` },
      { motif: series.motif, weather: "stars", pos: "top", speaker: h, line: `Every quiet hour leaves a clue if you know where to listen.` },
    ],
    [
      { motif: series.motif, weather: series.weather, pos: "bottom", speaker: "", line: `The light shifted across the floor as ${h} paused to take a closer look.` },
      { motif: series.motif, weather: "stars", pos: "top", speaker: h, line: `Wait… I've never noticed that detail here before.` },
    ],
    [
      { motif: series.motif, weather: series.weather, pos: "bottom", speaker: "Stranger", line: `Most people hurry right past "${t}." I'm glad you stopped.` },
      { motif: series.motif, weather: "stars", pos: "top", speaker: h, line: `Then tell me what happens next.` },
    ],
    [
      { motif: series.motif, weather: series.weather, pos: "bottom", speaker: "", line: `For a long moment, the whole room held its breath around them.` },
      { motif: series.motif, weather: "petals", pos: "top", speaker: h, line: `It wasn't lost at all. It was just waiting for the right moment.` },
    ],
    [
      { motif: series.motif, weather: series.weather, pos: "bottom", speaker: "Stranger", line: `Keep this. You'll know who needs it before sunrise.` },
      { motif: series.motif, weather: "stars", pos: "top", speaker: h, line: `I'll make sure it gets there safely.` },
    ],
    [
      { motif: series.motif, weather: "petals", pos: "bottom", speaker: "", line: `Outside, the sky softened toward morning. The chapter closed with a quiet promise.` },
      { motif: series.motif, weather: "stars", pos: "top", speaker: "", line: `End of Chapter ${ch.num}: ${t}. Next chapter ready in Kitsune Originals.` },
    ],
  ];
}

const generatedEntries = [];

let sIdx = 0;
for (const series of SERIES_DEFS) {
  sIdx++;
  for (const ch of series.chapters) {
    const dirName = `${series.slug}-${ch.num}`;
    const dir = path.join(OUT, dirName);
    mkdirSync(dir, { recursive: true });
    const seedBase = sIdx * 1000 + ch.num * 97;

    writeFileSync(path.join(dir, "000.svg"), renderCover(series, ch, series.pal, seedBase));
    const pairs = buildPages(series, ch);
    for (let i = 0; i < pairs.length; i++) {
      writeFileSync(
        path.join(dir, `${String(i + 1).padStart(3, "0")}.svg`),
        renderStoryPage(series, ch, i, pairs[i], series.pal, seedBase + i * 17)
      );
    }

    generatedEntries.push({
      id: `orig-${dirName}`,
      type: "manga",
      title: `${series.title} · Ch. ${ch.num}: ${ch.title}`,
      series: series.title,
      volume: ch.num,
      pages: 7,
      cover: `/originals/${dirName}/000.svg`,
      blurb: ch.blurb,
      urls: Array.from({ length: 7 }, (_, i) => `/originals/${dirName}/${String(i).padStart(3, "0")}.svg`),
      minutes: 4,
      genre: series.genre,
    });
  }
}

console.log(`Generated ${generatedEntries.length} manga chapters (${generatedEntries.length * 7} SVG pages) across ${SERIES_DEFS.length} series.`);
writeFileSync(path.join(__dirname, "manga-mega-entries.json"), JSON.stringify(generatedEntries, null, 2));
