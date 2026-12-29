// Generates 100 MORE Kitsune Original manga chapters (Vol. 5: 20 series x 5 chapters = 700 SVGs)
// directly readable offline inside Kitsune (CC BY 4.0).
// Run: node tools/make-manga-mega5.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "..", "public", "originals");
const W = 1000, H = 1500;
const FONT = `'Trebuchet MS','Segoe UI',system-ui,sans-serif`;
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function wrap(text, max) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

function rng(seed) {
  let s = seed | 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function drawSkyFx(kind, r, w, h, color) {
  if (kind === "rain") {
    return Array.from({ length: 32 }, () => {
      const x = r() * w, y = r() * h, len = 24 + r() * 34;
      return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 10).toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="#cde4f7" stroke-width="2" opacity="${(0.2 + r() * 0.35).toFixed(2)}"/>`;
    }).join("");
  }
  if (kind === "petals") {
    return Array.from({ length: 16 }, () => {
      const x = (r() * w).toFixed(1), y = (r() * h).toFixed(1), a = (r() * 360).toFixed(0);
      return `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="${color}" opacity="${(0.4 + r() * 0.45).toFixed(2)}" transform="rotate(${a} ${x} ${y})"/>`;
    }).join("");
  }
  return Array.from({ length: 38 }, () =>
    `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h * 0.65).toFixed(1)}" r="${(r() * 2.2 + 0.6).toFixed(1)}" fill="${color}" opacity="${(r() * 0.55 + 0.25).toFixed(2)}"/>`
  ).join("");
}

function drawMotif(motif, w, h, pal) {
  const cx = w * 0.5;
  const { ink, accent, accent2, cream, sky2 } = pal;
  switch (motif) {
    case "moon":
      return `<circle cx="${cx}" cy="${h * 0.42}" r="128" fill="${accent}" opacity=".22"/>
        <circle cx="${cx}" cy="${h * 0.42}" r="88" fill="${cream}" stroke="${ink}" stroke-width="5"/>
        <circle cx="${cx - 26}" cy="${h * 0.39}" r="18" fill="${accent}" opacity=".35"/>
        <path d="M 0 ${h} L 0 ${h * 0.72} Q ${w * 0.35} ${h * 0.58} ${w * 0.68} ${h * 0.74} T ${w} ${h * 0.68} L ${w} ${h} Z" fill="${sky2}" opacity=".85"/>`;
    case "torii":
      return `<g transform="translate(${cx} ${h * 0.72})">
        <rect x="-130" y="-200" width="26" height="210" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <rect x="104" y="-200" width="26" height="210" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <path d="M -185 -215 Q 0 -195 185 -215 L 172 -186 Q 0 -170 -172 -186 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <rect x="-162" y="-145" width="324" height="20" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <rect x="-20" y="-186" width="40" height="58" rx="4" fill="${ink}"/>
      </g>`;
    case "sailboat":
      return `<rect x="0" y="${h * 0.64}" width="${w}" height="${h * 0.36}" fill="${sky2}" opacity=".85"/>
        <g transform="translate(${cx} ${h * 0.64})">
          <path d="M -110 0 Q 0 46 110 0 L 84 -24 L -84 -24 Z" fill="${ink}"/>
          <line x1="0" y1="-24" x2="0" y2="-210" stroke="${cream}" stroke-width="7"/>
          <path d="M 6 -202 L 106 -52 L 6 -44 Z" fill="${cream}" stroke="${ink}" stroke-width="4"/>
          <path d="M -6 -160 L -74 -56 L -6 -48 Z" fill="${accent}" stroke="${ink}" stroke-width="4"/>
        </g>`;
    case "campfire":
      return `<path d="M 0 ${h} L 0 ${h * 0.76} Q ${w * 0.5} ${h * 0.66} ${w} ${h * 0.76} L ${w} ${h} Z" fill="${ink}" opacity=".55"/>
        <circle cx="${cx}" cy="${h * 0.65}" r="140" fill="${accent}" opacity=".22"/>
        <path d="M ${cx} ${h * 0.45} Q ${cx + 76} ${h * 0.58} ${cx + 42} ${h * 0.7} Q ${cx} ${h * 0.74} ${cx - 42} ${h * 0.7} Q ${cx - 76} ${h * 0.58} ${cx} ${h * 0.45} Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <path d="M ${cx} ${h * 0.53} Q ${cx + 38} ${h * 0.62} ${cx} ${h * 0.7} Q ${cx - 38} ${h * 0.62} ${cx} ${h * 0.53} Z" fill="${accent}"/>
        <rect x="${cx - 74}" y="${h * 0.69}" width="148" height="22" rx="8" fill="#5e3e29" stroke="${ink}" stroke-width="4"/>`;
    case "book":
      return `<g transform="translate(${cx} ${h * 0.56})">
        <path d="M -180 -60 Q -90 -100 0 -56 Q 90 -100 180 -60 L 180 96 Q 90 56 0 100 Q -90 56 -180 96 Z" fill="${cream}" stroke="${ink}" stroke-width="6"/>
        <line x1="0" y1="-56" x2="0" y2="100" stroke="${ink}" stroke-width="5"/>
        <line x1="-140" y1="-20" x2="-34" y2="-16" stroke="${accent2}" stroke-width="6" opacity=".6"/>
        <line x1="-140" y1="12" x2="-34" y2="16" stroke="${accent2}" stroke-width="6" opacity=".6"/>
        <line x1="34" y1="-16" x2="140" y2="-20" stroke="${accent}" stroke-width="6" opacity=".7"/>
        <line x1="34" y1="16" x2="140" y2="12" stroke="${accent}" stroke-width="6" opacity=".7"/>
      </g>`;
    default: // mountain
      return `<circle cx="${w * 0.3}" cy="${h * 0.25}" r="58" fill="${accent}" opacity=".85"/>
        <path d="M 0 ${h} L 0 ${h * 0.64} L ${w * 0.22} ${h * 0.38} L ${w * 0.44} ${h * 0.56} L ${w * 0.68} ${h * 0.28} L ${w * 0.9} ${h * 0.52} L ${w} ${h * 0.44} L ${w} ${h} Z" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
        <path d="M ${w * 0.68} ${h * 0.28} L ${w * 0.6} ${h * 0.38} L ${w * 0.68} ${h * 0.4} L ${w * 0.76} ${h * 0.38} Z" fill="${cream}"/>`;
  }
}

function drawCaption(x, y, maxW, speaker, text, pal) {
  const lines = wrap(text, Math.floor(maxW / 16.5));
  const lineH = 32, padY = speaker ? 46 : 22;
  const boxH = padY + lines.length * lineH + 14;
  return `<g>
    <rect x="${x}" y="${y}" width="${maxW}" height="${boxH}" rx="12" fill="${pal.cream}" stroke="${pal.ink}" stroke-width="4"/>
    ${speaker ? `<text x="${x + 22}" y="${y + 30}" fill="${pal.accent2}" font-family="${FONT}" font-size="18" font-weight="800" letter-spacing="1.5">${esc(speaker.toUpperCase())}</text>` : ""}
    ${lines.map((ln, i) => `<text x="${x + 22}" y="${y + (speaker ? 64 : 42) + i * lineH}" fill="${pal.ink}" font-family="${FONT}" font-size="25" font-weight="600">${esc(ln)}</text>`).join("")}
  </g>`;
}

function renderCover(s, ch, pal, seed) {
  const r = rng(seed);
  const titleLines = wrap(s.title, 18);
  const subLines = wrap(`Ch. ${ch.num}: ${ch.title}`, 28);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <title>${esc(s.title)} · Ch. ${ch.num}: ${esc(ch.title)} (Cover)</title>
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky}"/><stop offset="1" stop-color="${pal.sky2}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${drawSkyFx(s.weather, r, W, H, pal.cream)}
    ${drawMotif(s.motif, W, H, pal)}
    <rect x="48" y="48" width="${W - 96}" height="${H - 96}" rx="18" fill="none" stroke="${pal.cream}" stroke-width="3" opacity=".35"/>
    <rect x="72" y="78" width="${W - 144}" height="${130 + titleLines.length * 74 + subLines.length * 40}" rx="16" fill="${pal.ink}" opacity=".9"/>
    <text x="${W / 2}" y="138" text-anchor="middle" fill="${pal.accent}" font-family="${FONT}" font-size="24" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · MANGA</text>
    ${titleLines.map((ln, i) => `<text x="${W / 2}" y="${220 + i * 74}" text-anchor="middle" fill="${pal.cream}" font-family="${FONT}" font-size="64" font-weight="900">${esc(ln)}</text>`).join("")}
    ${subLines.map((ln, i) => `<text x="${W / 2}" y="${226 + titleLines.length * 74 + i * 38}" text-anchor="middle" fill="${pal.accent}" font-family="${FONT}" font-size="30" font-weight="700">${esc(ln)}</text>`).join("")}
    <rect x="280" y="1340" width="440" height="60" rx="30" fill="${pal.cream}" stroke="${pal.ink}" stroke-width="4"/>
    <text x="${W / 2}" y="1379" text-anchor="middle" fill="${pal.ink}" font-family="${FONT}" font-size="22" font-weight="800" letter-spacing="2">VOLUME ${ch.num} · CC BY 4.0</text>
  </svg>\n`;
}

function renderStoryPage(s, ch, pageIdx, pair, pal, seed) {
  const split = pageIdx % 2 === 0 ? 730 : 620;
  const drawP = (x, y, pw, ph, spec, ps) => {
    const r = rng(ps), id = `cp5-${ps}`;
    const textY = spec.pos === "top" ? 22 : ph - 165;
    return `<g transform="translate(${x} ${y})">
      <defs><clipPath id="${id}"><rect width="${pw}" height="${ph}" rx="6"/></clipPath>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky}"/><stop offset="1" stop-color="${pal.sky2}"/></linearGradient></defs>
      <g clip-path="url(#${id})">
        <rect width="${pw}" height="${ph}" fill="url(#${id}-g)"/>
        ${drawSkyFx(spec.weather, r, pw, ph, pal.accent)}
        ${drawMotif(s.motif, pw, ph, pal)}
        ${drawCaption(24, Math.max(18, Math.min(textY, ph - 150)), pw - 48, spec.speaker || "", spec.line, pal)}
      </g>
      <rect width="${pw}" height="${ph}" rx="6" fill="none" stroke="${pal.ink}" stroke-width="6"/>
    </g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <title>${esc(s.title)} · Ch. ${ch.num} · Page ${pageIdx + 1}</title>
    <rect width="${W}" height="${H}" fill="${pal.cream}"/>
    ${drawP(44, 44, 912, split, pair[0], seed * 31 + 1)}
    ${drawP(44, 68 + split, 912, 1356 - split, pair[1], seed * 31 + 2)}
    <text x="64" y="1464" fill="${pal.ink}" font-family="${FONT}" font-size="20" font-weight="700" opacity=".6">${esc(s.title)} · Ch. ${ch.num}</text>
    <text x="936" y="1464" text-anchor="end" fill="${pal.ink}" font-family="${FONT}" font-size="22" font-weight="800" opacity=".75">${pageIdx + 1} / 6</text>
  </svg>\n`;
}

const PALS = [
  { sky: "#182438", sky2: "#39567d", ink: "#0f1726", accent: "#ffd98a", accent2: "#d95b5b", cream: "#faf6f0" },
  { sky: "#261d36", sky2: "#5a4170", ink: "#171121", accent: "#ffe099", accent2: "#d46a82", cream: "#fbf5f2" },
  { sky: "#17332e", sky2: "#346b5f", ink: "#0e211e", accent: "#b8f2b2", accent2: "#e09f5e", cream: "#f7faf6" },
  { sky: "#2b201c", sky2: "#664838", ink: "#1a1310", accent: "#ffd178", accent2: "#cc5d4b", cream: "#fff6ec" },
];

const SERIES_DEFS = [
  ["crescent-postal", "Crescent Postal", "moon", "Mio", "stars"],
  ["cedar-shrine-path", "Cedar Shrine Path", "torii", "Ryo", "petals"],
  ["blue-sails-harbor", "Blue Sails Harbor", "sailboat", "Sora", "stars"],
  ["ember-camp-stories", "Ember Camp Stories", "campfire", "Tomi", "stars"],
  ["open-folio-guild", "Open Folio Guild", "book", "Eri", "petals"],
  ["high-peak-notes", "High Peak Notes", "mountain", "Kai", "stars"],
  ["silver-moon-bay", "Silver Moon Bay", "moon", "Nami", "rain"],
  ["crimson-gate-foxes", "Crimson Gate Foxes", "torii", "Kitsune", "petals"],
  ["driftwood-regatta", "Driftwood Regatta", "sailboat", "Haru", "petals"],
  ["pine-hearth-tales", "Pine Hearth Tales", "campfire", "Kana", "stars"],
  ["folio-at-midnight", "Folio at Midnight", "book", "Yuu", "stars"],
  ["cloud-ridge-pass", "Cloud Ridge Pass", "mountain", "Ren", "rain"],
  ["harvest-moon-inn", "Harvest Moon Inn", "moon", "Mei", "petals"],
  ["autumn-torii-walk", "Autumn Torii Walk", "torii", "Shin", "petals"],
  ["morning-tide-skiff", "Morning Tide Skiff", "sailboat", "Aoi", "stars"],
  ["sparks-and-cocoa", "Sparks & Cocoa", "campfire", "Nico", "stars"],
  ["vellum-chronicles", "Vellum Chronicles", "book", "Theo", "stars"],
  ["snow-crest-trail", "Snow Crest Trail", "mountain", "Yuki", "stars"],
  ["moonlit-bell-cove", "Moonlit Bell Cove", "moon", "Lina", "stars"],
  ["quiet-shrine-rain", "Quiet Shrine Rain", "torii", "Hana", "rain"],
];

const CHAPTER_TITLES = ["First Light", "The Quiet Clue", "Across the Ridge", "Lantern Promise", "Dawn Home"];
const entries = [];

SERIES_DEFS.forEach(([slug, title, motif, hero, weather], idx) => {
  const pal = PALS[idx % PALS.length];
  CHAPTER_TITLES.forEach((ct, c) => {
    const ch = { num: c + 1, title: ct };
    const dirName = `${slug}-${ch.num}`;
    const dir = path.join(OUT, dirName);
    mkdirSync(dir, { recursive: true });
    const seedBase = 110000 + idx * 1000 + ch.num * 97;
    writeFileSync(path.join(dir, "000.svg"), renderCover({ title, motif, weather }, ch, pal, seedBase));
    const pairs = [
      [{ weather, pos: "bottom", speaker: "", line: `${title} — Ch. ${ch.num}: ${ch.title}.` }, { weather: "stars", pos: "top", speaker: hero, line: `One small step and the whole map opens up.` }],
      [{ weather, pos: "bottom", speaker: "", line: `${hero} traced the quiet trail past the old milepost.` }, { weather: "petals", pos: "top", speaker: hero, line: `Look—someone left a lantern right where we needed it.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Traveler", line: `Every journey in "${ch.title}" begins with curiosity.` }, { weather: "stars", pos: "top", speaker: hero, line: `Let's keep going until we see the horizon.` }],
      [{ weather, pos: "bottom", speaker: "", line: `A gentle breeze swept across the quiet valley.` }, { weather: "petals", pos: "top", speaker: hero, line: `That view alone was worth the whole climb.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Traveler", line: `Save a bookmark here. Tomorrow brings the next chapter.` }, { weather: "stars", pos: "top", speaker: hero, line: `Always.` }],
      [{ weather: "petals", pos: "bottom", speaker: "", line: `Sunlight warmed the rooftops below as the chapter closed.` }, { weather: "stars", pos: "top", speaker: "", line: `End of Ch. ${ch.num}: ${ch.title} · Kitsune Originals (CC BY 4.0).` }],
    ];
    for (let i = 0; i < pairs.length; i++) {
      writeFileSync(path.join(dir, `${String(i + 1).padStart(3, "0")}.svg`), renderStoryPage({ title, motif }, ch, i, pairs[i], pal, seedBase + i * 17));
    }
    entries.push({
      id: `orig-${dirName}`,
      type: "manga",
      title: `${title} · Ch. ${ch.num}: ${ch.title}`,
      series: title,
      volume: ch.num,
      pages: 7,
      cover: `/originals/${dirName}/000.svg`,
      blurb: `${hero} sets out through "${ch.title}" in chapter ${ch.num} of ${title}.`,
      minutes: 4,
    });
  });
});

writeFileSync(path.join(__dirname, "manga-mega5-entries.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} more manga chapters (${entries.length * 7} SVGs) across ${SERIES_DEFS.length} series.`);
