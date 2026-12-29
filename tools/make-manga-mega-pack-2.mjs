// Generates 20 more original manga series × 4 chapters = 80 chapters (480 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-2.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const ORIG_DIR = resolve(ROOT, "public/originals");

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrapLines(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const SERIES_DEFS = [
  { slug: "cedar-alley-books", series: "Cedar Alley Books", sky: "#201a16", ground: "#42342b", accent: "#f2c57c", coat: "#91bfa8", motif: "book", blurb: "An alley shop stacked floor to ceiling with dry paperbacks where every bookmark hides a neighbor's secret.", chapters: ["The Green Ribbon", "Rain on the Awning", "The Missing Volume Two", "Tea After Closing"] },
  { slug: "skybridge-couriers", series: "Skybridge Couriers", sky: "#172b45", ground: "#2d517d", accent: "#8fdcff", coat: "#f2946b", motif: "kite", blurb: "Bicycle messengers race glass skybridges forty stories above the harbor carrying blueprints, lunches, and urgent notes.", chapters: ["Crosswind Run", "Tower Seven Drop", "Yellow Flag Storm", "Sunset Express"] },
  { slug: "silver-compass-club", series: "Silver Compass Club", sky: "#15212b", ground: "#294052", accent: "#a8f0e0", coat: "#e8b474", motif: "compass", blurb: "Three middle-school explorers chart forgotten parks, creek tunnels, and old stone markers across their quiet valley town.", chapters: ["Marker Number Four", "The Cedar Tunnel", "Map of Lost Wells", "Campfire Lanterns"] },
  { slug: "midnight-vinyl-bar", series: "Midnight Vinyl Lounge", sky: "#1d1529", ground: "#3c2b54", accent: "#ff99b8", coat: "#7fd6d6", motif: "star", blurb: "Behind a velvet curtain, two quiet audiophiles spin dusty 45s for insomniacs looking for one calm hour.", chapters: ["Side B Rain", "The Scratched Intro", "Blue Note Request", "Needle Up at Three"] },
  { slug: "coral-station-seven", series: "Coral Station Seven", sky: "#0d2530", ground: "#1a4a5e", accent: "#73f5dc", coat: "#ff9e78", motif: "boat", blurb: "Marine biologists tend living reef nurseries inside a sunlit underwater habitat off the southern islands.", chapters: ["Dawn Dive", "The Shy Octopus", "Warm Current Shift", "Glass Dome Harvest"] },
  { slug: "iron-bell-academy", series: "Iron Bell Academy", sky: "#211b2e", ground: "#42345c", accent: "#ffd478", coat: "#88c2ff", motif: "door", blurb: "At a hilltop boarding school whose tower rings one minute early, students solve tiny folklore puzzles before curfew.", chapters: ["The Thirteenth Step", "Chalk in the Cloister", "Library Lanterns", "Midterm Eclipse"] },
  { slug: "matcha-fog-express", series: "Matcha Fog Express", sky: "#16261d", ground: "#2a4a38", accent: "#a8f2b8", coat: "#f2c17d", motif: "tea", blurb: "A single-car wooden train climbs through emerald tea terraces every morning, carrying baskets and warm gossip.", chapters: ["First Whistle", "Steam Over the Ridge", "The Loose Basket", "Last Stop Tea"] },
  { slug: "paper-moon-circus", series: "Paper Moon Circus", sky: "#1b1426", ground: "#382752", accent: "#ffe084", coat: "#ff8c9e", motif: "lantern", blurb: "A gentle traveling troupe sets up canvas tents only on clear nights, juggling glowing paper stars and shadow puppets.", chapters: ["Tent Stakes at Dusk", "The Tightrope Cat", "Shadow Dragon Act", "Packing the Dawn"] },
  { slug: "harbor-bakery-cats", series: "Harbor Bakery Cats", sky: "#241d1a", ground: "#4a3a33", accent: "#ffd18c", coat: "#9ed6c5", motif: "tea", blurb: "Three plump tabbies supervise the early-morning croissant shift beside the ferry dock and inspect every sunny sill.", chapters: ["Flour Pawprints", "The Warm Crate", "Seagull Negotiations", "Afternoon Nap"] },
  { slug: "clocktower-pigeons", series: "Clocktower Pigeon Post", sky: "#192233", ground: "#334566", accent: "#c7dbff", coat: "#f2a278", motif: "clock", blurb: "Above the town square, trained carrier pigeons ferry tiny rolled poems between rooftop gardens and bakeries.", chapters: ["Morning Coop", "West Wind Detour", "The Tiny Seal", "Golden Hour Return"] },
  { slug: "amber-glass-studio", series: "Amber Glass Studio", sky: "#261a14", ground: "#4f3426", accent: "#ffbe6b", coat: "#7fd6e0", motif: "lantern", blurb: "Two sisters blow stained-glass lamps and tiny fish figurines inside a brick warehouse warmed by a cedar kiln.", chapters: ["Warm Crucible", "The Blue Pane", "Crackle Glaze", "Window Display"] },
  { slug: "winter-creek-fisher", series: "Winter Creek Almanac", sky: "#111f2b", ground: "#223f57", accent: "#b8e6ff", coat: "#e8926b", motif: "boat", blurb: "Follow a quiet river town through four crisp seasons of wooden skiffs, cedar bridges, and smoked trout dinners.", chapters: ["Frost on the Oars", "Thaw Morning", "Dragonfly Bend", "Autumn Lanterns"] },
  { slug: "moss-and-marble", series: "Moss & Marble Guild", sky: "#182420", ground: "#304a41", accent: "#9be8bd", coat: "#e6cf9c", motif: "key", blurb: "Apprentice masons clean centuries-old garden statues and discover tiny carved riddles tucked behind ivy.", chapters: ["The Stone Fox", "Ivy Clippers", "The Sunlit Bench", "Chisel Marks"] },
  { slug: "electric-firefly", series: "Electric Firefly", sky: "#13142e", ground: "#282b5c", accent: "#88ffe0", coat: "#ff9ec4", motif: "star", blurb: "A pair of backyard tinkerers builds solar-powered paper lanterns that blink in rhythm with summer cicadas.", chapters: ["Breadboard Blues", "First Blink", "Porch Canopy", "Block Party Glow"] },
  { slug: "sunflower-tramway", series: "Sunflower Tramway", sky: "#1f2b38", ground: "#3e5670", accent: "#ffe070", coat: "#f08c6b", motif: "compass", blurb: "Every August, an old yellow streetcar rolls past miles of bright gold hills toward a seaside festival.", chapters: ["Polished Brass", "Field of Gold", "Ice Cream Stop", "Ocean Horizon"] },
  { slug: "quiet-archivist", series: "The Quiet Archivist", sky: "#1c1816", ground: "#3a312c", accent: "#f0cfa0", coat: "#82b5b8", motif: "book", blurb: "Down in a cool stone basement, curator Jun catalogs postcards, theater stubs, and forgotten town maps.", chapters: ["Box Forty-Two", "The Faded Postmark", "Pressed Maple Leaf", "Fresh Folder"] },
  { slug: "tidepool-cartographers", series: "Tidepool Cartographers", sky: "#0f242c", ground: "#1f4959", accent: "#7de8f2", coat: "#ffd07a", motif: "boat", blurb: "Equipped with sketchpads and rubber boots, coastal students draw every miniature kingdom left behind at low tide.", chapters: ["Minus Tide", "Anemone Map", "The Glass Marble", "Incoming Foam"] },
  { slug: "cinnamon-book-club", series: "Cinnamon Book Club", sky: "#261a18", ground: "#4f3632", accent: "#ffbe8c", coat: "#a8e6c2", motif: "book", blurb: "Every Thursday at six, four neighbors trade dog-eared mysteries over spiced cider and warm apple cake.", chapters: ["Chapter One", "The Margin Note", "Borrowed Jacket", "Next Month's Pick"] },
  { slug: "ridge-runner-radio", series: "Ridge Runner Radio", sky: "#141c2e", ground: "#28385c", accent: "#a8d4ff", coat: "#f5b06b", motif: "lantern", blurb: "From a timber fire lookout high in the pines, operator Sam reads weather forecasts and bedtime poems to the valley.", chapters: ["Static at Seven", "Fog Over Creek", "Meteor Bulletin", "Clear Sky Sign-Off"] },
  { slug: "origami-messenger", series: "Origami Messenger", sky: "#1f1829", ground: "#3f3052", accent: "#ffd980", coat: "#8ce0d0", motif: "kite", blurb: "Each morning, paper cranes fold themselves out of yesterday's notebook scraps and deliver tiny reminders across town.", chapters: ["First Crease", "Window Sill Landing", "The Blue Square", "Rainproof Wings"] },
];

function drawScene(w, h, s, seed) {
  const ink = "#171929";
  const cream = "#fff8eb";
  const a = s.accent;
  const g = s.ground;
  const c = s.coat;
  const motifs = {
    book: `<rect x="${w * 0.25}" y="${h * 0.2}" width="${w * 0.5}" height="${h * 0.5}" rx="12" fill="${cream}" stroke="${ink}" stroke-width="8"/><line x1="${w * 0.5}" y1="${h * 0.2}" x2="${w * 0.5}" y2="${h * 0.7}" stroke="${ink}" stroke-width="6"/><line x1="${w * 0.3}" y1="${h * 0.32}" x2="${w * 0.45}" y2="${h * 0.32}" stroke="${g}" stroke-width="6"/><line x1="${w * 0.3}" y1="${h * 0.44}" x2="${w * 0.45}" y2="${h * 0.44}" stroke="${g}" stroke-width="6"/><line x1="${w * 0.55}" y1="${h * 0.32}" x2="${w * 0.7}" y2="${h * 0.32}" stroke="${c}" stroke-width="6"/><line x1="${w * 0.55}" y1="${h * 0.44}" x2="${w * 0.7}" y2="${h * 0.44}" stroke="${c}" stroke-width="6"/>`,
    boat: `<rect x="0" y="${h * 0.58}" width="${w}" height="${h * 0.42}" fill="${g}"/><path d="M${w * 0.2} ${h * 0.56} L${w * 0.8} ${h * 0.56} L${w * 0.7} ${h * 0.72} L${w * 0.3} ${h * 0.72} Z" fill="${c}" stroke="${ink}" stroke-width="6"/><polygon points="${w * 0.5},${h * 0.16} ${w * 0.72},${h * 0.54} ${w * 0.5},${h * 0.54}" fill="${cream}" stroke="${ink}" stroke-width="6"/><path d="M${w * 0.15} ${h * 0.78} Q${w * 0.5} ${h * 0.72} ${w * 0.85} ${h * 0.78}" fill="none" stroke="${a}" stroke-width="5" opacity="0.65"/>`,
    lantern: `<circle cx="${w * 0.5}" cy="${h * 0.42}" r="130" fill="${a}" opacity="0.18"/><line x1="${w * 0.5}" y1="0" x2="${w * 0.5}" y2="${h * 0.22}" stroke="${ink}" stroke-width="7"/><rect x="${w * 0.4}" y="${h * 0.22}" width="${w * 0.2}" height="${h * 0.38}" rx="48" fill="${a}" stroke="${ink}" stroke-width="7"/><line x1="${w * 0.4}" y1="${h * 0.35}" x2="${w * 0.6}" y2="${h * 0.35}" stroke="${ink}" stroke-width="4" opacity="0.4"/><line x1="${w * 0.4}" y1="${h * 0.48}" x2="${w * 0.6}" y2="${h * 0.48}" stroke="${ink}" stroke-width="4" opacity="0.4"/>`,
    star: `<circle cx="${w * 0.5}" cy="${h * 0.38}" r="145" fill="${a}" opacity="0.16"/><polygon points="${w * 0.5},${h * 0.14} ${w * 0.55},${h * 0.32} ${w * 0.7},${h * 0.36} ${w * 0.57},${h * 0.46} ${w * 0.61},${h * 0.64} ${w * 0.5},${h * 0.52} ${w * 0.39},${h * 0.64} ${w * 0.43},${h * 0.46} ${w * 0.3},${h * 0.36} ${w * 0.45},${h * 0.32}" fill="${a}" stroke="${ink}" stroke-width="6"/>`,
    key: `<circle cx="${w * 0.36}" cy="${h * 0.4}" r="68" fill="none" stroke="${a}" stroke-width="20"/><circle cx="${w * 0.36}" cy="${h * 0.4}" r="68" fill="none" stroke="${ink}" stroke-width="6"/><rect x="${w * 0.44}" y="${h * 0.36}" width="${w * 0.32}" height="32" rx="8" fill="${a}" stroke="${ink}" stroke-width="6"/><rect x="${w * 0.6}" y="${h * 0.42}" width="26" height="58" rx="4" fill="${c}" stroke="${ink}" stroke-width="5"/>`,
    door: `<rect x="${w * 0.34}" y="${h * 0.16}" width="${w * 0.32}" height="${h * 0.62}" rx="120" fill="${g}" stroke="${ink}" stroke-width="7"/><rect x="${w * 0.38}" y="${h * 0.22}" width="${w * 0.24}" height="${h * 0.5}" rx="90" fill="${s.sky}" stroke="${a}" stroke-width="5"/><circle cx="${w * 0.56}" cy="${h * 0.48}" r="14" fill="${a}"/>`,
    compass: `<circle cx="${w * 0.5}" cy="${h * 0.42}" r="150" fill="${cream}" stroke="${ink}" stroke-width="8"/><circle cx="${w * 0.5}" cy="${h * 0.42}" r="126" fill="none" stroke="${g}" stroke-width="4" stroke-dasharray="8 14"/><polygon points="${w * 0.5},${h * 0.2} ${w * 0.54},${h * 0.42} ${w * 0.5},${h * 0.64} ${w * 0.46},${h * 0.42}" fill="${c}" stroke="${ink}" stroke-width="5"/>`,
    clock: `<circle cx="${w * 0.5}" cy="${h * 0.42}" r="145" fill="${cream}" stroke="${ink}" stroke-width="8"/><line x1="${w * 0.5}" y1="${h * 0.42}" x2="${w * 0.5}" y2="${h * 0.22}" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><line x1="${w * 0.5}" y1="${h * 0.42}" x2="${w * 0.61}" y2="${h * 0.47}" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cx="${w * 0.5}" cy="${h * 0.42}" r="12" fill="${a}"/>`,
    tea: `<path d="M${w * 0.34} ${h * 0.44} L${w * 0.66} ${h * 0.44} Q${w * 0.64} ${h * 0.72} ${w * 0.5} ${h * 0.72} Q${w * 0.36} ${h * 0.72} ${w * 0.34} ${h * 0.44} Z" fill="${cream}" stroke="${ink}" stroke-width="7"/><path d="M${w * 0.44} ${h * 0.34} Q${w * 0.48} ${h * 0.22} ${w * 0.44} ${h * 0.14}" fill="none" stroke="${a}" stroke-width="7"/><path d="M${w * 0.54} ${h * 0.36} Q${w * 0.58} ${h * 0.24} ${w * 0.54} ${h * 0.16}" fill="none" stroke="${a}" stroke-width="7"/>`,
    kite: `<polygon points="${w * 0.5},${h * 0.12} ${w * 0.69},${h * 0.38} ${w * 0.5},${h * 0.64} ${w * 0.31},${h * 0.38}" fill="${c}" stroke="${ink}" stroke-width="7"/><line x1="${w * 0.5}" y1="${h * 0.12}" x2="${w * 0.5}" y2="${h * 0.64}" stroke="${ink}" stroke-width="4"/><line x1="${w * 0.31}" y1="${h * 0.38}" x2="${w * 0.69}" y2="${h * 0.38}" stroke="${ink}" stroke-width="4"/><path d="M${w * 0.5} ${h * 0.64} Q${w * 0.42} ${h * 0.74} ${w * 0.55} ${h * 0.84}" fill="none" stroke="${a}" stroke-width="7"/>`,
  };
  const stars = Array.from({ length: 16 }, (_, i) => {
    const x = ((i * 199 + seed * 47) % (w - 40)) + 20;
    const y = ((i * 89 + seed * 37) % Math.floor(h * 0.48)) + 16;
    return `<circle cx="${x}" cy="${y}" r="${(i % 3) + 1.4}" fill="#fff" opacity="${(0.3 + (i % 4) * 0.16).toFixed(2)}"/>`;
  }).join("");
  return `<rect width="${w}" height="${h}" fill="${s.sky}"/>${stars}${motifs[s.motif] || motifs.star}`;
}

function drawPanel(s, line1, line2, y, h, seed) {
  const ink = "#171929";
  const cream = "#fff8eb";
  const l1 = wrapLines(line1, 46)[0] || line1;
  const l2 = wrapLines(line2, 48)[0] || line2;
  return `<svg x="40" y="${y}" width="920" height="${h}" viewBox="0 0 920 ${h}">
    ${drawScene(920, h, s, seed)}
    <rect x="24" y="${h - 116}" width="810" height="92" rx="10" fill="${cream}" stroke="${ink}" stroke-width="4.5"/>
    <text x="46" y="${h - 75}" fill="${ink}" font-size="27" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${esc(l1)}</text>
    <text x="46" y="${h - 40}" fill="${ink}" font-size="25" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="600" opacity="0.9">${esc(l2)}</text>
    <rect x="3" y="3" width="914" height="${h - 6}" fill="none" stroke="${ink}" stroke-width="7"/>
  </svg>`;
}

const entries = [];
let totalPages = 0;

for (const s of SERIES_DEFS) {
  s.chapters.forEach((chTitle, idx) => {
    const vol = idx + 1;
    const chSlug = `${s.slug}-${vol}`;
    const dir = resolve(ORIG_DIR, chSlug);
    mkdirSync(dir, { recursive: true });
    const ink = "#171929";
    const cream = "#fff8eb";

    const titleLines = wrapLines(s.series, 18).slice(0, 2);
    const titleSvg = titleLines
      .map((l, i) => `<tspan x="88" dy="${i === 0 ? 0 : 72}">${esc(l)}</tspan>`)
      .join("");
    const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
      <title>${esc(s.series)} · Ch. ${vol}: ${esc(chTitle)}</title>
      <rect width="1000" height="1500" fill="${cream}"/>
      ${drawScene(1000, 1500, s, vol * 19)}
      <rect x="52" y="56" width="896" height="${titleLines.length > 1 ? 330 : 265}" rx="12" fill="${ink}" opacity="0.94" stroke="${s.accent}" stroke-width="4"/>
      <text x="88" y="118" fill="${s.accent}" font-size="26" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · MANGA</text>
      <text x="88" y="206" fill="${cream}" font-size="62" font-family="Georgia, serif" font-weight="700">${titleSvg}</text>
      <text x="88" y="${titleLines.length > 1 ? 344 : 280}" fill="${s.accent}" font-size="31" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">Ch. ${vol}: ${esc(chTitle)}</text>
    </svg>\n`;
    writeFileSync(resolve(dir, "000.svg"), cover, "utf8");
    totalPages++;

    const pageBeats = [
      [`${s.series} opens Chapter ${vol}.`, chTitle],
      ["The evening settles warmly over the street.", "Every small detail waits to be noticed."],
      ["A quiet promise guides the next turn.", s.blurb.slice(0, 46)],
      ["Friends pause beneath the glowing lamp.", "Stories travel best when shared slowly."],
      [`End of Chapter ${vol}: ${chTitle}`, `Next chapter in ${s.series}.`],
    ];
    pageBeats.forEach(([l1, l2], pIdx) => {
      const split = pIdx % 2 ? 620 : 750;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
        <title>${esc(s.series)} · Ch. ${vol} · Page ${pIdx + 1}</title>
        <rect width="1000" height="1500" fill="${cream}"/>
        ${drawPanel(s, l1, l2, 36, split, vol * 17 + pIdx * 3)}
        ${drawPanel(s, l2, l1, 56 + split, 1372 - split, vol * 23 + pIdx * 5)}
        <text x="500" y="1474" text-anchor="middle" fill="${ink}" font-size="24" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${pIdx + 1}</text>
      </svg>\n`;
      writeFileSync(resolve(dir, `${String(pIdx + 1).padStart(3, "0")}.svg`), svg, "utf8");
      totalPages++;
    });

    entries.push(`  { id: "orig-${chSlug}", type: "manga", title: ${JSON.stringify(`${s.series} · Ch. ${vol}: ${chTitle}`)}, series: ${JSON.stringify(s.series)}, volume: ${vol}, pages: 6,
    cover: "/originals/${chSlug}/000.svg", blurb: ${JSON.stringify(s.blurb)},
    urls: Array.from({ length: 6 }, (_, i) => \`/originals/${chSlug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 4 },`);
  });
}

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-2.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
