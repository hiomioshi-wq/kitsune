// Generates 25 more original manga series × 4 chapters = 100 chapters (600 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-3.mjs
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
  { slug: "lantern-alley-tea", series: "Lantern Alley Tea House", sky: "#21161e", ground: "#422c3c", accent: "#ffb88c", coat: "#88d4b8", motif: "tea", blurb: "Hidden behind bamboo blinds, a quiet tea master brews seasonal leaves for tired commuters and late-night readers.", chapters: ["First Steep", "Rain on the Blind", "Roasted Barley", "Last Cup"] },
  { slug: "cobalt-kite-club", series: "Cobalt Kite Club", sky: "#12243b", ground: "#254975", accent: "#80d8ff", coat: "#ffd270", motif: "kite", blurb: "On windy hilltops above the bay, four friends build cedar kites painted with constellations.", chapters: ["Tail Knots", "Harbor Gust", "Blue Diamond", "High Tide Flight"] },
  { slug: "midnight-tram-crew", series: "Midnight Tram Crew", sky: "#151a2b", ground: "#2b3657", accent: "#ffe080", coat: "#f28c78", motif: "clock", blurb: "The overnight crew keeps the city's oldest wooden streetcars gleaming, oiled, and ready for dawn.", chapters: ["Car Twelve", "Brass Bell", "Depot Coffee", "First Run"] },
  { slug: "pine-ridge-rangers", series: "Pine Ridge Post", sky: "#13261d", ground: "#264d3a", accent: "#a8f2b8", coat: "#e8a87c", motif: "compass", blurb: "Trail stewards maintain stone bridges, cedar signposts, and cozy cabin libraries along the northern ridge.", chapters: ["Mile Eight", "Mossy Bridge", "Cabin Shelf", "Pine Fog"] },
  { slug: "salt-harbor-jazz", series: "Salt Harbor Jazz", sky: "#1c1729", ground: "#382e52", accent: "#ff99b8", coat: "#7fd6f2", motif: "star", blurb: "Above an old fish market, a quartet rehearses mellow late-night standards to the rhythm of harbor buoys.", chapters: ["Warm Brass", "Pier Mist", "Vinyl Encore", "Quiet Coda"] },
  { slug: "brass-owl-watch", series: "The Brass Owl Watchshop", sky: "#211b14", ground: "#423628", accent: "#f2c878", coat: "#88c2c8", motif: "clock", blurb: "A sleepy owl-clock watchmaker tunes pocket watches that chime whenever someone remembers a kindness.", chapters: ["Tiny Gear", "Silver Spring", "Evening Chime", "Wound True"] },
  { slug: "cloudberry-inn", series: "Cloudberry Inn", sky: "#241926", ground: "#4a334d", accent: "#ffd099", coat: "#9be8c2", motif: "door", blurb: "At the edge of a quiet pine forest, travelers trade one small story for a warm room and berry jam toast.", chapters: ["Welcome Mat", "Cedar Key", "Berry Jar", "Morning Mist"] },
  { slug: "vermilion-bridge", series: "Vermilion Bridge", sky: "#261616", ground: "#4d2c2c", accent: "#ff9e7d", coat: "#ffd98c", motif: "boat", blurb: "Merchants, artists, and schoolkids cross the red arch bridge every day as river seasons slowly turn.", chapters: ["Early Ferry", "Market Stall", "Lantern Night", "Snow Thaw"] },
  { slug: "paper-crane-clinic", series: "Paper Crane Clinic", sky: "#152129", ground: "#2b4252", accent: "#9be8f2", coat: "#f2b8a0", motif: "kite", blurb: "A gentle neighborhood clinic where origami cranes sit in every window and ginger tea accompanies every checkup.", chapters: ["Sunny Sill", "Blue Crane", "Warm Scarf", "Good News"] },
  { slug: "copper-kettle-caf", series: "Copper Kettle Café", sky: "#241a15", ground: "#4a352b", accent: "#ffd480", coat: "#88bfa8", motif: "tea", blurb: "Between two bookstores sits a narrow café serving pour-over coffee, cinnamon rolls, and peaceful silence.", chapters: ["Grind & Bloom", "Window Seat", "Paperback Trade", "Closing Sweep"] },
  { slug: "starlight-observatory", series: "Starlight Observatory", sky: "#0d1226", ground: "#1c264f", accent: "#a8c8ff", coat: "#ffd480", motif: "star", blurb: "Two young archivists polish glass lenses and log comets above the quiet mountain clouds.", chapters: ["Dome Open", "First Sketch", "Amber Comet", "Dawn Shutter"] },
  { slug: "velvet-bookmobile", series: "Velvet Bookmobile", sky: "#1f1526", ground: "#3f2b4d", accent: "#ffc288", coat: "#80e0d0", motif: "book", blurb: "A cheerful converted van brings fresh paperbacks, audiobooks, and raincoats to sleepy coastal towns.", chapters: ["Route Four", "Harbor Stop", "Returned Note", "Full Shelf"] },
  { slug: "amber-ferry-dock", series: "Amber Ferry Dock", sky: "#182633", ground: "#304c66", accent: "#ffe084", coat: "#e8886b", motif: "boat", blurb: "Ticket clerks, deckhands, and stray cats share quiet mornings watching the sunrise ferry glide in.", chapters: ["First Horn", "Warm Rope", "Salt Window", "Evening Light"] },
  { slug: "fern-and-brick", series: "Fern & Brick Alley", sky: "#15241e", ground: "#2b4a3d", accent: "#a8f0b8", coat: "#f2c88c", motif: "door", blurb: "Neighbors tend climbing ivy, window herb boxes, and painted mailboxes down a tiny cobbled lane.", chapters: ["Green Gate", "Mint Sprig", "Chalk Arrow", "Potluck Dusk"] },
  { slug: "moonbeam-printshop", series: "Moonbeam Printshop", sky: "#18182e", ground: "#31315c", accent: "#99e6ff", coat: "#ff9ec4", motif: "book", blurb: "Late at night, a risograph press hums softly turning neighborhood zines into crisp blue and gold pages.", chapters: ["Ink Test", "Paper Stack", "Fold & Staple", "Zine Table"] },
  { slug: "cedar-sound-beacon", series: "Cedar Sound Beacon", sky: "#121f2e", ground: "#243e5c", accent: "#ffd980", coat: "#88d4e8", motif: "lantern", blurb: "Along a foggy inlet, a timber beacon tower keeps track of fishing boats, seals, and wandering kayaks.", chapters: ["Low Fog", "Steady Pulse", "Radio Check", "Clear Bay"] },
  { slug: "maple-leaf-bakery", series: "Maple Leaf Bakery", sky: "#261a14", ground: "#4f3428", accent: "#ffb86b", coat: "#9be0c2", motif: "tea", blurb: "Warm cardamom buns, rye loaves, and handwritten recipe cards brighten a quiet corner street.", chapters: ["Sweet Dough", "Flour Dust", "Oven Bell", "Shared Basket"] },
  { slug: "indigo-dye-house", series: "Indigo Dye House", sky: "#111b2e", ground: "#22365c", accent: "#88c2ff", coat: "#f2d088", motif: "door", blurb: "Deep vats of natural indigo turn plain cotton scarves into rippling skies and coastal waves.", chapters: ["First Dip", "Sun Line", "Wave Pattern", "Dry Breeze"] },
  { slug: "silver-rail-post", series: "Silver Rail Post", sky: "#191f2e", ground: "#333f5c", accent: "#c7e0ff", coat: "#f29478", motif: "compass", blurb: "A mail clerk sorts postcards inside a rattling night train winding through snowy mountain valleys.", chapters: ["Sorting Car", "Tunnel Echo", "Stamp Pad", "Station Dawn"] },
  { slug: "pebble-beach-club", series: "Pebble Beach Club", sky: "#142630", ground: "#284d61", accent: "#80f0e6", coat: "#ffd07a", motif: "boat", blurb: "After school, friends collect sea glass, skip flat stones, and draw maps in damp gray sand.", chapters: ["Sea Glass", "Skip Three", "Driftwood Hut", "Orange Sky"] },
  { slug: "quiet-violin-maker", series: "The Quiet Violin Maker", sky: "#241914", ground: "#4a3328", accent: "#f2c57c", coat: "#88c8c0", motif: "key", blurb: "In a sunlit attic scented with spruce shavings, a luthier shapes instruments meant to last a century.", chapters: ["Spruce Board", "Varnish Glow", "First Bow", "Open Case"] },
  { slug: "night-market-lantern", series: "Night Market Lantern", sky: "#211426", ground: "#42284d", accent: "#ffd078", coat: "#ff88a8", motif: "lantern", blurb: "Once a month, paper stalls bloom along the riverwalk selling dumplings, painted masks, and used books.", chapters: ["String Lights", "Steam Tray", "Mask Stall", "River Walk"] },
  { slug: "winter-window-notes", series: "Winter Window Notes", sky: "#121a2e", ground: "#24345c", accent: "#b8dcff", coat: "#f2b888", motif: "book", blurb: "Two pen pals living on opposite sides of a snowy park trade tiny illustrated notes taped to bus stops.", chapters: ["Frost Pane", "Blue Envelope", "Park Bench", "Spring Card"] },
  { slug: "amber-clock-garden", series: "Amber Clock Garden", sky: "#1c2419", ground: "#384a33", accent: "#ffd980", coat: "#a8e0c8", motif: "clock", blurb: "A botanical courtyard filled with mossy sundials teaches hurried visitors how to tell time by shadows.", chapters: ["Morning Shade", "Stone Dial", "Afternoon Tea", "Gold Dusk"] },
  { slug: "harbor-star-gazers", series: "Harbor Star Gazers", sky: "#0e1629", ground: "#1c2d52", accent: "#99c8ff", coat: "#ffd478", motif: "star", blurb: "From the quiet concrete breakwater, neighbors point out planets reflected cleanly in calm bay water.", chapters: ["Clear Pier", "Twin Stars", "Tide Mirror", "Walk Home"] },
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
    const x = ((i * 197 + seed * 53) % (w - 40)) + 20;
    const y = ((i * 83 + seed * 41) % Math.floor(h * 0.48)) + 16;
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-3.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
