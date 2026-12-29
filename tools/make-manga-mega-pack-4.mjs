// Generates 30 more original manga series × 4 chapters = 120 chapters (720 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-4.mjs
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
  { slug: "aurora-signal-post", series: "Aurora Signal Post", sky: "#0d1a2b", ground: "#1c385c", accent: "#7ff2c8", coat: "#ff9e7d", motif: "star", blurb: "Under rippling green skies, two relay keepers pass handwritten weather notes by dog sled and radio.", chapters: ["Green Horizon", "Frozen Mast", "Warm Mug", "Solstice Glow"] },
  { slug: "bamboo-courier", series: "Bamboo Forest Courier", sky: "#13241c", ground: "#264738", accent: "#a8f2b8", coat: "#f2c878", motif: "kite", blurb: "Along shaded stone steps, a young fox carries silk scrolls between hillside shrines and village schools.", chapters: ["Whispering Stalks", "Red Seal", "Rain Cap", "Sunlit Gate"] },
  { slug: "cinder-pottery-kiln", series: "Cinder Pottery Kiln", sky: "#241714", ground: "#4a2e28", accent: "#ffab6b", coat: "#88c8c8", motif: "tea", blurb: "Inside a cedar-fired shed, potters shape blue-glazed teacups meant to warm cold hands for decades.", chapters: ["Wet Clay", "Ash Glaze", "Kiln Dawn", "First Pour"] },
  { slug: "driftwood-library", series: "Driftwood Beach Library", sky: "#142633", ground: "#284b66", accent: "#88e6ff", coat: "#f2b888", motif: "book", blurb: "Built from salvaged pier planks, a free seaside booth trades sandy paperbacks for seashells and smiles.", chapters: ["Salt Pages", "Low Tide", "Borrowed Hat", "Sunset Shelf"] },
  { slug: "echo-valley-radio", series: "Echo Valley Radio", sky: "#191c2e", ground: "#33395c", accent: "#c2d4ff", coat: "#ff9ec4", motif: "lantern", blurb: "Every Friday night, a tiny ridge antenna plays calm acoustic tracks for farmers and highway drivers below.", chapters: ["Test Tone", "Dedication", "Pine Echo", "Sign Off"] },
  { slug: "frost-lantern-ferry", series: "Frost Lantern Ferry", sky: "#111b29", ground: "#223652", accent: "#b8e6ff", coat: "#ffd478", motif: "boat", blurb: "Warm paper globes swing along the bow railing as the winter boat slides quietly across glassy black water.", chapters: ["Ice Mist", "Brass Bell", "Wool Coat", "Pier Light"] },
  { slug: "garden-clock-maker", series: "The Garden Clockmaker", sky: "#16241a", ground: "#2d4a36", accent: "#ffe088", coat: "#9be0d4", motif: "clock", blurb: "Hidden inside an ivy courtyard, an old artisan tunes sundials and water clocks that follow blooming seasons.", chapters: ["Moss Dial", "Spring Chime", "Brass Wheel", "Quiet Noon"] },
  { slug: "harbor-kite-festival", series: "Harbor Kite Festival", sky: "#182940", ground: "#305280", accent: "#ffd46b", coat: "#ff8c7a", motif: "kite", blurb: "Once every autumn, the whole waterfront fills with painted silk banners shaped like cranes, fish, and moons.", chapters: ["Spool Prep", "Wind Check", "Sky Parade", "Lantern Dusk"] },
  { slug: "ivory-key-lounge", series: "Ivory Key Lounge", sky: "#1c1526", ground: "#382a4d", accent: "#ffd099", coat: "#80d4f2", motif: "key", blurb: "An old upright piano tucked beside a bakery door collects quiet chords from anyone passing by after dusk.", chapters: ["Open Lid", "Soft Chord", "Rain Rhythm", "Closing Note"] },
  { slug: "jade-rail-express", series: "Jade Rail Express", sky: "#122624", ground: "#244d49", accent: "#7ff2d6", coat: "#f2c57c", motif: "compass", blurb: "A gleaming green sleeper train glides past misty river canyons delivering fresh fruit and mail cars.", chapters: ["Ticket Punch", "Canyon Curve", "Dining Lamp", "Morning Mist"] },
  { slug: "kestrel-cliff-post", series: "Kestrel Cliff Post", sky: "#1a283b", ground: "#334e73", accent: "#ffe084", coat: "#e8886b", motif: "kite", blurb: "Suspended over a roaring cove, cliffside postboxes receive letters hauled up on braided hemp pulleys.", chapters: ["Rope Basket", "Sea Spray", "Wax Stamp", "Calm Cove"] },
  { slug: "lemon-drop-bakery", series: "Lemon Drop Bakery", sky: "#262116", ground: "#4f442c", accent: "#ffe680", coat: "#9be0c8", motif: "tea", blurb: "Bright yellow awnings shade a tiny corner shop known for citrus scones, honey milk, and sunny chatter.", chapters: ["Zest Bowl", "Warm Tray", "Morning Line", "Sugar Dust"] },
  { slug: "marigold-alley-shop", series: "Marigold Alley Shop", sky: "#261a14", ground: "#4f3428", accent: "#ffbe6b", coat: "#88d4b8", motif: "lantern", blurb: "Orange blossoms frame the wooden threshold of a curio shop that lends out brass compasses and old maps.", chapters: ["Window Bell", "Brass Tray", "Folded Chart", "Evening Glow"] },
  { slug: "nebula-book-cafe", series: "Nebula Book Café", sky: "#111229", ground: "#232552", accent: "#a8c8ff", coat: "#ff9ec4", motif: "book", blurb: "Beneath a painted ceiling of glowing constellations, night owls trade sci-fi paperbacks over matcha lattes.", chapters: ["Star Booth", "Dog-Ear Page", "Meteor Mug", "Last Chapter"] },
  { slug: "oak-leaf-station", series: "Oak Leaf Station", sky: "#1f1d14", ground: "#3f3b28", accent: "#ffd478", coat: "#91bfa8", motif: "door", blurb: "A tiny timber platform deep in the woods gets just two trains a day—and a crowd of polite forest regulars.", chapters: ["Platform One", "Red Leaves", "Lost Scarf", "Evening Whistle"] },
  { slug: "pearl-harbor-boats", series: "Pearl Harbor Boats", sky: "#122230", ground: "#244461", accent: "#88e6f2", coat: "#f2a488", motif: "boat", blurb: "Brightly painted wooden skiffs ferry schoolkids, paint buckets, and warm bread baskets between tiny islands.", chapters: ["Oar Locks", "Flat Bay", "Blue Bow", "Tide Change"] },
  { slug: "quartz-cave-guild", series: "Quartz Cave Guild", sky: "#181629", ground: "#302c52", accent: "#c2b8ff", coat: "#7ff2d6", motif: "key", blurb: "Gentle geologists sketch crystal caverns by warm headlamp glow and leave neat pebble cairns for future teams.", chapters: ["Lamp Check", "Crystal Arch", "Echo Drop", "Surface Sun"] },
  { slug: "red-tram-stories", series: "Red Tram Stories", sky: "#261618", ground: "#4f2c30", accent: "#ffaa88", coat: "#ffd98c", motif: "clock", blurb: "Every ride on Line Seven sparks one brief, kind conversation between strangers sharing the wooden bench.", chapters: ["Coin Box", "Corner Turn", "Rain Window", "Next Stop"] },
  { slug: "sage-hill-herbal", series: "Sage Hill Herbalist", sky: "#15241e", ground: "#2b4a3d", accent: "#a8f2c8", coat: "#f2c878", motif: "tea", blurb: "Bundles of mint, thyme, and chamomile dry slowly from cedar beams above a quiet hillside kitchen.", chapters: ["Morning Cut", "Drying Rack", "Honey Jar", "Warm Steep"] },
  { slug: "thistle-down-post", series: "Thistle Down Post", sky: "#1c1f2e", ground: "#383e5c", accent: "#d4c8ff", coat: "#ff9e88", motif: "kite", blurb: "Tiny winged seed-couriers race warm valley breezes to deliver pressed-flower postcards before sunset.", chapters: ["Light Breeze", "Meadow Run", "Dew Drop", "Safe Landing"] },
  { slug: "umber-sketch-club", series: "Umber Sketch Club", sky: "#241b15", ground: "#4a372b", accent: "#ffd099", coat: "#88c8c8", motif: "book", blurb: "On Saturday afternoons, five friends perch on folding stools to paint bridges, pigeons, and cafe awnings.", chapters: ["Fresh Pad", "Bridge Ink", "Tea Break", "Pinned Wall"] },
  { slug: "violet-dusk-train", series: "Violet Dusk Train", sky: "#1c1429", ground: "#382852", accent: "#c799ff", coat: "#ffd478", motif: "door", blurb: "Purple twilight washes through wide brass-framed windows as passengers drift calmly across wide salt flats.", chapters: ["Last Call", "Violet Sky", "Quiet Car", "First Star"] },
  { slug: "willow-creek-mill", series: "Willow Creek Mill", sky: "#14241c", ground: "#284a38", accent: "#99f0c2", coat: "#f2b888", motif: "boat", blurb: "A wooden waterwheel turns steady beside a mossy footbridge, grinding golden cornmeal for valley kitchens.", chapters: ["Wheel Splash", "Flour Sack", "Bridge Rail", "Dusk Mill"] },
  { slug: "zephyr-balloon-co", series: "Zephyr Balloon Co.", sky: "#16263b", ground: "#2c4c75", accent: "#ffe080", coat: "#ff947a", motif: "kite", blurb: "Striped canvas balloons drift peacefully above morning orchards carrying cameras, thermoses, and curious guests.", chapters: ["Burner Test", "Liftoff", "Cloud Rim", "Soft Field"] },
  { slug: "clover-gate-inn", series: "Clover Gate Inn", sky: "#15261c", ground: "#2a4d38", accent: "#a8f2b8", coat: "#ffd278", motif: "door", blurb: "A painted green arch opens onto stone pathways, cozy guest rooms, and a hearth that never quite goes cold.", chapters: ["Green Arch", "Boot Bench", "Soup Pot", "Lantern Gate"] },
  { slug: "honey-pine-cabin", series: "Honey Pine Cabin", sky: "#241d14", ground: "#4a3b28", accent: "#ffd970", coat: "#88d4b8", motif: "lantern", blurb: "Tucked beneath towering pines, a beekeeper bottles golden autumn jars and reads thick mysteries by stove light.", chapters: ["Hive Check", "Warm Jar", "Rain Roof", "Cedar Smoke"] },
  { slug: "lantern-bay-pier", series: "Lantern Bay Pier", sky: "#121f2e", ground: "#243e5c", accent: "#ffd980", coat: "#80e6f2", motif: "boat", blurb: "Wooden pilings stretch into calm night water lit by strings of amber globes and quiet fishing lines.", chapters: ["Dock Rope", "Night Ripple", "Thermos Lid", "Dawn Tide"] },
  { slug: "mint-leaf-journal", series: "Mint Leaf Journal", sky: "#142622", ground: "#284d45", accent: "#88f2d8", coat: "#f2c588", motif: "book", blurb: "A neighborhood reporter bikes from bakeries to boatyards filling pocket notebooks with everyday kindnesses.", chapters: ["Front Page", "Corner Chat", "Photo Roll", "Fresh Print"] },
  { slug: "paper-star-shop", series: "Paper Star Shop", sky: "#1b1429", ground: "#362852", accent: "#ffe084", coat: "#ff9ec4", motif: "star", blurb: "Strips of pastel paper fold smoothly into glowing jar stars for birthdays, exams, and quiet evenings.", chapters: ["Gold Strip", "Glass Jar", "Window Row", "Wish Night"] },
  { slug: "cobalt-bay-beacon", series: "Cobalt Bay Beacon", sky: "#101e33", ground: "#203d66", accent: "#80c8ff", coat: "#ffd478", motif: "compass", blurb: "Two young engineers keep a bright blue coastal beacon sweeping faithfully across wild winter swells.", chapters: ["Lens Polish", "Storm Log", "Compass True", "Calm Dawn"] },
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-4.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
