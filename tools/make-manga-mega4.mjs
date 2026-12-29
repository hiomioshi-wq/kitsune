// Generates 80 MORE Kitsune Original manga chapters (Vol. 4: 16 series x 5 chapters = 560 SVGs)
// directly readable offline inside Kitsune (CC BY 4.0).
// Run: node tools/make-manga-mega4.mjs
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
    case "compass":
      return `<circle cx="${cx}" cy="${h * 0.52}" r="145" fill="${cream}" stroke="${ink}" stroke-width="6"/>
        <circle cx="${cx}" cy="${h * 0.52}" r="120" fill="none" stroke="${accent2}" stroke-width="3" stroke-dasharray="10 8"/>
        <polygon points="${cx},${h * 0.52 - 110} ${cx + 28},${h * 0.52} ${cx},${h * 0.52 + 110} ${cx - 28},${h * 0.52}" fill="${accent}" stroke="${ink}" stroke-width="4"/>
        <polygon points="${cx},${h * 0.52 - 110} ${cx + 28},${h * 0.52} ${cx - 28},${h * 0.52}" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <circle cx="${cx}" cy="${h * 0.52}" r="14" fill="${ink}"/>`;
    case "kite":
      return `<path d="M ${cx - 220} ${h * 0.85} Q ${cx - 120} ${h * 0.62} ${cx} ${h * 0.48}" fill="none" stroke="${cream}" stroke-width="4" opacity=".8"/>
        <g transform="translate(${cx} ${h * 0.44}) rotate(-18)">
          <polygon points="0,-120 88,-10 0,130 -88,-10" fill="${accent}" stroke="${ink}" stroke-width="5"/>
          <polygon points="0,-120 88,-10 0,-10" fill="${accent2}"/>
          <line x1="0" y1="-120" x2="0" y2="130" stroke="${ink}" stroke-width="4"/>
          <line x1="-88" y1="-10" x2="88" y2="-10" stroke="${ink}" stroke-width="4"/>
        </g>`;
    case "violin":
      return `<g transform="translate(${cx} ${h * 0.54}) rotate(-12)">
        <rect x="-12" y="-210" width="24" height="190" rx="6" fill="${ink}"/>
        <ellipse cx="0" cy="-20" rx="68" ry="62" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
        <ellipse cx="0" cy="68" rx="88" ry="74" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
        <rect x="-10" y="-120" width="20" height="210" fill="${accent}" opacity=".6"/>
        <line x1="-130" y1="60" x2="130" y2="-20" stroke="${cream}" stroke-width="7" stroke-linecap="round"/>
      </g>`;
    case "bridge":
      return `<rect x="0" y="${h * 0.68}" width="${w}" height="${h * 0.32}" fill="${sky2}" opacity=".8"/>
        <path d="M 40 ${h * 0.68} Q ${cx} ${h * 0.36} ${w - 40} ${h * 0.68}" fill="none" stroke="${accent2}" stroke-width="24"/>
        <path d="M 40 ${h * 0.68} Q ${cx} ${h * 0.36} ${w - 40} ${h * 0.68}" fill="none" stroke="${ink}" stroke-width="4"/>
        ${[0.25, 0.38, 0.5, 0.62, 0.75].map((f) => `<line x1="${w * f}" y1="${h * 0.52}" x2="${w * f}" y2="${h * 0.68}" stroke="${accent}" stroke-width="6"/>`).join("")}`;
    case "radio":
      return `<g transform="translate(${cx} ${h * 0.58})">
        <line x1="70" y1="-80" x2="150" y2="-200" stroke="${cream}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="150" cy="-200" r="10" fill="${accent}"/>
        <rect x="-140" y="-80" width="280" height="165" rx="22" fill="${cream}" stroke="${ink}" stroke-width="6"/>
        <circle cx="-60" cy="4" r="46" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
        <rect x="14" y="-42" width="102" height="36" rx="8" fill="${accent}" stroke="${ink}" stroke-width="4"/>
        <circle cx="40" cy="36" r="18" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
        <circle cx="94" cy="36" r="18" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
      </g>`;
    default: // pagoda
      return `<g transform="translate(${cx} ${h * 0.74})">
        ${[0, 1, 2].map((lvl) => {
          const y = -lvl * 88, hw = 110 - lvl * 22;
          return `<rect x="${-hw * 0.65}" y="${y - 68}" width="${hw * 1.3}" height="68" fill="${cream}" stroke="${ink}" stroke-width="4"/>
            <path d="M ${-hw - 26} ${y - 68} Q 0 ${y - 106} ${hw + 26} ${y - 68} Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>`;
        }).join("")}
        <line x1="0" y1="-264" x2="0" y2="-338" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="0" cy="-340" r="12" fill="${accent}"/>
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
    const r = rng(ps), id = `cp4-${ps}`;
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
  { slug: "north-star-dial", title: "North Star Dial", motif: "compass", hero: "Leo", weather: "stars", pal: { sky: "#102033", sky2: "#284c70", ink: "#0c1624", accent: "#ffe08c", accent2: "#d95b5b", cream: "#f7f5f0" }, titles: ["Needle to Midnight", "True North Detour", "Brass Bearing", "Map in the Pocket", "Harbor Compass"] },
  { slug: "wind-kite-runners", title: "Wind Kite Runners", motif: "kite", hero: "Kiko", weather: "petals", pal: { sky: "#203854", sky2: "#5080a6", ink: "#122236", accent: "#ffd478", accent2: "#e06d6d", cream: "#fffaf2" }, titles: ["First Gust", "Paper Tail", "Ridge Over the Bay", "Tangled String", "Blue Sky Relay"] },
  { slug: "midnight-conservatory", title: "Midnight Conservatory", motif: "violin", hero: "Clara", weather: "stars", pal: { sky: "#24192e", sky2: "#52325c", ink: "#160f1d", accent: "#f7cf79", accent2: "#b85555", cream: "#fcf6f0" }, titles: ["Third String", "Empty Stage Echo", "Rosin and Rain", "Encore at Two", "First Light Sonata"] },
  { slug: "red-arch-crossing", title: "Red Arch Crossing", motif: "bridge", hero: "Shin", weather: "rain", pal: { sky: "#1a2936", sky2: "#3b5970", ink: "#111b24", accent: "#ffd782", accent2: "#c94a4a", cream: "#f9f6f0" }, titles: ["Span in the Fog", "River Lanterns", "Halfway Post", "Footsteps North", "Sunrise Over Water"] },
  { slug: "pinecone-radio", title: "Pinecone Radio", motif: "radio", hero: "Pip", weather: "stars", pal: { sky: "#1d3328", sky2: "#3f6954", ink: "#112119", accent: "#ffd685", accent2: "#d9775b", cream: "#f7f9f2" }, titles: ["Static at 1 AM", "Dial 98.5", "Mountain Weather", "Night Request", "Sign-Off Song"] },
  { slug: "five-roof-pagoda", title: "Five Roof Pagoda", motif: "pagoda", hero: "Aki", weather: "petals", pal: { sky: "#291c2e", sky2: "#5e3d59", ink: "#1a111d", accent: "#ffd98a", accent2: "#cf4f4f", cream: "#fff6ee" }, titles: ["First Eave", "Bell on Floor Three", "Cedar Steps", "Rain From the Spire", "Dawn Over Kyoto"] },
  { slug: "golden-needle-guild", title: "Golden Needle Guild", motif: "compass", hero: "Mara", weather: "stars", pal: { sky: "#2b241c", sky2: "#5c4d3b", ink: "#1a1510", accent: "#f5c56c", accent2: "#c46d4c", cream: "#fbf4e8" }, titles: ["Apprentice Map", "Copper Ring", "East Wind Test", "Missing Landmark", "True Heading"] },
  { slug: "lantern-kite-guild", title: "Lantern Kite Guild", motif: "kite", hero: "Sota", weather: "stars", pal: { sky: "#1a203d", sky2: "#3f4b7d", ink: "#101429", accent: "#ffe08c", accent2: "#e06e85", cream: "#fff7f2" }, titles: ["Paper Frame", "Festival Breeze", "Glowing Tail", "Wind Shift", "Dawn Recovery"] },
  { slug: "attic-cello-club", title: "Attic Cello Club", motif: "violin", hero: "Emi", weather: "rain", pal: { sky: "#262133", sky2: "#524669", ink: "#161321", accent: "#f2c879", accent2: "#b56161", cream: "#faf5ef" }, titles: ["Bow and Dust", "Rain on the Skylight", "Second Chair", "Tuning in B Flat", "Rooftop Recital"] },
  { slug: "river-bend-bridge", title: "River Bend Bridge", motif: "bridge", hero: "Fumi", weather: "petals", pal: { sky: "#213647", sky2: "#4d7791", ink: "#13212e", accent: "#ffe399", accent2: "#cc6652", cream: "#f7f9fb" }, titles: ["Blossoms Downstream", "Stone Arch", "Evening Walk", "Lantern Reflection", "Clear Morning"] },
  { slug: "shortwave-cabin", title: "Shortwave Cabin", motif: "radio", hero: "Dan", weather: "rain", pal: { sky: "#1d2738", sky2: "#3e5270", ink: "#121824", accent: "#9ce5ff", accent2: "#e0845c", cream: "#f5f7fa" }, titles: ["Beacon Call", "Cabin on Ridge Four", "Morse Coffee", "Clear Frequency", "Morning Broadcast"] },
  { slug: "mist-hill-pagoda", title: "Mist Hill Pagoda", motif: "pagoda", hero: "Hina", weather: "stars", pal: { sky: "#192638", sky2: "#36506e", ink: "#101924", accent: "#ffd98c", accent2: "#c95353", cream: "#f9f6f1" }, titles: ["Steps in Cloud", "Old Bell Rope", "Mossy Wall", "Lantern Watch", "Valley Below"] },
  { slug: "silver-compass-club", title: "Silver Compass Club", motif: "compass", hero: "Yuto", weather: "petals", pal: { sky: "#1c333b", sky2: "#3d6e78", ink: "#112126", accent: "#ffe08c", accent2: "#d9755b", cream: "#f5fafa" }, titles: ["Field Note One", "Pine Trail", "Lost Marker", "Sunset Bearing", "Basecamp Tea"] },
  { slug: "paper-wing-festival", title: "Paper Wing Festival", motif: "kite", hero: "Miyu", weather: "petals", pal: { sky: "#2d2542", sky2: "#6b4f82", ink: "#1c1629", accent: "#ffd480", accent2: "#e87898", cream: "#fff6fa" }, titles: ["Bamboo Ribs", "Launch Hill", "Ribbon Stream", "Evening Lift", "High Above"] },
  { slug: "ember-fiddle-hall", title: "Ember Fiddle Hall", motif: "violin", hero: "Koa", weather: "stars", pal: { sky: "#2b1c1f", sky2: "#63383f", ink: "#1c1113", accent: "#ffcf78", accent2: "#c95149", cream: "#fff5ee" }, titles: ["Warm Rosin", "Corner Booth Waltz", "Lantern Stage", "Crowd Singalong", "Final Note"] },
  { slug: "twilight-archway", title: "Twilight Archway", motif: "bridge", hero: "Rina", weather: "stars", pal: { sky: "#1e1f38", sky2: "#484975", ink: "#121324", accent: "#ffd98a", accent2: "#d45f6f", cream: "#faf6f5" }, titles: ["First Step", "Glow Under the Arch", "Two Silhouettes", "Quiet Current", "Walk Home"] },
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
    const seedBase = 70000 + idx * 1000 + ch.num * 97;
    writeFileSync(path.join(dir, "000.svg"), renderCover(s, ch, s.pal, seedBase));
    const pairs = [
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `${s.title} — Ch. ${ch.num}: ${ch.title}.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `Every page opens a door to somewhere quiet and bright.` }],
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `${s.hero} glanced up as the horizon shifted color.` }, { weather: "petals", pos: "top", speaker: s.hero, line: `We found it right when we needed to.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Companion", line: `Good stories stay warm long after the last page.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `Let's make this chapter one to remember.` }],
      [{ weather: s.weather, pos: "bottom", speaker: "", line: `Silence fell gently across the valley around them.` }, { weather: "petals", pos: "top", speaker: s.hero, line: `Listen—the town is waking up.` }],
      [{ weather: "stars", pos: "bottom", speaker: "Companion", line: `Meet me here again for the next chapter.` }, { weather: "stars", pos: "top", speaker: s.hero, line: `I'll bring the tea.` }],
      [{ weather: "petals", pos: "bottom", speaker: "", line: `Golden morning spilled across the rooftops.` }, { weather: "stars", pos: "top", speaker: "", line: `End of Ch. ${ch.num}: ${ch.title} · Kitsune Originals (CC BY 4.0).` }],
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
      blurb: `${s.hero} explores "${ch.title}" in chapter ${ch.num} of ${s.title}.`,
      minutes: 4,
    });
  }
}

writeFileSync(path.join(__dirname, "manga-mega4-entries.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} more manga chapters (${entries.length * 7} SVGs) across ${SERIES_DEFS.length} series.`);
