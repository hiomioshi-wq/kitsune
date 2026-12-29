// Generates 40 MORE Kitsune Original manga chapters (8 series x 5 chapters = 280 SVGs)
// directly readable inside Kitsune without any external network requests (CC BY 4.0).
// Run: node tools/make-manga-mega2.mjs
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

function drawStars(r, w, h, count = 40, color = "#fff6d8") {
  let out = "";
  for (let i = 0; i < count; i++) {
    out += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h * 0.65).toFixed(1)}" r="${(r() * 2.2 + 0.6).toFixed(1)}" fill="${color}" opacity="${(r() * 0.55 + 0.25).toFixed(2)}"/>`;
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

function drawRain(r, w, h, count = 34, color = "#cde4f7") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, len = 26 + r() * 34;
    out += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 10).toFixed(1)}" y2="${(y + len).toFixed(1)}" stroke="${color}" stroke-width="2" opacity="${(0.2 + r() * 0.35).toFixed(2)}"/>`;
  }
  return out;
}

function drawMotif(motif, w, h, pal) {
  const cx = w * 0.5;
  const { ink, accent, accent2, cream, sky2 } = pal;
  switch (motif) {
    case "submarine":
      return `
        <rect x="0" y="0" width="${w}" height="${h}" fill="${sky2}" opacity=".35"/>
        <circle cx="${w * 0.25}" cy="${h * 0.26}" r="14" fill="${cream}" opacity=".35"/>
        <circle cx="${w * 0.78}" cy="${h * 0.34}" r="10" fill="${cream}" opacity=".35"/>
        <g transform="translate(${cx} ${h * 0.52})">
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
    case "bookshop":
      return `
        <g transform="translate(${cx} ${h * 0.68})">
          <rect x="-210" y="-190" width="420" height="205" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M -230 -190 L 0 -255 L 230 -190 Z" fill="${accent2}" stroke="${ink}" stroke-width="5"/>
          <rect x="-175" y="-130" width="190" height="105" rx="6" fill="${accent}" opacity=".65" stroke="${ink}" stroke-width="4"/>
          <rect x="65" y="-130" width="110" height="145" rx="6" fill="${sky2}" stroke="${ink}" stroke-width="4"/>
          <circle cx="-110" cy="-76" r="24" fill="${cream}" stroke="${ink}" stroke-width="3"/>
          <rect x="-28" y="-212" width="56" height="24" rx="4" fill="${ink}"/>
        </g>`;
    case "lighthouse":
      return `
        <circle cx="${w * 0.5}" cy="${h * 0.36}" r="76" fill="${accent}" opacity=".35"/>
        <rect x="0" y="${h * 0.64}" width="${w}" height="${h * 0.36}" fill="${sky2}" opacity=".8"/>
        <g transform="translate(${cx} ${h * 0.64})">
          <path d="M -42 0 L -26 -240 L 26 -240 L 42 0 Z" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="-34" y="-85" width="68" height="36" fill="${accent2}"/>
          <rect x="-28" y="-175" width="56" height="34" fill="${accent2}"/>
          <rect x="-26" y="-276" width="52" height="38" fill="${accent}" stroke="${ink}" stroke-width="4"/>
          <path d="M 26 -258 L 360 -330 L 360 -190 Z" fill="${accent}" opacity=".22"/>
          <path d="M -26 -258 L -360 -330 L -360 -190 Z" fill="${accent}" opacity=".15"/>
        </g>`;
    case "windmill":
      return `
        <path d="M 0 ${h} L 0 ${h * 0.68} Q ${w * 0.5} ${h * 0.54} ${w} ${h * 0.68} L ${w} ${h} Z" fill="${accent2}" opacity=".6"/>
        <g transform="translate(${cx} ${h * 0.65})">
          <path d="M -52 0 L -30 -180 L 30 -180 L 52 0 Z" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <g transform="translate(0 -150) rotate(25)">
            <rect x="-10" y="-180" width="20" height="360" fill="${accent}" stroke="${ink}" stroke-width="3"/>
            <rect x="-180" y="-10" width="360" height="20" fill="${accent}" stroke="${ink}" stroke-width="3"/>
          </g>
          <circle cx="0" cy="-150" r="16" fill="${ink}"/>
        </g>`;
    case "bamboo":
      return `
        ${[0.14, 0.28, 0.42, 0.6, 0.74, 0.88].map((fx, i) => {
          const x = w * fx;
          return `<rect x="${x - 10}" y="0" width="${i % 2 ? 24 : 18}" height="${h}" fill="${i % 2 ? accent : accent2}" stroke="${ink}" stroke-width="3" opacity=".82"/>
            <line x1="${x - 12}" y1="${h * (0.2 + (i % 3) * 0.14)}" x2="${x + 16}" y2="${h * (0.2 + (i % 3) * 0.14)}" stroke="${ink}" stroke-width="4"/>
            <line x1="${x - 12}" y1="${h * (0.55 + (i % 2) * 0.15)}" x2="${x + 16}" y2="${h * (0.55 + (i % 2) * 0.15)}" stroke="${ink}" stroke-width="4"/>`;
        }).join("")}
        <circle cx="${cx}" cy="${h * 0.35}" r="82" fill="${cream}" opacity=".3"/>`;
    default: // castle
      return `
        <path d="M 0 ${h} L 0 ${h * 0.7} Q ${w * 0.5} ${h * 0.6} ${w} ${h * 0.7} L ${w} ${h} Z" fill="${sky2}" opacity=".75"/>
        <g transform="translate(${cx} ${h * 0.68})">
          <rect x="-160" y="-120" width="320" height="140" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="-185" y="-210" width="70" height="230" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="115" y="-210" width="70" height="230" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <rect x="-46" y="-270" width="92" height="290" fill="${cream}" stroke="${ink}" stroke-width="5"/>
          <path d="M -195 -210 L -150 -270 L -105 -210 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <path d="M 105 -210 L 150 -270 L 195 -210 Z" fill="${accent2}" stroke="${ink}" stroke-width="4"/>
          <path d="M -60 -270 L 0 -345 L 60 -270 Z" fill="${accent}" stroke="${ink}" stroke-width="4"/>
          <rect x="-32" y="-56" width="64" height="76" rx="32" fill="${ink}"/>
        </g>`;
  }
}

function drawCaption(x, y, maxW, speaker, text, pal) {
  const lines = wrap(text, Math.floor(maxW / 16.5));
  const lineH = 32;
  const padY = speaker ? 46 : 22;
  const boxH = padY + lines.length * lineH + 14;
  return `<g>
    <rect x="${x}" y="${y}" width="${maxW}" height="${boxH}" rx="12" fill="${pal.cream}" stroke="${pal.ink}" stroke-width="4"/>
    ${speaker ? `<text x="${x + 22}" y="${y + 30}" fill="${pal.accent2}" font-family="${FONT}" font-size="18" font-weight="800" letter-spacing="1.5">${esc(speaker.toUpperCase())}</text>` : ""}
    ${lines.map((ln, i) => `<text x="${x + 22}" y="${y + (speaker ? 64 : 42) + i * lineH}" fill="${pal.ink}" font-family="${FONT}" font-size="25" font-weight="600">${esc(ln)}</text>`).join("")}
  </g>`;
}

function drawPanel(x, y, pw, ph, spec, pal, seed) {
  const id = `cp2-${seed}`;
  const r = rng(seed);
  const sky = spec.weather === "rain" ? drawRain(r, pw, ph, 34) : spec.weather === "petals" ? drawPetals(r, pw, ph, 16, pal.accent) : drawStars(r, pw, ph, 34, pal.cream);
  const textY = spec.pos === "top" ? 22 : ph - 165;
  return `<g transform="translate(${x} ${y})">
    <defs>
      <clipPath id="${id}"><rect width="${pw}" height="${ph}" rx="6"/></clipPath>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky}"/><stop offset="1" stop-color="${pal.sky2}"/></linearGradient>
    </defs>
    <g clip-path="url(#${id})">
      <rect width="${pw}" height="${ph}" fill="url(#${id}-g)"/>
      ${sky}
      ${drawMotif(spec.motif, pw, ph, pal)}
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
    <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.sky}"/><stop offset="1" stop-color="${pal.sky2}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${drawStars(r, W, H, 62, pal.cream)}
    ${drawMotif(series.motif, W, H, pal)}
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <title>${esc(series.title)} · Ch. ${ch.num} · Page ${pageIdx + 1}</title>
    <rect width="${W}" height="${H}" fill="${pal.cream}"/>
    ${drawPanel(44, 44, 912, split, pair[0], pal, seed * 31 + 1)}
    ${drawPanel(44, 68 + split, 912, 1356 - split, pair[1], pal, seed * 31 + 2)}
    <text x="64" y="1464" fill="${pal.ink}" font-family="${FONT}" font-size="20" font-weight="700" opacity=".6">${esc(series.title)} · Ch. ${ch.num}</text>
    <text x="936" y="1464" text-anchor="end" fill="${pal.ink}" font-family="${FONT}" font-size="22" font-weight="800" opacity=".75">${pageIdx + 1} / 6</text>
  </svg>\n`;
}

const SERIES_DEFS = [
  {
    slug: "abyssal-post-office",
    title: "Abyssal Post Office",
    motif: "submarine",
    pal: { sky: "#0b1f33", sky2: "#16425b", ink: "#0a1420", accent: "#f5cf6b", accent2: "#e06c65", cream: "#f4f7f9" },
    hero: "Nori", weather: "stars",
    chapters: [
      { num: 1, title: "Sunken Mailbag", blurb: "Three hundred meters down, Nori delivers waterproof postcards between coral towns." },
      { num: 2, title: "The Lantern Whale", blurb: "A gentle whale guides the yellow sub through a silent canyon of glass sponges." },
      { num: 3, title: "Brass Stamp #9", blurb: "Every letter stamped at the trench floor arrives precisely one tide early." },
      { num: 4, title: "Kelp Forest Express", blurb: "A detour through drifting fronds turns up a bottle from the 1920s." },
      { num: 5, title: "Surfacing at Dawn", blurb: "The hatch opens to pink clouds and one last dry letter for the harbor master." },
    ],
  },
  {
    slug: "sundown-caravan",
    title: "Sundown Caravan",
    motif: "desert",
    pal: { sky: "#3b1f2b", sky2: "#8f4f3f", ink: "#241219", accent: "#ffd27a", accent2: "#d67a4b", cream: "#fff6ea" },
    hero: "Zara", weather: "stars",
    chapters: [
      { num: 1, title: "Dune Bell", blurb: "At dusk the red dunes ring like bronze when the night caravan passes." },
      { num: 2, title: "Glass Oasis", blurb: "A desert spring mirrors constellations from a hemisphere nobody has sailed to." },
      { num: 3, title: "Spice & Starlight", blurb: "Travelers trade cinnamon, maps, and one forgotten lullaby beside the coals." },
      { num: 4, title: "Mirage Market", blurb: "A stall appears only while the twin moons overlap." },
      { num: 5, title: "First Rain on Sand", blurb: "Ten minutes of cool rain wake every wildflower along the valley floor." },
    ],
  },
  {
    slug: "whisker-and-matcha",
    title: "Whisker & Matcha",
    motif: "catcafe",
    pal: { sky: "#2e3d35", sky2: "#587867", ink: "#1b2620", accent: "#f7d486", accent2: "#d97a66", cream: "#fdf7ef" },
    hero: "Momo", weather: "petals",
    chapters: [
      { num: 1, title: "The Nap Manager", blurb: "A marmalade tabby refuses to open the café until every sunbeam is swept." },
      { num: 2, title: "Foam Art Oracle", blurb: "Every latte swirl quietly predicts which regular needs a warm biscuit." },
      { num: 3, title: "Rainy Window Seat", blurb: "Two stray kittens borrow the bookshelf ladder during a Tuesday downpour." },
      { num: 4, title: "Matcha & Midnight", blurb: "Late-night bakers share secrets with a very attentive calico critic." },
      { num: 5, title: "Spring Menu", blurb: "Cherry-blossom scones bring the whole neighborhood back to the corner table." },
    ],
  },
  {
    slug: "corner-of-pages",
    title: "Corner of Pages",
    motif: "bookshop",
    pal: { sky: "#262335", sky2: "#4f4668", ink: "#181524", accent: "#f5c978", accent2: "#c76868", cream: "#fbf5ec" },
    hero: "Theo", weather: "stars",
    chapters: [
      { num: 1, title: "The Borrowed Margin", blurb: "A second-hand novel arrives filled with quiet jokes written in blue pencil." },
      { num: 2, title: "Dustjacket Detective", blurb: "Theo traces an old library card back to the town's retired lighthouse keeper." },
      { num: 3, title: "Rain on the Awning", blurb: "Customers linger for hours when the shop cat falls asleep on the cash register." },
      { num: 4, title: "Shelf 14B", blurb: "One narrow shelf only carries books you were just thinking about." },
      { num: 5, title: "Closing Bell", blurb: "Before locking up, Theo leaves the window lamp glowing for night walkers." },
    ],
  },
  {
    slug: "white-beam-cove",
    title: "White Beam Cove",
    motif: "lighthouse",
    pal: { sky: "#152538", sky2: "#2d4c6b", ink: "#0f1a26", accent: "#ffe184", accent2: "#d4554a", cream: "#f6f5f0" },
    hero: "Sena", weather: "rain",
    chapters: [
      { num: 1, title: "Ninety-Four Steps", blurb: "Sena climbs the spiral stair every evening to wake the Fresnel lens." },
      { num: 2, title: "Morse in the Fog", blurb: "An old trawler taps a friendly greeting from beyond the outer reef." },
      { num: 3, title: "Salt on the Glass", blurb: "During the equinox gale, two gulls wait out the wind on the balcony." },
      { num: 4, title: "Keeper's Logbook", blurb: "Pages from 1954 describe the very same migrating comet." },
      { num: 5, title: "Calm Harbor", blurb: "At sunrise the sea turns flat as glass, mirroring every painted hull." },
    ],
  },
  {
    slug: "clover-mill-road",
    title: "Clover Mill Road",
    motif: "windmill",
    pal: { sky: "#2a445e", sky2: "#6b93ab", ink: "#1b2b3a", accent: "#ffe08a", accent2: "#c98b5b", cream: "#fffaf0" },
    hero: "Lin", weather: "petals",
    chapters: [
      { num: 1, title: "Breeze Before Dawn", blurb: "The old canvas sails creak awake as the meadow fills with skylarks." },
      { num: 2, title: "Stone-Ground Letters", blurb: "Every sack of flour carries a ribbon painted with the day's weather." },
      { num: 3, title: "Picnic at the Ridge", blurb: "Apprentices trade warm jam tarts for stories of the valley below." },
      { num: 4, title: "The Quiet Gust", blurb: "For one afternoon the wind pauses and the whole hill listens to cicadas." },
      { num: 5, title: "Golden Harvest", blurb: "Lanterns line the gravel road as neighbors gather for fresh flatbread." },
    ],
  },
  {
    slug: "green-stalk-hollow",
    title: "Green Stalk Hollow",
    motif: "bamboo",
    pal: { sky: "#172d23", sky2: "#2f5744", ink: "#101f18", accent: "#9be090", accent2: "#5d9e70", cream: "#f4f8f0" },
    hero: "Kiro", weather: "petals",
    chapters: [
      { num: 1, title: "Flute in the Grove", blurb: "When the wind hits the hollow stalks, the forest plays its own scale." },
      { num: 2, title: "The Moss Bridge", blurb: "A polite badger checks every traveler's boots for clover seeds." },
      { num: 3, title: "Dewdrop Tea", blurb: "Morning mist fills a carved stone basin beneath the oldest shoots." },
      { num: 4, title: "Firefly Detour", blurb: "Hundreds of tiny lights steer Kiro back to the cedar lantern path." },
      { num: 5, title: "Quiet Canopy", blurb: "Looking up through layered green, the sky glows like painted jade." },
    ],
  },
  {
    slug: "skyline-citadel",
    title: "Skyline Citadel",
    motif: "castle",
    pal: { sky: "#1d2240", sky2: "#464d78", ink: "#13162b", accent: "#ffd479", accent2: "#c95b6c", cream: "#faf5ef" },
    hero: "Aria", weather: "stars",
    chapters: [
      { num: 1, title: "The High Courtyard", blurb: "Above the morning clouds, apprentices polish brass astrolabes on the battlements." },
      { num: 2, title: "Banner of Paper", blurb: "Every festival kite carries a hand-lettered wish across the bridge." },
      { num: 3, title: "The Clock Tower Stair", blurb: "Aria discovers a balcony nobody has unlocked in forty winters." },
      { num: 4, title: "Lantern Watch", blurb: "Two rival scouts share hot chestnut soup during the star shower." },
      { num: 5, title: "Dawn Over the Spires", blurb: "Gold sunlight sweeps the stone roofs and wakes the valley below." },
    ],
  },
];

const entries = [];
let idx = 0;
for (const s of SERIES_DEFS) {
  idx++;
  for (const ch of s.chapters) {
    const dirName = `${s.slug}-${ch.num}`;
    const dir = path.join(OUT, dirName);
    mkdirSync(dir, { recursive: true });
    const seedBase = 20000 + idx * 1000 + ch.num * 97;
    writeFileSync(path.join(dir, "000.svg"), renderCover(s, ch, s.pal, seedBase));
    const pairs = [
      [
        { motif: s.motif, weather: s.weather, pos: "bottom", speaker: "", line: `${s.title} — ${ch.title}. ${ch.blurb}` },
        { motif: s.motif, weather: "stars", pos: "top", speaker: s.hero, line: `It's quiet out here… the best time to look closer.` },
      ],
      [
        { motif: s.motif, weather: s.weather, pos: "bottom", speaker: "", line: `A soft light flickered just past the bend as ${s.hero} stepped forward.` },
        { motif: s.motif, weather: "petals", pos: "top", speaker: s.hero, line: `Someone left this behind on purpose. I'm sure of it.` },
      ],
      [
        { motif: s.motif, weather: s.weather, pos: "bottom", speaker: "Keeper", line: `Every chapter of "${ch.title}" finds the right reader sooner or later.` },
        { motif: s.motif, weather: "stars", pos: "top", speaker: s.hero, line: `Then let's see where the path leads tonight.` },
      ],
      [
        { motif: s.motif, weather: "stars", pos: "bottom", speaker: "", line: `Neither of them hurried. The view was worth keeping for a minute longer.` },
        { motif: s.motif, weather: "petals", pos: "top", speaker: s.hero, line: `Wait—listen. Everything sounds different from up here.` },
      ],
      [
        { motif: s.motif, weather: s.weather, pos: "bottom", speaker: "Keeper", line: `Take this lantern for the road back. The next chapter starts at sunrise.` },
        { motif: s.motif, weather: "stars", pos: "top", speaker: s.hero, line: `Thank you. I'll bring it back safe.` },
      ],
      [
        { motif: s.motif, weather: "petals", pos: "bottom", speaker: "", line: `Morning touched the rooftops as ${s.hero} folded the map neatly away.` },
        { motif: s.motif, weather: "stars", pos: "top", speaker: "", line: `End of Ch. ${ch.num}: ${ch.title} · Read more in Kitsune Originals.` },
      ],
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
      blurb: ch.blurb,
      minutes: 4,
    });
  }
}

writeFileSync(path.join(__dirname, "manga-mega2-entries.json"), JSON.stringify(entries, null, 2));
console.log(`Generated ${entries.length} more manga chapters (${entries.length * 7} SVGs) across ${SERIES_DEFS.length} series.`);
