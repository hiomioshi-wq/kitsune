// Generates 60 MORE Kitsune Original manga chapters (Vol. 3: 12 series x 5 chapters = 420 SVGs)
// directly readable offline inside Kitsune (CC BY 4.0).
// Run: node tools/make-manga-mega3.mjs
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
    return Array.from({ length: 34 }, () => {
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
    case "balloon":
      return `<circle cx="${cx}" cy="${h * 0.38}" r="126" fill="${accent}" stroke="${ink}" stroke-width="5"/>
        <path d="M ${cx - 120} ${h * 0.38} Q ${cx} ${h * 0.62} ${cx + 120} ${h * 0.38}" fill="none" stroke="${accent2}" stroke-width="18"/>
        <line x1="${cx - 40}" y1="${h * 0.5}" x2="${cx - 28}" y2="${h * 0.6}" stroke="${ink}" stroke-width="4"/>
        <line x1="${cx + 40}" y1="${h * 0.5}" x2="${cx + 28}" y2="${h * 0.6}" stroke="${ink}" stroke-width="4"/>
        <rect x="${cx - 40}" y="${h * 0.6}" width="80" height="58" rx="8" fill="${cream}" stroke="${ink}" stroke-width="5"/>`;
    case "teacup":
      return `<ellipse cx="${cx}" cy="${h * 0.68}" rx="150" ry="26" fill="${cream}" stroke="${ink}" stroke-width="5"/>
        <path d="M ${cx - 95} ${h * 0.5} Q ${cx - 95} ${h * 0.68} ${cx} ${h * 0.68} Q ${cx + 95} ${h * 0.68} ${cx + 95} ${h * 0.5} Z" fill="${accent}" stroke="${ink}" stroke-width="5"/>
        <path d="M ${cx + 92} ${h * 0.53} a 26 26 0 1 1 0 42" fill="none" stroke="${accent}" stroke-width="12"/>
        <path d="M ${cx - 32} ${h * 0.44} Q ${cx - 50} ${h * 0.35} ${cx - 24} ${h * 0.28}" fill="none" stroke="${cream}" stroke-width="6" opacity=".7" stroke-linecap="round"/>
        <path d="M ${cx + 16} ${h * 0.44} Q ${cx + 36} ${h * 0.34} ${cx + 10} ${h * 0.26}" fill="none" stroke="${cream}" stroke-width="6" opacity=".7" stroke-linecap="round"/>`;
    case "origami":
      return `<g transform="translate(${cx} ${h * 0.52})">
        <polygon points="-180,40 0,-110 180,20 0,80" fill="${cream}" stroke="${ink}" stroke-width="5"/>
        <polygon points="0,-110 180,20 20,-10" fill="${accent}" stroke="${ink}" stroke-width="4"/>
        <polygon points="-180,40 0,80 20,-10" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
      </g>`;
    case "lotus":
      return `<rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="${sky2}" opacity=".75"/>
        <ellipse cx="${cx}" cy="${h * 0.65}" rx="170" ry="34" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <g transform="translate(${cx} ${h * 0.62})">
          <ellipse cx="0" cy="-42" rx="34" ry="70" fill="${cream}" stroke="${ink}" stroke-width="4"/>
          <ellipse cx="-44" cy="-26" rx="30" ry="62" fill="${accent}" stroke="${ink}" stroke-width="4" transform="rotate(-32 -44 -26)"/>
          <ellipse cx="44" cy="-26" rx="30" ry="62" fill="${accent}" stroke="${ink}" stroke-width="4" transform="rotate(32 44 -26)"/>
        </g>`;
    case "ferry":
      return `<rect x="0" y="${h * 0.64}" width="${w}" height="${h * 0.36}" fill="${sky2}" opacity=".85"/>
        <g transform="translate(${cx} ${h * 0.62})">
          <path d="M -180 0 L 180 0 L 140 50 L -140 50 Z" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="-110" y="-76" width="220" height="76" rx="8" fill="${accent}" stroke="${ink}" stroke-width="5"/>
          <rect x="-80" y="-56" width="52" height="34" rx="5" fill="${sky2}" stroke="${ink}" stroke-width="3"/>
          <rect x="-10" y="-56" width="52" height="34" rx="5" fill="${sky2}" stroke="${ink}" stroke-width="3"/>
          <rect x="60" y="-56" width="36" height="34" rx="5" fill="${sky2}" stroke="${ink}" stroke-width="3"/>
          <rect x="-24" y="-116" width="44" height="40" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        </g>`;
    default: // tower
      return `<path d="M 0 ${h} L 0 ${h * 0.72} Q ${w * 0.5} ${h * 0.6} ${w} ${h * 0.72} L ${w} ${h} Z" fill="${sky2}" opacity=".7"/>
        <g transform="translate(${cx} ${h * 0.72})">
          <rect x="-66" y="-260" width="132" height="270" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <polygon points="-86,-260 0,-360 86,-260" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
          <circle cx="0" cy="-180" r="46" fill="${accent}" stroke="${ink}" stroke-width="5"/>
          <line x1="0" y1="-180" x2="0" y2="-212" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
          <line x1="0" y1="-180" x2="22" y2="-172" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
        </g>`;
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
    const r = rng(ps), id = `cp3-${ps}`;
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

const SERIES_DEFS = [
  { slug: "echo-balloon-mail", title: "Echo Balloon Mail", motif: "balloon", hero: "Lina", weather: "stars", pal: { sky: "#1f2b4d", sky2: "#4d6fa3", ink: "#121a30", accent: "#ffd27a", accent2: "#e06d6d", cream: "#fff8ee" }, titles: ["Rising Over Pine Valley", "The Cloud Postmark", "Crosswind Promise", "Basket Full of Lanterns", "Landing at Dawn"] },
  { slug: "origami-weather", title: "Origami Weather", motif: "origami", hero: "Saku", weather: "petals", pal: { sky: "#26384d", sky2: "#58809e", ink: "#152230", accent: "#ffe399", accent2: "#d97868", cream: "#fbf6ef" }, titles: ["The Folded Breeze", "Paper Cranes at Noon", "Umbrella Crease", "Storm Inside a Square", "First Sun Fold"] },
  { slug: "teacup-observatory", title: "Teacup Observatory", motif: "teacup", hero: "Haru", weather: "stars", pal: { sky: "#24213b", sky2: "#544875", ink: "#161326", accent: "#f7d486", accent2: "#c96f6f", cream: "#fdf7f0" }, titles: ["Steam and Saturn", "Jasmine Eclipse", "The Porcelain Rim", "Midnight Oolong", "Dawn Infusion"] },
  { slug: "lotus-pond-books", title: "Lotus Pond Books", motif: "lotus", hero: "Yume", weather: "petals", pal: { sky: "#1d3834", sky2: "#3b6e65", ink: "#122421", accent: "#ffc4d4", accent2: "#7ec4a8", cream: "#f9fbf8" }, titles: ["Petals Between Pages", "Floating Shelf Three", "Koi Bookmark", "Monsoon Over the Pond", "Morning Bloom"] },
  { slug: "snowbell-ferry", title: "Snowbell Ferry", motif: "ferry", hero: "Riku", weather: "rain", pal: { sky: "#182838", sky2: "#355570", ink: "#101a24", accent: "#ffe08c", accent2: "#c85a53", cream: "#f6f7f9" }, titles: ["Last Crossing South", "Bell in the Mist", "Deckchair Stories", "Harbor Reflection", "First Ferry Home"] },
  { slug: "amber-clocktower", title: "Amber Clocktower", motif: "tower", hero: "Cora", weather: "stars", pal: { sky: "#2b201c", sky2: "#61483b", ink: "#1a1310", accent: "#f5c26b", accent2: "#cc664b", cream: "#fcf4e8" }, titles: ["Chiming Twice", "Stairs to the Dial", "Pigeon on the Minute Hand", "Brass Pendulum", "Midnight Reset"] },
  { slug: "sky-lantern-drift", title: "Sky Lantern Drift", motif: "balloon", hero: "Taro", weather: "petals", pal: { sky: "#291c3d", sky2: "#633e6e", ink: "#181024", accent: "#ffd782", accent2: "#f07e7e", cream: "#fff6f0" }, titles: ["Warm Air Rising", "Above the Festival", "Drifting North", "Paper Compass", "Morning Meadow"] },
  { slug: "cinder-and-kettle", title: "Cinder & Kettle", motif: "teacup", hero: "Maki", weather: "rain", pal: { sky: "#2e2422", sky2: "#614a42", ink: "#1c1514", accent: "#ffcf7d", accent2: "#d9664c", cream: "#fff7ef" }, titles: ["First Whistle", "Rainy Afternoon Pot", "Roasted Barley", "Borrowed Saucer", "Quiet Evening Cup"] },
  { slug: "paper-crane-express", title: "Paper Crane Express", motif: "origami", hero: "Ken", weather: "stars", pal: { sky: "#17253d", sky2: "#395680", ink: "#0f1929", accent: "#9ee5ff", accent2: "#f2b26b", cream: "#f7f9fc" }, titles: ["Silver Wing", "Midnight Dispatch", "Rooftop Relay", "Folded Secret", "Morning Delivery"] },
  { slug: "jade-pond-lanterns", title: "Jade Pond Lanterns", motif: "lotus", hero: "Nana", weather: "stars", pal: { sky: "#142e28", sky2: "#2d5e52", ink: "#0c1c18", accent: "#ffe396", accent2: "#7ec49c", cream: "#f5faf6" }, titles: ["First Candle", "Dragonfly Rest", "Reflections at Two", "Bridge of Lilies", "Sunrise Ripple"] },
  { slug: "harbor-bell-crossing", title: "Harbor Bell Crossing", motif: "ferry", hero: "Jiro", weather: "stars", pal: { sky: "#152136", sky2: "#2f4769", ink: "#0e1524", accent: "#ffd479", accent2: "#d96459", cream: "#f7f6f2" }, titles: ["Pier Four Departure", "Lantern on the Bow", "Halfway Buoy", "Foghorn Lullaby", "Docking at Light"] },
  { slug: "vellum-bell-tower", title: "Vellum Bell Tower", motif: "tower", hero: "Airi", weather: "petals", pal: { sky: "#262338", sky2: "#50476e", ink: "#171424", accent: "#f7d486", accent2: "#bf5b6e", cream: "#fbf5ee" }, titles: ["High Window", "Ink on the Ledge", "Wind Through the Arch", "Noon Chime", "Sunset Sketch"] },
];

const entries = [];
let idx = 0;
for (const s of SERIES_DEFS) {
  idx++;
  for (let c = 0; c < s.titles.length; c++) {
    const ch = { num: c + 1, title: s.titles[c] };
    const dirName = `${s.slug}-${ch.num}`;
    const dir = path.join(OUT, dirName);
    mkdirSync(dir, { recursive: true });
    const seedBase = 40000 + idx * 1000 + ch.num * 97;
    writeFileSync(path.join(dir, "000.svg"), renderCover(s, ch, s.pal, seedBase));
    const pairs = [
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `${s.title} — Ch. ${ch.num}: ${ch.title}.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `Today feels like the start of a story worth keeping.` }],
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `${s.hero} paused by the railing and listened to the wind change.` }, { weather: "petals", pos: "top", speaker: s.hero, line: `There it is—the quiet clue we almost missed.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Friend", line: `Every road in "${ch.title}" loops back to kindness.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `Then let's walk it all the way to the end.` }],
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `A warm glow spread across the sky as they shared a laugh.` }, { weather: "petals", pos: "top", speaker: s.hero, line: `Hold on—I want to remember this exact minute.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Friend", line: `Keep the next page open. Tomorrow brings another chapter.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `Deal. See you at sunrise.` }],
      [{ weather: "petals", pos: "bottom", speaker: "", line: `Soft morning light settled over the town below.` }, { weather: "stars", pos: "top", speaker: "", line: `End of Ch. ${ch.num}: ${ch.title} · Kitsune Originals (CC BY 4.0).` }],
    ];
    for (let i = 0; i < pairs.length; i++) {
      writeFileSync(path.join(dir, `${String(i + 1).padStart(3, "0")}.svg`), renderStoryPage(s, ch, i, pairs[i], s.pal, seedBase + i * 17));
    }
    entries.push({
      id: `orig-${dirName}`,
      type: "manga",
      title: `${s.title} · Ch. ${ch.num}: ${ch.title}`,
      series: s.title,
      volume: ch.num,
      pages: 7,
      cover: `/originals/${dirName}/000.svg`,
      blurb: `${s.hero} discovers "${ch.title}" in chapter ${ch.num} of ${s.title}.`,
      minutes: 4,
    });
  }
}

writeFileSync(path.join(__dirname, "manga-mega3-entries.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} more manga chapters (${entries.length * 7} SVGs) across ${SERIES_DEFS.length} series.`);
