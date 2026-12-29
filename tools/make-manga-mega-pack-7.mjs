// Generates 40 more original manga series × 4 chapters = 160 chapters (960 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-7.mjs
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
  { slug: "almond-blossom-inn", series: "Almond Blossom Inn", sky: "#211622", ground: "#422c44", accent: "#ffc2d1", coat: "#88d4c8", motif: "door", blurb: "Pale spring petals settle over a stone patio where travelers share warm buns and soft stories.", chapters: ["Pink Breeze", "Stone Path", "Warm Tea", "Evening Gate"] },
  { slug: "beacon-point-post", series: "Beacon Point Post", sky: "#122133", ground: "#244266", accent: "#88d8ff", coat: "#ffd478", motif: "kite", blurb: "Steep wooden stairs climb the cliffside to a bright blue mailbox overlooking passing gulls.", chapters: ["Cliff Step", "Blue Box", "Salt Stamp", "Clear Sky"] },
  { slug: "cinnamon-rail-cafe", series: "Cinnamon Rail Café", sky: "#241914", ground: "#4a3328", accent: "#ffbe78", coat: "#91bfa8", motif: "tea", blurb: "Inside a retired caboose beside the depot, warm spice buns greet early morning commuters.", chapters: ["Brass Bell", "Warm Bun", "Window Seat", "Steam Call"] },
  { slug: "drift-wood-observatory", series: "Driftwood Observatory", sky: "#11182b", ground: "#223057", accent: "#a8ccff", coat: "#ff9e88", motif: "star", blurb: "A low timber dome built behind the dunes watches constellations mirror cleanly in tidepools.", chapters: ["Sand Path", "Low Dome", "Star Pool", "Dawn Mist"] },
  { slug: "elderberry-press", series: "Elderberry Print Press", sky: "#1d1529", ground: "#3a2a52", accent: "#c7a8ff", coat: "#88e6b8", motif: "book", blurb: "Hand-set metal type clicks steadily late at night turning poems into pocket-sized booklets.", chapters: ["Brass Stick", "Purple Ink", "Clean Sheet", "Warm Stack"] },
  { slug: "fern-creek-ferry", series: "Fern Creek Ferry", sky: "#13241d", ground: "#26483a", accent: "#9be8c2", coat: "#f2c57c", motif: "boat", blurb: "Green ferns brush the railing as a quiet cable barge glides slowly across glassy river bends.", chapters: ["Cable Hum", "Green Bank", "Smooth Deck", "Dusk Rope"] },
  { slug: "golden-hour-bakery", series: "Golden Hour Bakery", sky: "#261d14", ground: "#4f3b28", accent: "#ffe070", coat: "#f29478", motif: "lantern", blurb: "Late afternoon sunlight warms golden brioche trays lined cleanly behind frosted glass panes.", chapters: ["Warm Tray", "Gold Crust", "Paper Bag", "Soft Glow"] },
  { slug: "harbor-bell-clock", series: "Harbor Bell Clock", sky: "#141e2e", ground: "#283d5c", accent: "#ffd980", coat: "#80d4f2", motif: "clock", blurb: "Twin bronze chimes mark calm tides and safe dockings above a sleepy brick fish market.", chapters: ["High Tide", "Bronze Swing", "Clear Chime", "Night Dock"] },
  { slug: "indigo-bay-library", series: "Indigo Bay Library", sky: "#101b30", ground: "#203661", accent: "#88c2ff", coat: "#ffd478", motif: "book", blurb: "Blue-painted shelves hold maritime journals, island folklore, and rain-spotted coastal maps.", chapters: ["Blue Shelf", "Map Tube", "Salt Page", "Quiet Read"] },
  { slug: "juniper-bridge-club", series: "Juniper Bridge Club", sky: "#15241f", ground: "#2a483e", accent: "#88f2d0", coat: "#e8a87c", motif: "compass", blurb: "Friends gather every Saturday beneath a mossy stone span to sketch birds and share thermos soup.", chapters: ["Moss Arch", "Sketch Pad", "Warm Cup", "Afternoon"] },
  { slug: "kestrel-tea-house", series: "Kestrel Tea House", sky: "#1e1622", ground: "#3d2c44", accent: "#ffd099", coat: "#99e0d8", motif: "tea", blurb: "Perched on a breezy bluff, a tiny cedar room serves roasted oolong to hikers watching hawks.", chapters: ["Windy Step", "Clay Pot", "Warm Steam", "Calm Bluff"] },
  { slug: "lantern-cove-boats", series: "Lantern Cove Boats", sky: "#12212e", ground: "#24425c", accent: "#ffe084", coat: "#ff947a", motif: "boat", blurb: "Stringed glass globes bob gently above wooden skiffs returning home through silver evening fog.", chapters: ["Glass Orb", "Quiet Oar", "Mist Pier", "Safe Tie"] },
  { slug: "marigold-post-office", series: "Marigold Post Office", sky: "#261c14", ground: "#4f3928", accent: "#ffc86b", coat: "#88d4c8", motif: "door", blurb: "Cheerful orange flowers border a brass letter slot where neighbors send tiny pressed-leaf cards.", chapters: ["Brass Slot", "Stamp Ink", "Blue Sack", "Morning Walk"] },
  { slug: "nightjar-radio", series: "Nightjar Radio Hour", sky: "#141529", ground: "#282a52", accent: "#a8c8ff", coat: "#ff9ec4", motif: "star", blurb: "A calm midnight DJ spins soft guitar records and reads short cozy fables to sleepy valleys.", chapters: ["Warm Dial", "Soft Chord", "Short Tale", "Goodnight"] },
  { slug: "olive-hill-mill", series: "Olive Hill Mill", sky: "#1c2419", ground: "#384a32", accent: "#ffe088", coat: "#9be0c8", motif: "key", blurb: "Heavy stone wheels press fresh golden oil inside a sunny whitewashed barn above coastal groves.", chapters: ["Green Hill", "Stone Turn", "Gold Pour", "Porch Bread"] },
  { slug: "plum-alley-books", series: "Plum Alley Books", sky: "#211524", ground: "#422a47", accent: "#ffb8d4", coat: "#88d4f2", motif: "book", blurb: "Narrow wooden aisles wind neatly past rare essays, poetry chapbooks, and worn detective paperbacks.", chapters: ["Tight Aisle", "Poem Spine", "Warm Lamp", "Folded Note"] },
  { slug: "quartz-bay-beacon", series: "Quartz Bay Beacon", sky: "#101f2e", ground: "#203e5c", accent: "#99e6ff", coat: "#ffd478", motif: "lantern", blurb: "Sparkling white pebbles line the narrow jetty leading out to a bright copper-roofed light tower.", chapters: ["White Shore", "Copper Cap", "Bright Beam", "Clear Tide"] },
  { slug: "raindrop-tramway", series: "Raindrop Tramway", sky: "#14212b", ground: "#284257", accent: "#88e0ff", coat: "#ffaa88", motif: "clock", blurb: "Warm yellow seats glide steadily beneath misty street awnings as wipers sweep a gentle rhythm.", chapters: ["Wet Rail", "Warm Bench", "Fog Window", "Last Stop"] },
  { slug: "silver-moth-bindery", series: "Silver Moth Bindery", sky: "#191829", ground: "#333052", accent: "#c7d4ff", coat: "#88f2d6", motif: "book", blurb: "Linen thread and smooth bone folders mend beloved battered volumes beneath a quiet skylight.", chapters: ["Bone Folder", "Indigo Thread", "Flat Press", "Clean Hinge"] },
  { slug: "thistle-bay-ferry", series: "Thistle Bay Ferry", sky: "#12222c", ground: "#244459", accent: "#80f0e0", coat: "#f2a888", motif: "boat", blurb: "Warm diesel hums softly as the afternoon launch weaves smoothly between pine-covered islands.", chapters: ["Pine Cove", "Deck Bench", "Salt Air", "Harbor Bell"] },
  { slug: "umber-lantern-cafe", series: "Umber Lantern Café", sky: "#241914", ground: "#4a3328", accent: "#ffd080", coat: "#88c8c8", motif: "tea", blurb: "Dark timber booths glow warmly against November drizzle while cinnamon steam curls upward.", chapters: ["Rain Glass", "Dark Booth", "Sweet Cup", "Calm Evening"] },
  { slug: "velvet-star-loft", series: "Velvet Star Loft", sky: "#181329", ground: "#302652", accent: "#ffd980", coat: "#c7a8ff", motif: "star", blurb: "Tall attic skylights frame winter skies for a quiet trio of map sketchers and dreamers.", chapters: ["Attic Rug", "Brass Scope", "Gold Line", "Dawn Light"] },
  { slug: "white-pine-inn", series: "White Pine Inn", sky: "#14241e", ground: "#28483c", accent: "#a8f2c8", coat: "#f2c57c", motif: "door", blurb: "Snow settles softly on wide timber eaves while hearth soup simmers gently for tired hikers.", chapters: ["Snow Step", "Warm Latch", "Soup Bowl", "Quiet Loft"] },
  { slug: "yellow-kite-club", series: "Yellow Kite Club", sky: "#182940", ground: "#305280", accent: "#ffe670", coat: "#ff947a", motif: "kite", blurb: "Bright gold diamonds dance above grassy seawalls every breezy Sunday after lunch.", chapters: ["Spool Ready", "Updraft", "Gold Tail", "Sunset Pull"] },
  { slug: "zinnia-post-loft", series: "Zinnia Post Loft", sky: "#211926", ground: "#42324d", accent: "#ffb8a8", coat: "#88e6c8", motif: "kite", blurb: "Airy wooden racks hold neat bundles of postcards stamped with cheerful flower motifs.", chapters: ["Morning Sort", "Flower Ink", "Twine Tie", "Sunny Route"] },
  { slug: "amber-sound-radio", series: "Amber Sound Radio", sky: "#1d1624", ground: "#3a2c47", accent: "#ffd480", coat: "#88d4f2", motif: "lantern", blurb: "Soft chimes mark the top of every hour on a tiny volunteer station broadcasting across the bay.", chapters: ["Red Light", "Calm Voice", "Vinyl Spin", "Clear Night"] },
  { slug: "blue-willow-tea", series: "Blue Willow Tea", sky: "#13202e", ground: "#26405c", accent: "#99d4ff", coat: "#ffd98c", motif: "tea", blurb: "Painted blue porcelain teapots keep afternoon conversations warm beside a quiet garden pond.", chapters: ["Blue Spout", "Warm Cup", "Pond Ripple", "Quiet Smile"] },
  { slug: "clover-hill-bakery", series: "Clover Hill Bakery", sky: "#261c14", ground: "#4f3828", accent: "#ffd078", coat: "#9be0b8", motif: "door", blurb: "Sunny slopes lead up to a Dutch door serving crusty country loaves and sweet pear butter.", chapters: ["Dutch Door", "Warm Crust", "Pear Jar", "Morning Line"] },
  { slug: "dusk-harbor-beacon", series: "Dusk Harbor Beacon", sky: "#111c2e", ground: "#22385c", accent: "#ffe084", coat: "#ff9e88", motif: "lantern", blurb: "Twilight paints the granite jetty violet as the rotating brass lens wakes up cleanly.", chapters: ["Violet Sky", "Lens Start", "Steady Beam", "Calm Bay"] },
  { slug: "emerald-rail-post", series: "Emerald Rail Post", sky: "#12241f", ground: "#24483e", accent: "#80f2c8", coat: "#f2c57c", motif: "clock", blurb: "Painted green mail cars carry neatly tied parcels through lush misty river valleys.", chapters: ["Green Car", "Stamp Thump", "River Bend", "Station Bell"] },
  { slug: "frost-pine-books", series: "Frost Pine Books", sky: "#121f29", ground: "#243e52", accent: "#b8e6ff", coat: "#f2a47c", motif: "book", blurb: "Wool mittens rest beside steaming cocoa mugs inside a bright snow-rimmed village library.", chapters: ["Snow Boot", "Thick Novel", "Warm Cocoa", "Clear Pane"] },
  { slug: "gull-wing-ferry", series: "Gull Wing Ferry", sky: "#142636", ground: "#284c6b", accent: "#88e6ff", coat: "#ffd478", motif: "boat", blurb: "White seabirds glide cleanly alongside the upper rail on every calm afternoon island run.", chapters: ["Pier Whistle", "White Wing", "Blue Wake", "Dock Call"] },
  { slug: "heather-alley-shop", series: "Heather Alley Shop", sky: "#1e1726", ground: "#3c2e4d", accent: "#d4b8ff", coat: "#88e6c8", motif: "key", blurb: "Tiny brass keys, vintage spectacles, and neat notebooks wait patiently behind curved glass.", chapters: ["Curved Pane", "Brass Tag", "Clean Cloth", "Evening Lock"] },
  { slug: "island-moss-inn", series: "Island Moss Inn", sky: "#13241c", ground: "#264838", accent: "#a8f2b8", coat: "#f2b888", motif: "door", blurb: "Soft green cushions and cedar soaking tubs welcome ferry travelers out of autumn drizzle.", chapters: ["Moss Step", "Cedar Steam", "Dry Coat", "Calm Sleep"] },
  { slug: "jade-star-watch", series: "Jade Star Watch", sky: "#0f2026", ground: "#1e404d", accent: "#7ff2d6", coat: "#ffd478", motif: "star", blurb: "Two young stargazers log shooting stars from a flat pier above quiet glowing seafoam.", chapters: ["Calm Pier", "Bright Arc", "Star Sheet", "Walk Home"] },
  { slug: "lantern-ridge-mail", series: "Lantern Ridge Mail", sky: "#1e1929", ground: "#3c3252", accent: "#ffd478", coat: "#ff9ec4", motif: "compass", blurb: "Warm paper headlamps guide mountain post carriers smoothly along winding cedar ridges.", chapters: ["Ridge Turn", "Warm Lamp", "Dry Pouch", "Village Gate"] },
  { slug: "maple-harbor-cafe", series: "Maple Harbor Café", sky: "#261814", ground: "#4f3028", accent: "#ffbe70", coat: "#88d4e8", motif: "tea", blurb: "Red autumn leaves drift past sunlit dockside windows while espresso machines hum softly.", chapters: ["Red Leaf", "Warm Foam", "Dock Chair", "Calm Tide"] },
  { slug: "north-bay-clock", series: "North Bay Clockshop", sky: "#121e2e", ground: "#243c5c", accent: "#b8dcff", coat: "#f2c57c", motif: "clock", blurb: "Steady ticks fill a cozy brick room where salty harbor watches get careful second lives.", chapters: ["Oil Drop", "Clean Face", "Brass Rim", "Clear Tick"] },
  { slug: "orchard-path-post", series: "Orchard Path Post", sky: "#1c2418", ground: "#384a30", accent: "#ffe080", coat: "#f29478", motif: "kite", blurb: "Apple blossom petals swirl gently around bright painted bike baskets loaded with cards.", chapters: ["White Petal", "Bike Basket", "Wood Gate", "Warm Note"] },
  { slug: "pebble-cove-books", series: "Pebble Cove Books", sky: "#14222c", ground: "#284459", accent: "#88e6f2", coat: "#ffd480", motif: "book", blurb: "Sea-washed stone steps climb up to a breezy porch stuffed with sunlit summer paperbacks.", chapters: ["Stone Step", "Porch Chair", "Salt Breeze", "Sunset Page"] },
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-7.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
