// Generates 40 more original manga series × 4 chapters = 160 chapters (960 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-6.mjs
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
  { slug: "apricot-alley-cafe", series: "Apricot Alley Café", sky: "#261a16", ground: "#4f362d", accent: "#ffbe88", coat: "#88d4c8", motif: "tea", blurb: "Sunny brick walls frame a tiny courtyard serving warm jam toast and chilled barley tea.", chapters: ["Morning Table", "Sweet Jam", "Open Shutter", "Evening Breeze"] },
  { slug: "bluebell-station", series: "Bluebell Hill Station", sky: "#141e33", ground: "#283d66", accent: "#99ccff", coat: "#ffd478", motif: "clock", blurb: "Wildflowers sway beside a quiet wooden bench where commuters trade books and umbrellas.", chapters: ["Seven Ten", "Blue Ticket", "Warm Scarf", "Last Whistle"] },
  { slug: "cedar-kite-loft", series: "Cedar Kite Loft", sky: "#172638", ground: "#2e4d70", accent: "#80e0ff", coat: "#f29478", motif: "kite", blurb: "Above the sailmaker's wharf, apprentices stitch colorful silk kites meant for ocean gusts.", chapters: ["Cedar Rib", "Blue Silk", "High Gust", "Soft Reel"] },
  { slug: "cypress-bookshop", series: "Cypress Bookshop", sky: "#16241d", ground: "#2d4a3b", accent: "#a8f2c2", coat: "#f2c57c", motif: "book", blurb: "Tall sliding ladders reach dusty travelogues, star atlases, and handwritten neighborhood journals.", chapters: ["Top Shelf", "Brass Rail", "Pressed Leaf", "Warm Lamp"] },
  { slug: "daisy-chain-post", series: "Daisy Chain Post", sky: "#1c2633", ground: "#384d66", accent: "#ffe680", coat: "#ff9eb8", motif: "kite", blurb: "Cheerful bicycle couriers loop between hilltop parks carrying postcards and fresh bakery notes.", chapters: ["Handlebar Bell", "Park Loop", "Yellow Card", "Home Gate"] },
  { slug: "drift-harbor-inn", series: "Drift Harbor Inn", sky: "#12212e", ground: "#24425c", accent: "#88e6ff", coat: "#f2a47c", motif: "boat", blurb: "Salt air drifts cleanly through open transom windows while guests play quiet chess by lamplight.", chapters: ["Dock Gate", "Wood Board", "Harbor Lamp", "Morning Mist"] },
  { slug: "evening-lantern-row", series: "Evening Lantern Row", sky: "#211626", ground: "#422c4d", accent: "#ffd078", coat: "#ff88a8", motif: "lantern", blurb: "Narrow stone steps come alive after dusk as paper stalls open selling noodles, zines, and tea.", chapters: ["First Glow", "Warm Steam", "Paper Fan", "Quiet Walk"] },
  { slug: "foxglove-apothecary", series: "Foxglove Apothecary", sky: "#1a1929", ground: "#343252", accent: "#c7a8ff", coat: "#88e6c8", motif: "tea", blurb: "Neatly labeled ceramic jars keep dried blossoms, calming syrups, and fragrant bath herbs.", chapters: ["Clay Lid", "Mint Steam", "Cloth Tie", "Dusk Shelf"] },
  { slug: "ginger-snap-bakery", series: "Ginger Snap Bakery", sky: "#261a14", ground: "#4f3428", accent: "#ffb86b", coat: "#9be0c2", motif: "door", blurb: "Warm spice curls out of a tiny green doorway every Saturday before the streetlamps blink off.", chapters: ["Crisp Tray", "Warm Spice", "Paper Sack", "Door Bell"] },
  { slug: "harbor-glass-works", series: "Harbor Glass Works", sky: "#14222c", ground: "#284459", accent: "#80e6f2", coat: "#ffb878", motif: "lantern", blurb: "Clear sea-green glass turns into storm floats, flower vases, and glowing harbor lamps.", chapters: ["Hot Pipe", "Green Drop", "Cool Rack", "Sunlit Sill"] },
  { slug: "ironwood-bridge", series: "Ironwood Bridge", sky: "#19211d", ground: "#32423a", accent: "#a8e6b8", coat: "#f2b888", motif: "compass", blurb: "A sturdy timber arch links two quiet riverside neighborhoods filled with bakers and sketchers.", chapters: ["Bridge Post", "Clear Creek", "Shared Bench", "Gold Dusk"] },
  { slug: "jasmine-tea-loft", series: "Jasmine Tea Loft", sky: "#1e1624", ground: "#3d2c4a", accent: "#ffd099", coat: "#88e0d0", motif: "tea", blurb: "Up one narrow creaky stair waits a sunlit tatami room scented with pale jasmine blossoms.", chapters: ["Warm Kettle", "Pale Leaf", "Low Table", "Calm Sky"] },
  { slug: "kestrel-observatory", series: "Kestrel Observatory", sky: "#0e1529", ground: "#1c2a52", accent: "#a8c8ff", coat: "#ffd478", motif: "star", blurb: "Clean brass dials turn silently beneath a midnight dome as observers sketch crescent moons.", chapters: ["Shutter Open", "Moon Arc", "Pencil Log", "First Blue"] },
  { slug: "linden-tree-library", series: "Linden Tree Library", sky: "#16241b", ground: "#2d4a36", accent: "#b8f2b8", coat: "#f2c57c", motif: "book", blurb: "Wide window seats look straight into leafy branches where sparrows nest beside the poetry aisle.", chapters: ["Leaf Shade", "Thin Spine", "Quiet Turn", "Afternoon Nap"] },
  { slug: "mariner-clock-shop", series: "Mariner Clock Shop", sky: "#121f2e", ground: "#243e5c", accent: "#ffd980", coat: "#80d4f2", motif: "clock", blurb: "Old brass chronometers tick steadily beside coiled hemp rope and faded harbor tide charts.", chapters: ["Brass Key", "Steady Tick", "Tide Book", "Clear Bell"] },
  { slug: "nectar-hill-apiary", series: "Nectar Hill Apiary", sky: "#241d12", ground: "#4a3b24", accent: "#ffe070", coat: "#9be0c8", motif: "door", blurb: "White painted hives dot sunny wildflower slopes yielding bright golden honey every autumn.", chapters: ["Warm Comb", "Gold Pour", "Wax Cap", "Porch Jar"] },
  { slug: "opal-cove-ferry", series: "Opal Cove Ferry", sky: "#122430", ground: "#244861", accent: "#88f2e6", coat: "#ff9e88", motif: "boat", blurb: "Early morning sunlight catches turquoise swells as the small wooden boat crosses to the cove.", chapters: ["Clear Wake", "Blue Cove", "Salt Rope", "Warm Dock"] },
  { slug: "peppercorn-diner", series: "Peppercorn Diner", sky: "#24161a", ground: "#4a2c35", accent: "#ffaa88", coat: "#ffd98c", motif: "tea", blurb: "Chrome stools glint under soft yellow bulbs while late workers share pancakes and calm jokes.", chapters: ["Hot Griddle", "Warm Syrup", "Corner Booth", "Dawn Sweep"] },
  { slug: "quill-and-compass", series: "Quill & Compass Guild", sky: "#1b1d2e", ground: "#363b5c", accent: "#c7d8ff", coat: "#f2c57c", motif: "compass", blurb: "Mapmakers ink delicate coastal lines, sea serpents, and tiny lighthouses on heavy cotton sheets.", chapters: ["Fresh Nib", "Bay Curve", "North Star", "Folded Map"] },
  { slug: "rosewood-music-shop", series: "Rosewood Music Shop", sky: "#21161c", ground: "#422c38", accent: "#ffb8c8", coat: "#88d4e8", motif: "key", blurb: "Warm cedar guitars and brass horns line brick walls waiting for careful hands to tune them.", chapters: ["String Wrap", "Warm Hum", "Quiet Strum", "Open Case"] },
  { slug: "seafoam-tram", series: "Seafoam Coast Tram", sky: "#122629", ground: "#244d52", accent: "#80f2e0", coat: "#ffd478", motif: "clock", blurb: "A pale green streetcar hugs the grassy seawall from sleepy fishing piers to the cliffside bakery.", chapters: ["Ocean Rail", "Open Window", "Salt Breeze", "Cliff Stop"] },
  { slug: "tangerine-market", series: "Tangerine Market", sky: "#261812", ground: "#4f3024", accent: "#ffaa66", coat: "#9be0c2", motif: "lantern", blurb: "Bright wooden crates spill sweet winter citrus onto damp morning cobblestones under cloth awnings.", chapters: ["Bright Crate", "Sweet Peel", "Scale Tip", "Sunny Walk"] },
  { slug: "upland-beacon", series: "Upland Trail Beacon", sky: "#15212b", ground: "#2a4257", accent: "#ffe084", coat: "#a8e6b8", motif: "lantern", blurb: "High above mossy switchbacks sits a cozy stone shelter glowing warm for late hikers.", chapters: ["Trail Sign", "Stone Door", "Hot Soup", "Clear Ridge"] },
  { slug: "vanilla-cloud-cafe", series: "Vanilla Cloud Café", sky: "#1f1826", ground: "#3f304d", accent: "#ffe0a8", coat: "#99d4ff", motif: "tea", blurb: "Whipped cream tops tall glasses of iced coffee in a breezy rooftop garden above quiet avenues.", chapters: ["Roof Step", "White Foam", "Breeze Nap", "Pink Dusk"] },
  { slug: "walnut-arch-books", series: "Walnut Arch Books", sky: "#211914", ground: "#423228", accent: "#ffd088", coat: "#88c8c8", motif: "book", blurb: "Rounded timber doorways lead into quiet rooms lined with maps, folklore, and worn paperbacks.", chapters: ["Wood Arch", "Soft Chair", "Bookmark", "Rain Window"] },
  { slug: "yew-lane-clock", series: "Yew Lane Clockshop", sky: "#18211b", ground: "#304236", accent: "#ffd980", coat: "#88e0d0", motif: "clock", blurb: "Gentle pendulums swing in soft harmony behind foggy leaded glass on a quiet corner lane.", chapters: ["Lead Pane", "Long Weight", "Calm Tick", "Wound Up"] },
  { slug: "zinnia-garden-inn", series: "Zinnia Garden Inn", sky: "#1e1b29", ground: "#3c3652", accent: "#ffb8a8", coat: "#88f2c8", motif: "door", blurb: "Bright late-summer blooms border curved brick walks leading guests to peaceful sunlit porches.", chapters: ["Brick Path", "Bright Bed", "Porch Tea", "Cool Dusk"] },
  { slug: "amber-kite-pier", series: "Amber Kite Pier", sky: "#182438", ground: "#304870", accent: "#ffd478", coat: "#ff947a", motif: "kite", blurb: "Golden dusk turns flying diamond kites into floating stained glass above the calm evening tide.", chapters: ["Pier End", "Gold Tail", "Steady Pull", "Soft Sky"] },
  { slug: "blue-spruce-mail", series: "Blue Spruce Mail", sky: "#122129", ground: "#244252", accent: "#99dcff", coat: "#f2a47c", motif: "compass", blurb: "Winter mail carriers snowshoe through quiet spruce forests delivering warm care packages.", chapters: ["Fresh Trail", "Red Scarf", "Cabin Knock", "Warm Hearth"] },
  { slug: "coral-harbor-press", series: "Coral Harbor Press", sky: "#21161e", ground: "#422c3c", accent: "#ff9e99", coat: "#80e6e0", motif: "book", blurb: "Small island zines roll fresh off a hand-cranked press smelling faintly of soy ink and salt.", chapters: ["Proof Sheet", "Coral Ink", "Fresh Fold", "Harbor Box"] },
  { slug: "dusk-river-ferry", series: "Dusk River Ferry", sky: "#151a2e", ground: "#2a345c", accent: "#c2d4ff", coat: "#ffd478", motif: "boat", blurb: "Flat wooden decks glide silently between willows as fireflies drift across the river lane.", chapters: ["Willow Bank", "Rope Coil", "Soft Glow", "Far Landing"] },
  { slug: "emerald-bay-beacon", series: "Emerald Bay Beacon", sky: "#0f2424", ground: "#1f4848", accent: "#7ff2d6", coat: "#f2c57c", motif: "lantern", blurb: "A sea-green painted lighthouse overlooks calm kelp beds and friendly fishing skiffs.", chapters: ["Green Wall", "Brass Rail", "Night Beam", "Calm Tide"] },
  { slug: "feather-post-loft", series: "Feather Post Loft", sky: "#191c2e", ground: "#33395c", accent: "#ffd984", coat: "#99e0ff", motif: "kite", blurb: "Up in a sunlit barn attic, young couriers sort lightweight airmail envelopes stamped with gulls.", chapters: ["Attic Beam", "Gull Stamp", "String Tie", "Morning Sky"] },
  { slug: "garnet-tea-room", series: "Garnet Tea Room", sky: "#261419", ground: "#4f2833", accent: "#ff9eb8", coat: "#ffd98c", motif: "tea", blurb: "Deep red velvet curtains hush city traffic while loose-leaf oolong steeps in tiny clay pots.", chapters: ["Red Curtain", "Clay Pot", "Sweet Steam", "Quiet Read"] },
  { slug: "harbor-lantern-inn", series: "Harbor Lantern Inn", sky: "#141f2e", ground: "#283e5c", accent: "#ffe080", coat: "#f29478", motif: "lantern", blurb: "Warm brass sconces greet late-arriving ferry passengers with dry towels and hot ginger tea.", chapters: ["Dry Towel", "Warm Tea", "Corner Room", "Bay View"] },
  { slug: "inkwell-alley-club", series: "Inkwell Alley Club", sky: "#191826", ground: "#32304d", accent: "#b8c8ff", coat: "#ff9ec4", motif: "book", blurb: "Once a week, neighborhood writers meet at a long oak table to trade tiny illustrated stories.", chapters: ["Fountain Pen", "Clean Page", "Read Aloud", "Good Cheer"] },
  { slug: "jade-cove-boats", series: "Jade Cove Boats", sky: "#102424", ground: "#204a4a", accent: "#80f2d0", coat: "#ffd07a", motif: "boat", blurb: "Quiet green coves shelter painted wooden dories resting between calm afternoon fishing runs.", chapters: ["Calm Water", "Oar Splash", "Blue Rope", "Evening Tie"] },
  { slug: "larch-valley-train", series: "Larch Valley Train", sky: "#1c2116", ground: "#38422c", accent: "#ffe078", coat: "#f2a47c", motif: "clock", blurb: "Golden autumn needles drift gently past open train windows climbing toward misty mountain passes.", chapters: ["Gold Trees", "Brass Bell", "Warm Seat", "Pass View"] },
  { slug: "moonlit-pier-club", series: "Moonlit Pier Club", sky: "#111629", ground: "#222c52", accent: "#a8c8ff", coat: "#ffd478", motif: "star", blurb: "Friends perch safely on old pilings watching calm moonlight ripple straight out to the horizon.", chapters: ["Silver Tide", "Thermos Cap", "Quiet Joke", "Walk Back"] },
  { slug: "nutmeg-corner-shop", series: "Nutmeg Corner Shop", sky: "#261b14", ground: "#4f3628", accent: "#ffc880", coat: "#9be0c8", motif: "door", blurb: "A tiny wooden bell chimes over rows of spice tins, honey jars, and crisp autumn pears.", chapters: ["Door Bell", "Tin Row", "Sweet Pear", "Warm Glow"] },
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-6.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
