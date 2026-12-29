// Generates 35 more original webcomic/manga series × 4 chapters = 140 chapters (840 SVG pages incl. covers).
// Run: node tools/make-webcomics-mega-pack-3.mjs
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
  { slug: "wc3-bagel-bandit", series: "Bagel Bandit", sky: "#261c14", ground: "#4f3828", accent: "#ffd078", coat: "#91bfa8", motif: "tea", blurb: "One fearless neighborhood squirrel plots increasingly elaborate morning raids on the bakery patio.", chapters: ["Sesame Plan", "Window Watch", "Cream Cheese", "Clean Escape"] },
  { slug: "wc3-broom-squad", series: "Broomstick Maintenance", sky: "#1c1529", ground: "#382a52", accent: "#c7a8ff", coat: "#88e6d0", motif: "kite", blurb: "Workplace comedy inside the tiny garage that balances, varnishes, and test-flies crooked brooms.", chapters: ["Wobbly Bristle", "Test Hover", "Safety Tape", "Cleared Fly"] },
  { slug: "wc3-duck-mayor", series: "Mayor Quack", sky: "#142636", ground: "#284c6b", accent: "#ffe670", coat: "#80e6ff", motif: "boat", blurb: "A remarkably confident mallard wins local office on a strict platform of extra pond benches.", chapters: ["Campaign Bread", "Town Hall", "Bench Vote", "Quack Order"] },
  { slug: "wc3-lamp-repair", series: "Bulb & Wire", sky: "#191c29", ground: "#323852", accent: "#ffe084", coat: "#f29478", motif: "lantern", blurb: "Two sleepy roommates attempt calm DIY lamp repairs with zero manuals and huge enthusiasm.", chapters: ["Loose Switch", "Spare Screw", "Bright Spark", "Cozy Glow"] },
  { slug: "wc3-cat-barista", series: "Purr Over Coffee", sky: "#241914", ground: "#4a3328", accent: "#ffb88c", coat: "#88d4e8", motif: "tea", blurb: "A calico barista refuses to make iced drinks before noon and insists every cup gets a tail wag.", chapters: ["Foam Heart", "Grind Time", "Sunny Stool", "Tip Jar"] },
  { slug: "wc3-tiny-pirates", series: "Puddle Buccaneers", sky: "#122430", ground: "#244861", accent: "#88f2e0", coat: "#ff9e7d", motif: "boat", blurb: "Brave cardboard-hatted beetles sail twig rafts across rain puddles hunting dropped pennies.", chapters: ["Set Sail", "Leaf Flag", "Shiny Coin", "Dry Port"] },
  { slug: "wc3-nerd-ghost", series: "Haunted Book Club", sky: "#1a1529", ground: "#342a52", accent: "#b8d4ff", coat: "#ffd478", motif: "book", blurb: "Four polite ghosts argue passionately about plot holes in classic mysteries every Tuesday night.", chapters: ["Page Twelve", "Cold Tea", "Plot Twist", "Next Pick"] },
  { slug: "wc3-pigeon-post", series: "Express Coo", sky: "#162438", ground: "#2c4870", accent: "#88dcff", coat: "#ffd278", motif: "kite", blurb: "Overcaffeinated rooftop pigeons compete fiercely for the city's quickest postcard delivery trophy.", chapters: ["Fast Flap", "Crumb Stop", "Wind Gust", "Gold Medal"] },
  { slug: "wc3-moss-frog", series: "Pond Almanac", sky: "#13261d", ground: "#264d3a", accent: "#a8f2b8", coat: "#f2c57c", motif: "door", blurb: "Gentle four-panel strips documenting quiet mornings, dragonflies, and lilypad real estate.", chapters: ["Morning Dew", "New Leaf", "Bullfrog Call", "Cool Dusk"] },
  { slug: "wc3-robot-chef", series: "Toast Bot 3000", sky: "#19202e", ground: "#32405c", accent: "#80f2e6", coat: "#ff9ec4", motif: "tea", blurb: "An overly literal kitchen robot attempts to master grandma's secret recipe for 'a pinch of love.'", chapters: ["Pinch Error", "Exact Butter", "Warm Slice", "Good Enough"] },
  { slug: "wc3-bear-hike", series: "Trail Snack Bears", sky: "#16241b", ground: "#2d4a36", accent: "#ffe084", coat: "#e89870", motif: "compass", blurb: "Two cheerful bears hike three miles purely to eat sandwiches with a dramatic valley view.", chapters: ["Pack Check", "Steep Hill", "Best View", "Crunch Time"] },
  { slug: "wc3-night-bus", series: "Route Zero", sky: "#111829", ground: "#223052", accent: "#99c8ff", coat: "#ffd478", motif: "clock", blurb: "Deadpan late-night strips starring regulars who never quite sit in the same seat twice.", chapters: ["Back Row", "Rain Pane", "Missed Stop", "Quiet Block"] },
  { slug: "wc3-slime-shop", series: "Gel & Goods", sky: "#152624", ground: "#2a4d48", accent: "#7ff2d6", coat: "#f2a888", motif: "key", blurb: "A friendly translucent slime runs the tidiest potion and trinket counter in the kingdom.", chapters: ["Neat Jar", "Clean Mop", "Fair Price", "Happy Wave"] },
  { slug: "wc3-fox-baker", series: "Brioche Fox", sky: "#261b14", ground: "#4f3628", accent: "#ffc878", coat: "#88d4b8", motif: "tea", blurb: "Fluffy golden pastries meet dry fox humor in a sunlit corner shop near the harbor.", chapters: ["Warm Sheet", "Butter Brush", "Early Bird", "Last Roll"] },
  { slug: "wc3-star-courier", series: "Comet Bicycle", sky: "#0f152b", ground: "#1e2a57", accent: "#a8ccff", coat: "#ff9e88", motif: "star", blurb: "A teenage courier pedals glow-in-the-dark bikes across sleepy moonlit suburbs delivering zines.", chapters: ["Chain Oil", "Blue Street", "Door Slot", "Late Snack"] },
  { slug: "wc3-sock-quest", series: "Quest for Leftie", sky: "#1e1629", ground: "#3d2c52", accent: "#ffb8d4", coat: "#80e6ff", motif: "door", blurb: "One lonely striped sock ventures boldly behind the washing machine to find its missing twin.", chapters: ["Lint Valley", "Button Pass", "Dust Sea", "Warm Basket"] },
  { slug: "wc3-tea-dragon", series: "Oolong & Scales", sky: "#211815", ground: "#42302a", accent: "#ffd480", coat: "#9be0c8", motif: "tea", blurb: "A retired mountain dragon discovers loose-leaf tea is dramatically calmer than hoarding gold.", chapters: ["First Cup", "Warm Claw", "Quiet Hill", "Guest Mat"] },
  { slug: "wc3-pencil-club", series: "Eraser Dust", sky: "#1b1e2e", ground: "#363c5c", accent: "#c7d8ff", coat: "#ffd478", motif: "book", blurb: "Relatable sketchbook humor celebrating crooked hands, fresh markers, and happy accidents.", chapters: ["Blank Page", "Bold Line", "Oops Smudge", "Better Try"] },
  { slug: "wc3-lighthouse-cat", series: "Beam & Whiskers", sky: "#101e30", ground: "#203d61", accent: "#ffe084", coat: "#80d4f2", motif: "lantern", blurb: "A stout tuxedo cat inspects the spiral tower stairs nightly to ensure zero rogue seagulls.", chapters: ["Step Forty", "Lens Nap", "Fog Watch", "Fish Treat"] },
  { slug: "wc3-snail-race", series: "Turbo Garden", sky: "#15241c", ground: "#2a4838", accent: "#a8f2b8", coat: "#f2c57c", motif: "compass", blurb: "High-stakes garden racing where spectators occasionally go inside for lunch mid-lap.", chapters: ["Start Line", "Clover Turn", "Lunch Break", "Photo Finish"] },
  { slug: "wc3-coin-frog", series: "Arcade Tadpole", sky: "#19142b", ground: "#322857", accent: "#ff88c2", coat: "#80f2d6", motif: "clock", blurb: "Small pond amphibians obsessively polish classic pinball flippers after midnight closing.", chapters: ["Tilt Alarm", "Bonus Ball", "High Name", "Quarter Jar"] },
  { slug: "wc3-cloud-post", series: "Stratus Express", sky: "#16263b", ground: "#2c4c75", accent: "#b8e6ff", coat: "#ffd478", motif: "kite", blurb: "Paper airplanes folded by sky clerks ride brisk trade winds straight to rooftop mailboxes.", chapters: ["Sharp Fold", "Updraft", "Roof Catch", "Blue Stamp"] },
  { slug: "wc3-book-mouse", series: "Shelf Mouse", sky: "#211914", ground: "#423228", accent: "#ffd088", coat: "#88c8c8", motif: "book", blurb: "Tiny dormice build cozy reading hammocks between oversized art encyclopedias.", chapters: ["Silk Ribbon", "Tall Spine", "Quiet Turn", "Cozy Nap"] },
  { slug: "wc3-crab-shop", series: "Shell & Sundries", sky: "#12222c", ground: "#244459", accent: "#88e6f2", coat: "#ff9e7d", motif: "boat", blurb: "Sideways-walking shopkeepers stock the brightest tidepool pebbles and smooth sea glass.", chapters: ["Low Tide", "Green Glass", "Fair Swap", "Wave Hello"] },
  { slug: "wc3-owl-tutor", series: "Midnight Homework", sky: "#191529", ground: "#322a52", accent: "#ffd980", coat: "#99c8ff", motif: "lantern", blurb: "Warm desk-lamp comics cheering on weary students fighting heroic battles with flashcards.", chapters: ["Card Stack", "Break Time", "Aha Moment", "Sleep Now"] },
  { slug: "wc3-capy-spa", series: "Capybara Springs", sky: "#15241f", ground: "#2a483e", accent: "#9be8c2", coat: "#f2b888", motif: "tea", blurb: "Unbothered capybaras balance yuzu oranges on their heads while world chaos gently passes by.", chapters: ["Warm Pool", "Citrus Hat", "Calm Blink", "Still Zen"] },
  { slug: "wc3-ferret-tech", series: "Cable Ferrets", sky: "#181c2b", ground: "#303857", accent: "#80f2e0", coat: "#ffd478", motif: "key", blurb: "Two bouncy ferrets crawl behind server racks insisting they totally know which wire is blue.", chapters: ["Loose Plug", "LED Blink", "Beep Boop", "All Green"] },
  { slug: "wc3-panda-tea", series: "Bamboo Steep", sky: "#14241b", ground: "#284836", accent: "#a8f2b8", coat: "#e8d29c", motif: "tea", blurb: "A remarkably patient panda runs a quiet hillside bench offering roasted green tea and naps.", chapters: ["Leaf Drop", "Warm Cup", "Soft Breeze", "Slow Day"] },
  { slug: "wc3-goose-guard", series: "Honk Security", sky: "#182433", ground: "#304866", accent: "#ffe680", coat: "#88d4ff", motif: "door", blurb: "No badge, no snacks, no entry—this park pond goose takes neighborhood watch seriously.", chapters: ["ID Check", "Loud Honk", "Bread Bribe", "All Clear"] },
  { slug: "wc3-puffin-mail", series: "Clifftop Post", sky: "#122130", ground: "#244261", accent: "#99e0ff", coat: "#ff9e78", motif: "kite", blurb: "Bright-beaked puffins deliver salt-sprayed letters between tiny lighthouse cottages.", chapters: ["Wing Dry", "Cliff Nest", "Wax Note", "Calm Sea"] },
  { slug: "wc3-bat-dj", series: "Echo Beats", sky: "#181429", ground: "#302852", accent: "#c799ff", coat: "#80e6ff", motif: "star", blurb: "Hanging upside down in an old belfry, a friendly fruit bat spins soothing night-time beats.", chapters: ["Bass Drop", "Soft Loop", "Echo Fade", "Dawn Rest"] },
  { slug: "wc3-seal-nap", series: "Dockside Loaf", sky: "#12242c", ground: "#244859", accent: "#88e6ff", coat: "#ffd480", motif: "boat", blurb: "Plump harbor seals aggressively compete for the warmest sunlit plank on Pier Four.", chapters: ["Sun Spot", "Flipper Flop", "Big Yawn", "High Tide"] },
  { slug: "wc3-wombat-cafe", series: "Square Toast", sky: "#241b14", ground: "#4a3628", accent: "#ffd080", coat: "#91bfa8", motif: "tea", blurb: "Cozy strips featuring a sturdy wombat baker obsessed with geometrically perfect bread.", chapters: ["Right Angle", "Golden Crust", "Butter Square", "Nice Slice"] },
  { slug: "wc3-lynx-lib", series: "Quiet Stacks", sky: "#1b1826", ground: "#36304d", accent: "#c2d4ff", coat: "#f2c57c", motif: "book", blurb: "Sharp-eared lynx volunteers shelve misplaced novels with breathtaking precision.", chapters: ["Call Number", "High Shelf", "Clean Row", "Book Joy"] },
  { slug: "wc3-fox-cloud", series: "Daydream Fox", sky: "#1c1f33", ground: "#383e66", accent: "#ffe084", coat: "#ff9ec4", motif: "star", blurb: "Soft pastel comics reminding busy humans it is completely okay to watch clouds for five minutes.", chapters: ["Look Up", "Fluffy Whale", "Slow Breath", "Good Pause"] },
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

writeFileSync(resolve(ROOT, "tools/.webcomics-mega-entries-3.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} original webcomic chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
