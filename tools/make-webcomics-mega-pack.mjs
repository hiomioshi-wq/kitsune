// Generates 20 original webcomic/manga series × 4 chapters = 80 chapters (480 SVG pages incl. covers).
// Run: node tools/make-webcomics-mega-pack.mjs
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
  { slug: "wc-coffee-bug", series: "Debug & Espresso", sky: "#181c2b", ground: "#303857", accent: "#7ff2d6", coat: "#ff9e7d", motif: "tea", blurb: "A tiny sleepy desk comic about late-night bugs, triumphant builds, and dangerously strong coffee.", chapters: ["Works on My Machine", "The Missing Semicolon", "Friday Deploy", "Hot Coffee Reboot"] },
  { slug: "wc-cat-roommate", series: "My Roommate Is a Cloud Cat", sky: "#1b2438", ground: "#364870", accent: "#b8e6ff", coat: "#ffd478", motif: "star", blurb: "One fluffy orange tabby floats three inches off the sofa whenever rain hits the balcony window.", chapters: ["Gravity Off", "Sunny Rug Nap", "Keyboard Walk", "Treat Negotiations"] },
  { slug: "wc-mini-dungeon", series: "Pocket Dungeon Help Desk", sky: "#211626", ground: "#422c4d", accent: "#ffbe70", coat: "#88e6c8", motif: "key", blurb: "Adventurers keep dropping cursed spoons and lost shields at the dungeon's surprisingly polite front desk.", chapters: ["Ticket Forty-One", "Lost Torch", "Goblin Breakroom", "Boss Shift Over"] },
  { slug: "wc-plant-dad", series: "Leaf Me Alone", sky: "#14241c", ground: "#284838", accent: "#a8f2b8", coat: "#f2c57c", motif: "door", blurb: "Short vertical strips about overconfident houseplants and the anxious human who waters them too much.", chapters: ["New Sprout", "Too Much Sun", "Dramatic Droop", "Window Triumph"] },
  { slug: "wc-ghost-apartment", series: "Rent Is Haunted", sky: "#181529", ground: "#302a52", accent: "#c7b8ff", coat: "#ffd480", motif: "lantern", blurb: "Two broke roommates split electricity, dishes, and thermostat debates with a Victorian ghost from 1892.", chapters: ["Chilly Hallway", "Wi-Fi Password", "Midnight Toast", "Security Deposit"] },
  { slug: "wc-tiny-bakery", series: "Bun & Butter", sky: "#261c14", ground: "#4f3828", accent: "#ffd078", coat: "#ff9eb8", motif: "tea", blurb: "Four-panel bakery humor following three sleepy apprentices who deeply respect warm sourdough.", chapters: ["Five A.M. Alarm", "Flour Cloud", "Crisp Edge", "Free Crumb"] },
  { slug: "wc-space-cat", series: "Orbital Whiskers", sky: "#0e1529", ground: "#1c2a52", accent: "#88d4ff", coat: "#ff9e88", motif: "star", blurb: "A helmeted calico drifts gently around a tiny tin satellite chasing solar flares like laser dots.", chapters: ["Zero-G Stretch", "Red Dot Alert", "Solar Nap", "Moon Biscuit"] },
  { slug: "wc-frog-post", series: "Lilypad Mail", sky: "#132620", ground: "#264d40", accent: "#99f2c8", coat: "#ffd970", motif: "boat", blurb: "Polite green frogs paddle waterproof leaf-boats across quiet ponds delivering snail-mail invitations.", chapters: ["Wet Envelope", "Pebble Detour", "Lotus Stop", "Rain Parade"] },
  { slug: "wc-library-owl", series: "Overdue Owl", sky: "#1c1824", ground: "#383047", accent: "#ffe088", coat: "#88d4e8", motif: "book", blurb: "A bespectacled barn owl gently reminds townsfolk that the map atlas is fourteen days past due.", chapters: ["Quiet Hoot", "Dusty Stamp", "Late Fine", "Bookmark Clue"] },
  { slug: "wc-trash-panda", series: "Midnight Raccoon Co.", sky: "#161d29", ground: "#2c3a52", accent: "#99e0ff", coat: "#e8a87c", motif: "compass", blurb: "Three tuxedoed backyard bandits run an earnest startup reviewing shiny bottle caps and porch snacks.", chapters: ["Shiny Find", "Porch Review", "Bin Lid", "Snack Audit"] },
  { slug: "wc-pigeon-ceo", series: "Boardroom Pigeons", sky: "#1a2233", ground: "#344466", accent: "#b8d8ff", coat: "#ffd278", motif: "kite", blurb: "Determined city pigeons hold serious quarterly strategy meetings regarding park bench crumb distribution.", chapters: ["Q3 Crumbs", "Bench Merger", "Fountain Pitch", "Lunch Bonus"] },
  { slug: "wc-sleepy-knight", series: "Sir Snooze", sky: "#211c1a", ground: "#423834", accent: "#f2c878", coat: "#91bfa8", motif: "clock", blurb: "A brave knight in polished tin armor who solves dragon disputes with chamomile tea and firm naps.", chapters: ["Early Quest", "Warm Pillow", "Dragon Truce", "Afternoon Rest"] },
  { slug: "wc-rain-duck", series: "Yellow Boot Duck", sky: "#142636", ground: "#284c6b", accent: "#ffe670", coat: "#80e6ff", motif: "boat", blurb: "Cheerful drizzle strips starring a small duck who refuses to take off tiny rubber boots even in July.", chapters: ["Big Puddle", "Splash Score", "Cloud Watch", "Sunny Quack"] },
  { slug: "wc-wifi-wizard", series: "Router Mage", sky: "#17142e", ground: "#2e285c", accent: "#88f2d8", coat: "#c799ff", motif: "key", blurb: "An ancient wizard discovers modern IT support is mostly unplugging glowing boxes for ten seconds.", chapters: ["Blink Red", "Arcane Reboot", "Cable Knot", "Five Bars"] },
  { slug: "wc-dino-barista", series: "Latte Rex", sky: "#1c2419", ground: "#384a32", accent: "#ffd480", coat: "#ff947a", motif: "tea", blurb: "Tiny arms, big heart, and flawless oat-milk foam art at the friendliest café in the Cretaceous.", chapters: ["Foam Leaf", "Tall Cup", "Tiny Apron", "Happy Sip"] },
  { slug: "wc-moss-golem", series: "Gentle Golem", sky: "#15241e", ground: "#2a483c", accent: "#a8f2b8", coat: "#f2c57c", motif: "door", blurb: "A friendly garden boulder wakes up every spring just to help squirrels reach high birdfeeders.", chapters: ["Spring Stretch", "Bird House", "Soft Moss", "Sun Bath"] },
  { slug: "wc-bus-stop", series: "Stop 42", sky: "#1a202e", ground: "#34405c", accent: "#ffd980", coat: "#88d4f2", motif: "clock", blurb: "Deadpan slice-of-life comics set under one glass bus shelter during every kind of questionable weather.", chapters: ["Two Minutes Away", "No Umbrella", "Earbud Tangled", "Wrong Bus"] },
  { slug: "wc-pixel-knight", series: "8-Bit Errands", sky: "#19152b", ground: "#322a57", accent: "#80f2e0", coat: "#ff9ec4", motif: "star", blurb: "Retro game heroes take a quiet weekend off to buy groceries, water turnips, and organize inventory.", chapters: ["Full Bag", "Side Quest", "Save Point", "Cozy Inn"] },
  { slug: "wc-moon-rabbit", series: "Lunar Mochi Co.", sky: "#14162b", ground: "#282c57", accent: "#ffe084", coat: "#ffb8d4", motif: "lantern", blurb: "Up on the quiet side of the moon, two rabbits run a small wooden cart selling warm rice cakes.", chapters: ["Sweet Pound", "Crater Cart", "Star Dust", "Warm Box"] },
  { slug: "wc-paper-fox", series: "Folded Fox", sky: "#211924", ground: "#423247", accent: "#ffb878", coat: "#88e6d8", motif: "book", blurb: "An origami fox hops across messy drawing desks helping tired artists find their lost erasers.", chapters: ["Fresh Crease", "Pencil Bridge", "Lost Eraser", "Clean Page"] },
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
      <title>${esc(s.series)} · Strip ${vol}: ${esc(chTitle)}</title>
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

writeFileSync(resolve(ROOT, "tools/.webcomics-mega-entries.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} original webcomic chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
