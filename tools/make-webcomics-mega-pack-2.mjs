// Generates 30 more original webcomic/manga series × 4 chapters = 120 chapters (720 SVG pages incl. covers).
// Run: node tools/make-webcomics-mega-pack-2.mjs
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
  { slug: "wc2-snack-goblin", series: "Snack Goblin Daily", sky: "#18241d", ground: "#30483a", accent: "#a8f2b8", coat: "#ffd478", motif: "tea", blurb: "One polite kitchen goblin rates midnight crackers, cereal boxes, and questionable leftovers.", chapters: ["Cracker Audit", "Cheese Heist", "Cold Pizza", "Dish Truce"] },
  { slug: "wc2-sleepy-witch", series: "Tea Kettle Witch", sky: "#1d1529", ground: "#3a2a52", accent: "#c7a8ff", coat: "#88e6d8", motif: "lantern", blurb: "Short cozy strips about a witch whose broomstick prefers hovering just six inches above naps.", chapters: ["Morning Brew", "Bent Hat", "Cat Familiar", "Herb Shelf"] },
  { slug: "wc2-tiny-train", series: "Pocket Express", sky: "#142230", ground: "#284461", accent: "#88d8ff", coat: "#ff9e7d", motif: "clock", blurb: "A mouse-sized railway runs behind baseboards delivering crumbs, lost buttons, and cheerful notes.", chapters: ["Hallway Stop", "Button Car", "Rug Tunnel", "Night Bell"] },
  { slug: "wc2-cloud-sheep", series: "Nimbus Meadow", sky: "#18263b", ground: "#304c75", accent: "#b8e6ff", coat: "#ffe680", motif: "star", blurb: "Fluffy sky sheep drift gently over coastal towns trying very hard not to trigger sudden drizzles.", chapters: ["Static Wool", "Sun Drift", "Rain Sneeze", "Rainbow Nap"] },
  { slug: "wc2-desk-dragon", series: "Paperclip Dragon", sky: "#261816", ground: "#4f302c", accent: "#ffaa66", coat: "#ffd98c", motif: "key", blurb: "A teacup-sized dragon guards staplers, sticky notes, and one suspiciously shiny fountain pen.", chapters: ["Clip Hoard", "Warm Lamp", "Ink Guard", "Shift Over"] },
  { slug: "wc2-snail-mail", series: "Express Snail", sky: "#142420", ground: "#284840", accent: "#88f2d0", coat: "#f2c57c", motif: "compass", blurb: "He arrives three weeks late every single time—but always with flawless wax seals and a warm grin.", chapters: ["Long Curb", "Dew Delay", "Wax Seal", "Front Porch"] },
  { slug: "wc2-sock-gnome", series: "Dryer Portal", sky: "#1e1626", ground: "#3d2c4d", accent: "#ffb8d4", coat: "#80e6ff", motif: "door", blurb: "Behind the laundromat lint trap sits a tiny customs office sorting every missing left sock.", chapters: ["Blue Argyle", "Spin Cycle", "Lost Tag", "Odd Pair"] },
  { slug: "wc2-cafe-ghost", series: "Espresso Phantom", sky: "#191829", ground: "#333052", accent: "#b8d4ff", coat: "#ffd480", motif: "tea", blurb: "A friendly specter hangs around the corner café solely for the smell of freshly toasted croissants.", chapters: ["Ghost Sip", "Foam Smile", "Cold Draft", "Regular Seat"] },
  { slug: "wc2-robot-dog", series: "Servo Pup", sky: "#15202e", ground: "#2a405c", accent: "#80f2e6", coat: "#ff9e88", motif: "star", blurb: "An earnest tin terrier tries to understand frisbees, puddles, and low-battery warnings.", chapters: ["Beep Bark", "Charge Rug", "Ball Fetch", "Firmware Nap"] },
  { slug: "wc2-mushroom-post", series: "Spore & Stamp", sky: "#17241a", ground: "#2e4734", accent: "#a8f2c8", coat: "#f2a47c", motif: "kite", blurb: "Cheerful woodland caps run a bustling morning post route using acorn helmets and leaf capes.", chapters: ["Cap Hat", "Moss Mail", "Rain Leaf", "Hollow Log"] },
  { slug: "wc2-bakery-bear", series: "Sourdough Bear", sky: "#241914", ground: "#4a3328", accent: "#ffd078", coat: "#91bfa8", motif: "tea", blurb: "A giant gentle grizzly wears a tiny floury apron and insists every guest take an extra biscuit.", chapters: ["Warm Oven", "Big Knead", "Honey Drip", "Happy Nap"] },
  { slug: "wc2-cactus-club", series: "Sunny Sill", sky: "#262014", ground: "#4f4028", accent: "#ffe070", coat: "#88e6b8", motif: "door", blurb: "Three spiky succulents debate sunlight angles, watering schedules, and dramatic neighborhood birds.", chapters: ["East Window", "Tiny Flower", "Dust Wipe", "Noon Sun"] },
  { slug: "wc2-arcade-ghost", series: "Quarter Club", sky: "#1a142b", ground: "#342857", accent: "#ff88c2", coat: "#80e6ff", motif: "clock", blurb: "Late-night high-score rivals trade quarters, snacks, and terrible strategy tips by glowing CRTs.", chapters: ["High Score", "Stuck Button", "Last Coin", "Rematch"] },
  { slug: "wc2-penguin-mail", series: "Iceberg Post", sky: "#111f30", ground: "#223e61", accent: "#99e0ff", coat: "#ffd478", motif: "boat", blurb: "Waddling couriers wear bright knitted scarves to deliver cocoa packets across slippery docks.", chapters: ["Belly Slide", "Red Scarf", "Cold Stamp", "Warm Mug"] },
  { slug: "wc2-turtle-cab", series: "Slow Lane Taxi", sky: "#142422", ground: "#284844", accent: "#88f2d8", coat: "#f2c588", motif: "compass", blurb: "You will never make your meeting on time—but you will admire every single park flower along the way.", chapters: ["Meter On", "Scenic Turn", "Park Pause", "Five Stars"] },
  { slug: "wc2-moth-lamp", series: "Desk Lamp Moth", sky: "#1d1829", ground: "#3b3052", accent: "#ffe084", coat: "#c7a8ff", motif: "lantern", blurb: "One deeply philosophical moth shares late-night encouragement with tired artists and coders.", chapters: ["Bright Bulb", "Soft Wing", "Good Work", "Switch Off"] },
  { slug: "wc2-otter-band", series: "Riverbank Trio", sky: "#12242c", ground: "#244859", accent: "#80e6f2", coat: "#f29478", motif: "boat", blurb: "Three cheerful otters rehearse smooth floating jazz on driftwood drums down by the bend.", chapters: ["Drum Log", "Float Beat", "Calm Tide", "Encore"] },
  { slug: "wc2-crow-shop", series: "Shiny Things Inc.", sky: "#191c29", ground: "#323852", accent: "#c2d4ff", coat: "#ffd970", motif: "key", blurb: "A meticulous neighborhood crow trades neatly sorted marbles for roasted peanuts.", chapters: ["Foil Ball", "Blue Marble", "Fair Trade", "Nest Bank"] },
  { slug: "wc2-llama-knit", series: "Wool & Tea", sky: "#211924", ground: "#423247", accent: "#ffb8c8", coat: "#88e6d0", motif: "book", blurb: "Gentle knitters tangle colorful yarn balls while catching up on cozy weekend mysteries.", chapters: ["Drop Stitch", "Pink Yarn", "Cozy Scarf", "Warm Lap"] },
  { slug: "wc2-badger-law", series: "Woodland Small Claims", sky: "#1c2119", ground: "#384232", accent: "#f2c878", coat: "#9be0c2", motif: "book", blurb: "A stern but fair badger judge resolves squirrel acorn disputes before afternoon tea.", chapters: ["Exhibit A", "Acorn Count", "Fair Split", "Case Closed"] },
  { slug: "wc2-comet-bike", series: "Night Pedal", sky: "#10162b", ground: "#202c57", accent: "#99c8ff", coat: "#ff9e88", motif: "star", blurb: "Peaceful late-night bike strips following quiet glowing avenues and friendly stray cats.", chapters: ["Spoke Light", "Green Wave", "Cool Air", "Home Rack"] },
  { slug: "wc2-hamster-gym", series: "Wheel Gains", sky: "#241b14", ground: "#4a3628", accent: "#ffd080", coat: "#88d4e8", motif: "clock", blurb: "An ambitious golden hamster tracks unbelievable nighttime mileage inside a tiny wire wheel.", chapters: ["Night Sprint", "Water Break", "PR Squeak", "Day Nap"] },
  { slug: "wc2-jelly-space", series: "Nebula Jellies", sky: "#14122b", ground: "#282457", accent: "#c799ff", coat: "#80f2e0", motif: "star", blurb: "Translucent space jellyfish drift gracefully past blinking satellites humming lullabies.", chapters: ["Glow Pulse", "Soft Drift", "Star Current", "Deep Calm"] },
  { slug: "wc2-beaver-diy", series: "Weekend Builders", sky: "#1c2116", ground: "#38422c", accent: "#ffd978", coat: "#e8a87c", motif: "key", blurb: "Earnest beavers tackle ambitious backyard bookshelves using tiny levels and lots of optimism.", chapters: ["Flat Pack", "Spare Screw", "Almost Level", "Good Enough"] },
  { slug: "wc2-toast-club", series: "Crispy Morning", sky: "#261c14", ground: "#4f3928", accent: "#ffe078", coat: "#f29eb8", motif: "tea", blurb: "Short uplifting comics celebrating buttered sourdough, calm mornings, and fresh coffee.", chapters: ["Pop Up", "Gold Edge", "Berry Jam", "Good Day"] },
  { slug: "wc2-hedgehog-lib", series: "Quiet Spines", sky: "#18241e", ground: "#30483c", accent: "#a8f2c8", coat: "#ffd480", motif: "book", blurb: "A gentle hedgehog librarian guards the comfiest sunny cushions in the reading room.", chapters: ["Soft Rug", "Thin Book", "Hush Sign", "Sun Beam"] },
  { slug: "wc2-whale-bus", series: "Blue Line Express", sky: "#101e33", ground: "#203d66", accent: "#80d4ff", coat: "#ffd478", motif: "boat", blurb: "A calm coastal shuttle painted with smiling whales winds past foggy cliffs and bakeries.", chapters: ["Cliff Curve", "Warm Seat", "Ocean View", "Next Pier"] },
  { slug: "wc2-fox-radio", series: "Red Tail FM", sky: "#24161a", ground: "#4a2c35", accent: "#ffaa88", coat: "#88e6d8", motif: "lantern", blurb: "Late-night lo-fi strips starring a sleepy fox DJ taking gentle calls from across town.", chapters: ["Warm Mic", "Night Track", "Caller One", "Calm Dawn"] },
  { slug: "wc2-cloud-kite", series: "Breezy Rooftop", sky: "#172638", ground: "#2e4d70", accent: "#88e0ff", coat: "#ff9e7d", motif: "kite", blurb: "Friends escape busy schedules for thirty minutes of paper kites and cold lemonade.", chapters: ["Wind Up", "Bright Tail", "Cool Shade", "Clear Sky"] },
  { slug: "wc2-owl-coffee", series: "Night Shift Roasters", sky: "#191529", ground: "#322a52", accent: "#ffd484", coat: "#99c8ff", motif: "tea", blurb: "Quiet owls roast warm caramel beans at two a.m. for bakers, nurses, and night readers.", chapters: ["Dark Roast", "Warm Pour", "First Sip", "Quiet Hour"] },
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
      <title>${esc(s.series)} · Ep. ${vol}: ${esc(chTitle)}</title>
      <rect width="1000" height="1500" fill="${cream}"/>
      ${drawScene(1000, 1500, s, vol * 19)}
      <rect x="52" y="56" width="896" height="${titleLines.length > 1 ? 330 : 265}" rx="12" fill="${ink}" opacity="0.94" stroke="${s.accent}" stroke-width="4"/>
      <text x="88" y="118" fill="${s.accent}" font-size="26" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · WEBCOMIC</text>
      <text x="88" y="206" fill="${cream}" font-size="62" font-family="Georgia, serif" font-weight="700">${titleSvg}</text>
      <text x="88" y="${titleLines.length > 1 ? 344 : 280}" fill="${s.accent}" font-size="31" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">Ep. ${vol}: ${esc(chTitle)}</text>
    </svg>\n`;
    writeFileSync(resolve(dir, "000.svg"), cover, "utf8");
    totalPages++;

    const pageBeats = [
      [`${s.series} — Episode ${vol}`, chTitle],
      ["Everything looked completely normal.", "Right until it didn't."],
      ["Pause for dramatic comedic timing.", s.blurb.slice(0, 46)],
      ["Honestly, that tracks.", "One more panel to wrap it up."],
      [`End of Ep. ${vol}: ${chTitle}`, `More ${s.series} coming up.`],
    ];
    pageBeats.forEach(([l1, l2], pIdx) => {
      const split = pIdx % 2 ? 620 : 750;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
        <title>${esc(s.series)} · Ep. ${vol} · Page ${pIdx + 1}</title>
        <rect width="1000" height="1500" fill="${cream}"/>
        ${drawPanel(s, l1, l2, 36, split, vol * 17 + pIdx * 3)}
        ${drawPanel(s, l2, l1, 56 + split, 1372 - split, vol * 23 + pIdx * 5)}
        <text x="500" y="1474" text-anchor="middle" fill="${ink}" font-size="24" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${pIdx + 1}</text>
      </svg>\n`;
      writeFileSync(resolve(dir, `${String(pIdx + 1).padStart(3, "0")}.svg`), svg, "utf8");
      totalPages++;
    });

    entries.push(`  { id: "orig-${chSlug}", type: "manga", title: ${JSON.stringify(`${s.series} · Ep. ${vol}: ${chTitle}`)}, series: ${JSON.stringify(s.series)}, volume: ${vol}, pages: 6,
    cover: "/originals/${chSlug}/000.svg", blurb: ${JSON.stringify(s.blurb)},
    urls: Array.from({ length: 6 }, (_, i) => \`/originals/${chSlug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 3 },`);
  });
}

writeFileSync(resolve(ROOT, "tools/.webcomics-mega-entries-2.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} original webcomic chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
