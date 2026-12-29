// Generates 35 more original manga series × 4 chapters = 140 chapters (840 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack-5.mjs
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
  { slug: "alder-brook-books", series: "Alder Brook Books", sky: "#15241c", ground: "#2b4a3a", accent: "#a8f2c8", coat: "#f2c57c", motif: "book", blurb: "A timber bookshop balanced over a rushing trout stream where every shelf smells softly of cedar.", chapters: ["Mossy Step", "Stream Window", "Green Bookmark", "Evening Lamp"] },
  { slug: "birch-hill-post", series: "Birch Hill Post", sky: "#19212e", ground: "#33425c", accent: "#b8dcff", coat: "#f29478", motif: "kite", blurb: "White birch trees line the winding bike path where a cheerful courier drops off handwritten cards.", chapters: ["First Frost", "Red Ribbon", "Hill Crest", "Porch Bell"] },
  { slug: "cardamom-kitchen", series: "Cardamom Kitchen", sky: "#261914", ground: "#4f3228", accent: "#ffbe70", coat: "#88d4b8", motif: "tea", blurb: "Spiced stews, warm flatbread, and friendly chatter drift out of a tiny blue-tiled evening diner.", chapters: ["Warm Mortar", "Garlic Steam", "Shared Bowl", "Late Lantern"] },
  { slug: "dandelion-tram", series: "Dandelion Tram", sky: "#1b2633", ground: "#364d66", accent: "#ffe680", coat: "#ff9e88", motif: "compass", blurb: "An airy hilltop streetcar climbs gently past wildflower meadows down to a breezy wooden pier.", chapters: ["Morning Bell", "Yellow Hill", "Window Breeze", "Harbor Stop"] },
  { slug: "ember-smithy", series: "Ember & Pine Smithy", sky: "#241614", ground: "#4a2c28", accent: "#ff9c66", coat: "#91bfa8", motif: "key", blurb: "In a quiet forest clearing, blacksmiths forge sturdy gate hinges, camp kettles, and brass bells.", chapters: ["Charcoal Glow", "Iron Ring", "Cool Basin", "Fresh Hook"] },
  { slug: "foggy-pier-cafe", series: "Foggy Pier Café", sky: "#12212c", ground: "#244259", accent: "#88e0f2", coat: "#ffd480", motif: "tea", blurb: "Warm mugs rattle calmly on wooden tables while harbor seals drift quietly past the thick mist.", chapters: ["Morning Horn", "Thick Steam", "Salt Toast", "Clearing Sky"] },
  { slug: "goldfinch-press", series: "Goldfinch Print Press", sky: "#211d14", ground: "#423a28", accent: "#ffe070", coat: "#80d4d8", motif: "book", blurb: "Friends ink wooden type blocks by hand to print tiny neighborhood almanacs and poem postcards.", chapters: ["Ink Roller", "Type Case", "Warm Paper", "Folded Stack"] },
  { slug: "hawthorn-inn", series: "Hawthorn Gate Inn", sky: "#17241b", ground: "#2e4736", accent: "#9be8b8", coat: "#f2a888", motif: "door", blurb: "Behind a flowering hedgerow waits a quiet inn with patchwork quilts and a brass bell by the hearth.", chapters: ["Hedge Arch", "Boot Mat", "Cider Mug", "Quiet Loft"] },
  { slug: "island-kite-line", series: "Island Kite Line", sky: "#12263b", ground: "#254d75", accent: "#80d8ff", coat: "#ffd278", motif: "kite", blurb: "When winter winds whip between tiny bay islands, residents send cheerful painted banners across the gap.", chapters: ["Taut Twine", "Blue Crest", "Signal Flap", "Safe Pull"] },
  { slug: "juniper-apothecary", series: "Juniper Apothecary", sky: "#1c1829", ground: "#383052", accent: "#c7a8ff", coat: "#88e6c8", motif: "lantern", blurb: "Neat amber jars of lavender steam, citrus oil, and dried mint line the brick wall beside the market.", chapters: ["Blue Stopper", "Sweet Steam", "Paper Label", "Night Shelf"] },
  { slug: "kelp-forest-boat", series: "Kelp Forest Boat", sky: "#0d242b", ground: "#1a4857", accent: "#70f2d8", coat: "#ff9e78", motif: "boat", blurb: "A glass-bottom rowboat drifts silently over emerald underwater gardens charted by student divers.", chapters: ["Clear Oar", "Green Sway", "Silver Fish", "Dock Tie"] },
  { slug: "larkspur-radio", series: "Larkspur Night Radio", sky: "#15162b", ground: "#2a2c57", accent: "#a8c8ff", coat: "#ff9ec4", motif: "star", blurb: "Soft jazz, listener letters, and coastal tide tables glide out of a tiny attic transmitter every night.", chapters: ["Warm Tube", "Midnight Mail", "Tide Call", "Dawn Hiss"] },
  { slug: "meadow-watch-tower", series: "Meadow Watch Tower", sky: "#16241d", ground: "#2d4a3b", accent: "#ffe084", coat: "#88d4e8", motif: "compass", blurb: "High on a grassy bluff, two friends log wind shifts, migrating cranes, and approaching rain squalls.", chapters: ["Tall Grass", "Spyglass", "Cloud Sketch", "Dry Ladder"] },
  { slug: "northstar-bakery", series: "Northstar Bakery", sky: "#111b2e", ground: "#22365c", accent: "#ffd478", coat: "#9be0ff", motif: "lantern", blurb: "Bright oven light spills onto snowy brick steps as the first warm braided loaves leave the peel.", chapters: ["Snow Broom", "Sweet Steam", "Warm Slice", "Open Sign"] },
  { slug: "orchard-lanterns", series: "Orchard Lanterns", sky: "#241914", ground: "#4a3328", accent: "#ffb86b", coat: "#a8e6b8", motif: "lantern", blurb: "Every October evening, apple pickers string warm paper globes between gnarled orchard rows.", chapters: ["Crisp Air", "Wood Crate", "Spiced Cup", "Glowing Row"] },
  { slug: "pewter-harbor-inn", series: "Pewter Harbor Inn", sky: "#16202b", ground: "#2c4057", accent: "#c2dcff", coat: "#f2a47c", motif: "boat", blurb: "Fishermen trade calm sea stories over chowder bowls beneath low timber beams and brass barometers.", chapters: ["Low Tide", "Warm Bowl", "Brass Dial", "Rain Pane"] },
  { slug: "quince-tea-garden", series: "Quince Tea Garden", sky: "#1b2419", ground: "#364a33", accent: "#ffd988", coat: "#f29eb8", motif: "tea", blurb: "Low stone paths curve past pale blossoms to a sunlit pavilion where silence is always welcome.", chapters: ["Stone Step", "Pale Cup", "Breeze Bell", "Soft Shade"] },
  { slug: "riverstone-guild", series: "Riverstone Guild", sky: "#142229", ground: "#284452", accent: "#88e6e0", coat: "#e8b878", motif: "key", blurb: "Bridge builders mend crumbling creek arches using smooth granite blocks and patient teamwork.", chapters: ["Wet Rope", "Keystone", "Clear Flow", "Dry Boots"] },
  { slug: "saffron-market", series: "Saffron Alley Market", sky: "#261a12", ground: "#4f3424", accent: "#ffc866", coat: "#88d4c8", motif: "lantern", blurb: "Bright woven awnings shade stalls stacked high with spices, citrus crates, and handmade brass lamps.", chapters: ["Morning Stall", "Gold Dust", "Warm Smile", "Dusk Lamp"] },
  { slug: "tamarack-express", series: "Tamarack Express", sky: "#14211b", ground: "#284236", accent: "#ffe080", coat: "#f28c78", motif: "clock", blurb: "A sturdy narrow-gauge train winds between golden larch trees carrying timber, letters, and hikers.", chapters: ["Steam Puff", "Gold Pines", "Ticket Clip", "Last Bend"] },
  { slug: "understory-club", series: "Understory Sketch Club", sky: "#12211a", ground: "#244234", accent: "#9be8b8", coat: "#f2c588", motif: "book", blurb: "Three quiet illustrators crouch among giant ferns sketching beetles, mushrooms, and dappled sun.", chapters: ["Green Canopy", "Fine Nib", "Moss Log", "Pinned Page"] },
  { slug: "vesper-bell-tower", series: "Vesper Bell Tower", sky: "#1b1629", ground: "#362c52", accent: "#ffd484", coat: "#99c8ff", motif: "clock", blurb: "Each sunset, a young apprentice climbs seventy-two stone steps to ring the calm evening chime.", chapters: ["Stone Turn", "Rope Grip", "Clear Note", "Quiet Square"] },
  { slug: "wren-cottage-mail", series: "Wren Cottage Mail", sky: "#18242e", ground: "#30485c", accent: "#a8dcff", coat: "#ff9e88", motif: "kite", blurb: "Tiny wooden postboxes painted bright blue stand beside mossy gates awaiting crisp morning letters.", chapters: ["Blue Box", "Ink Stamp", "Garden Path", "Warm Tea"] },
  { slug: "yarrow-hill-farm", series: "Yarrow Hill Farm", sky: "#19261b", ground: "#324d36", accent: "#ffe084", coat: "#e89870", motif: "door", blurb: "Gentle hills of wildflowers surround a stone barn where neighbors gather for Sunday pancake mornings.", chapters: ["Dew Grass", "Red Barn", "Syrup Jug", "Sunny Porch"] },
  { slug: "zenith-star-chart", series: "Zenith Star Chart", sky: "#0d1224", ground: "#1a254a", accent: "#99c8ff", coat: "#ffd478", motif: "star", blurb: "From a flat prairie rooftop, two amateur astronomers link quiet rural towns by shared meteor logs.", chapters: ["Dark Field", "Red Torch", "Streak Log", "Clear Dawn"] },
  { slug: "acorn-lane-books", series: "Acorn Lane Books", sky: "#211914", ground: "#423228", accent: "#ffd088", coat: "#88c8b8", motif: "book", blurb: "Squeaky oak floors lead past cozy reading nooks stacked high with mystery novels and atlases.", chapters: ["Oak Step", "Window Nook", "Lost Slip", "Closing Bell"] },
  { slug: "bramble-ferry", series: "Bramble Island Ferry", sky: "#12212b", ground: "#244257", accent: "#88e0ff", coat: "#f2a47c", motif: "boat", blurb: "A sturdy white launch chugs twice daily between mainland docks and wild berry coves.", chapters: ["Dock Line", "Salt Spray", "Berry Pail", "Calm Return"] },
  { slug: "cobble-lamp-guild", series: "Cobble Lamp Guild", sky: "#1a1826", ground: "#34304d", accent: "#ffd970", coat: "#80d4e0", motif: "lantern", blurb: "Every dusk, lamplighters stroll quiet brick lanes polishing glass globes until the street glows gold.", chapters: ["Oil Can", "Brass Latch", "First Spark", "Quiet Lane"] },
  { slug: "dewdrop-station", series: "Dewdrop Station", sky: "#132422", ground: "#264743", accent: "#88f2d8", coat: "#ffd288", motif: "door", blurb: "Morning mist lingers across a wooden bench where commuters trade umbrellas and book recommendations.", chapters: ["Mist Bench", "Shared Umbrellas", "Train Whistle", "Clear Noon"] },
  { slug: "elmwood-radio", series: "Elmwood Attic Radio", sky: "#191529", ground: "#332a52", accent: "#c7a8ff", coat: "#ff9e88", motif: "star", blurb: "Warm records spin softly above the treetops as a neighborhood teen hosts a cozy Sunday book hour.", chapters: ["Vinyl Dust", "Warm Mic", "Poem Read", "Goodnight"] },
  { slug: "fennel-soup-shop", series: "Fennel Soup Shop", sky: "#241b14", ground: "#4a3628", accent: "#ffc878", coat: "#91bfa8", motif: "tea", blurb: "Steam fogs the front window of a six-stool alley kitchen simmering hearty winter broths until midnight.", chapters: ["Big Pot", "Warm Crust", "Quiet Stool", "Clean Bowl"] },
  { slug: "granite-arch-post", series: "Granite Arch Post", sky: "#16202e", ground: "#2c405c", accent: "#b8dcff", coat: "#f29478", motif: "compass", blurb: "Stone arches span quiet mountain rivers while cyclists carry waterproof canvas mailbags onward.", chapters: ["Cool Arch", "Bike Bell", "Canvas Flap", "Valley View"] },
  { slug: "hazelnut-bakery", series: "Hazelnut Corner Bakery", sky: "#261b14", ground: "#4f3628", accent: "#ffd080", coat: "#88d4b8", motif: "tea", blurb: "Toasted nuts and warm vanilla drift down the avenue every morning at six sharp.", chapters: ["Oven Warm", "Nut Glaze", "Paper Bag", "Sunny Step"] },
  { slug: "iris-glass-house", series: "Iris Glass House", sky: "#151f2b", ground: "#2a3f57", accent: "#99d4ff", coat: "#f29ec4", motif: "door", blurb: "Tall arched panes trap soft winter light over rows of violet irises and neatly stacked clay pots.", chapters: ["Glass Roof", "Violet Bud", "Water Can", "Warm Mist"] },
  { slug: "kestrel-harbor-bell", series: "Kestrel Harbor Bell", sky: "#101e2e", ground: "#203d5c", accent: "#ffe084", coat: "#80e0f2", motif: "clock", blurb: "Perched over calm tidewaters, a bronze bell marks every safe arrival from the outer fog banks.", chapters: ["Tide Turn", "Bronze Ring", "Safe Moor", "Night Lamp"] },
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries-5.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
