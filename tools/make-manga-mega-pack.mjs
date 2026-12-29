// Generates 15 new original manga series × 4 chapters = 60 chapters (360 SVG pages incl. covers).
// Run: node tools/make-manga-mega-pack.mjs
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
  {
    slug: "harbor-paper-boats",
    series: "Harbor of Paper Boats",
    sky: "#182c42", ground: "#2c5070", accent: "#88dcff", coat: "#e8926b", motif: "boat",
    blurb: "At the quiet end of Saltwater Pier, kids fold wishes into waterproof paper boats and follow where the tide delivers them.",
    chapters: [
      ["The Folding Dock", "Before dusk, Hana folds a boat from an old ferry timetable.", "At high tide, the harbor carries a hundred folded lanterns east."],
      ["Blue Ink Cargo", "A rain-soaked letter arrives inside a tiny origami schooner.", "Two friends trace the blue ink stamp back to the old boathouse."],
      ["The Breakwater Bell", "Storm swells push a paper fleet toward the outer granite wall.", "Hana rigs a cedar scoop net to guide every message safely home."],
      ["Morning Tide", "At sunrise the bay lies flat as glass beneath pale gold clouds.", "One small boat returns carrying a folded crane and a warm thank-you."],
    ],
  },
  {
    slug: "neon-ramen-alley",
    slugPrefix: "neon-ramen-alley",
    series: "Neon Ramen Alley",
    sky: "#1a1426", ground: "#36254a", accent: "#ff7aa8", coat: "#ffd26b", motif: "lantern",
    blurb: "Tucked beneath an elevated maglev line, a six-seat ramen counter serves steaming miso bowls to night couriers and wandering drones.",
    chapters: [
      ["Extra Broth at 2 A.M.", "Steam curls straight up into the flickering magenta awning.", "Chef Ren slides a bowl of roasted garlic broth to a soaked cyclist."],
      ["The Quiet Robot", "A delivery bot parks neatly outside with a cracked rain sensor.", "Ren hands it a warm paper cup of sesame oil and tapes the hinge."],
      ["Blackout Noodle Shift", "A grid surge drops the alley into sudden blue emergency light.", "Gas burners roar bright while regulars pass stories across the bar."],
      ["First Train Home", "At 5:10 the elevated train rumbles overhead like distant surf.", "Every stool clears cleanly except one note tucked under a saucer."],
    ],
  },
  {
    slug: "starlight-postal",
    series: "Starlight Postal Service",
    sky: "#0e152e", ground: "#22305c", accent: "#ffe07d", coat: "#7dc7ff", motif: "star",
    blurb: "Aboard a battered jump-skiff, courier Mio delivers handwritten postcards between sleepy orbital stations and mining moons.",
    chapters: [
      ["Postmarked Europa", "A canvas sack clunks onto the airlock deck stamped PRIORITY.", "Mio plots a quiet slingshot around the pale amber ice rings."],
      ["Beacon Nine", "The smallest relay tower in the sector holds one lonely operator.", "Mio brings fresh oranges, two paperbacks, and a laugh over tea."],
      ["Solar Wind Delay", "A bright flare scrambles the beacon charts for six peaceful hours.", "Mio drifts by starlight alone, sorting postcards by constellation."],
      ["Return Stamp", "Every station in the loop hands back a fresh square of painted ink.", "Mio's flight log starts looking like a bright patchwork quilt."],
    ],
  },
  {
    slug: "quiet-swordsmith",
    series: "The Quiet Swordsmith",
    sky: "#241d19", ground: "#4a3b31", accent: "#f2a65a", coat: "#91b0a6", motif: "key",
    blurb: "In a cedar-walled mountain forge, smith Kaito spends his days mending cooking knives, lantern hooks, and rusty village bells.",
    chapters: [
      ["The Cracked Kettle", "An old innkeeper climbs the pine path carrying a split iron pot.", "Kaito lights the charcoal slowly and listens for the metal's hum."],
      ["Bell for the Bridge", "The valley ferry bell lost its clear ring after fifty winters.", "A patient tap of the brass hammer wakes a silver echo across fog."],
      ["Rain on the Anvil", "Monsoon mist pours straight down the stone gutter beside the forge.", "Kaito teaches his young apprentice why patience beats a hot fire."],
      ["Lantern Hooks", "Before the autumn festival, every house gets a fresh iron hanger.", "Orange sparks drift upward like fireflies heading for the stars."],
    ],
  },
  {
    slug: "glasshouse-detective",
    series: "Glasshouse Detective Agency",
    sky: "#14261e", ground: "#284d3c", accent: "#9bf2b8", coat: "#e8d29c", motif: "door",
    blurb: "Inside a Victorian conservatory full of ferns and tea tins, botanist Clara solves harmless town mysteries using pollen and patience.",
    chapters: [
      ["Case of the Vanished Pie", "Only a dusting of rosemary pollen leads from the bakery sill.", "Clara spots tiny paw prints stopping neatly beside the birdbath."],
      ["The Mixed-Up Letters", "Two green envelopes arrived swapped inside the cedar postbox.", "Pressed lavender between the pages reveals which porch belongs to whom."],
      ["Midnight Orchid", "A rare white bloom opens once a year behind the locked glass door.", "The whole block gathers quietly with thermoses to watch it glow."],
      ["The Borrowed Key", "The caretaker's brass ring turns up tucked beneath a warm fern pot.", "A robin had been building a remarkably shiny nest since Tuesday."],
    ],
  },
  {
    slug: "midnight-skate-club",
    series: "Midnight Skate Club",
    sky: "#151c33", ground: "#2c385e", accent: "#7ae2ff", coat: "#ff9b7a", motif: "compass",
    blurb: "After the park lamps dim to soft amber, a crew of late-shift friends meets at the smooth concrete plaza by the river.",
    chapters: [
      ["Empty Plaza", "Wheels whisper cleanly over concrete still warm from the afternoon.", "Three friends share a thermos of iced barley tea by the rail."],
      ["The New Deck", "A shy baker's apprentice arrives carrying a scuffed maple board.", "By midnight she lands her first clean roll down the river bank."],
      ["Bridge Lights", "Fog rises off the water and wraps the suspension cables in halo glow.", "Everyone races the slow ferry whistle from pier to fountain."],
      ["Rain Check", "A sudden summer shower sends the crew diving under the awning.", "They pass a sketchbook around, mapping next weekend's route."],
    ],
  },
  {
    slug: "foxfire-onsen",
    series: "Foxfire Onsen",
    sky: "#24172b", ground: "#472c54", accent: "#ffc270", coat: "#e06d53", motif: "lantern",
    blurb: "Steam rises from a cedar bathhouse hidden in bamboo mist, where tired travelers and polite mountain spirits soak away the week.",
    chapters: [
      ["Bamboo Gate", "Red paper lanterns sway gently along the damp stone stairs.", "A sleepy badger bows low and trades two towels for a warm smile."],
      ["Cedar Steam", "Snow dusts the rim of the hot pool while pine needles float past.", "Two rival fox couriers call a truce over salted edamame."],
      ["The Quiet Courtyard", "A tiny ghost sweeps fallen maple leaves into neat golden spirals.", "The innkeeper sets a bowl of sweet rice cakes beside the broom."],
      ["Lantern Dawn", "First light slips through the bamboo slats in cool silver ribbons.", "Every guest departs feeling two inches lighter than they arrived."],
    ],
  },
  {
    slug: "rooftop-astronomy",
    series: "Rooftop Astronomy Guild",
    sky: "#0d1329", ground: "#212e57", accent: "#a8c8ff", coat: "#ffd278", motif: "star",
    blurb: "Armed with one dusty brass telescope and a box of hot cocoa packets, four club members chart meteor showers above city glare.",
    chapters: [
      ["Dusty Tripod", "The storage locker key sticks until somebody offers a polite tap.", "Up on the roof, the moon clears the water tower right on cue."],
      ["First Ringed Planet", "Four pairs of eyes take turns squinting through the cold eyepiece.", "Nobody speaks for a full minute except to breathe out steam."],
      ["Cloud Bank Alert", "High haze drifts east just before the Perseid peak hour.", "The guild flips open star atlases and invents ten silly myths."],
      ["Clear Horizon", "At two a.m. a brisk wind sweeps the sky crystal bright.", "Three green meteors cross the zenith before the notebooks close."],
    ],
  },
  {
    slug: "rust-belt-mecha",
    series: "Rust Belt Mecha Repair",
    sky: "#211c1a", ground: "#453a35", accent: "#ffad66", coat: "#7ab5c4", motif: "clock",
    blurb: "Out in Bay Six of an old harbor shipyard, mechanic Tessa patches up gentle agricultural loaders and retired sea-wall walkers.",
    chapters: [
      ["Squeaky Knee Joint", "Unit 14 limps into the gravel yard hauling two crates of apples.", "Tessa grabs her wrench, a rag, and a fresh tin of lithium grease."],
      ["Paint Job", "The town library asks for a cheerful coat of pale blue on Loader Seven.", "Kids sign their names along the bumper in bright waterproof chalk."],
      ["Storm Duty", "High tide rattles the steel shutters before the repair finishes.", "Two old walkers brace the seawall planks until the gale blows past."],
      ["Sunday Wash", "Soap suds glint bright in afternoon sun across riveted shoulders.", "Tessa turns up the garage radio and calls it a good week."],
    ],
  },
  {
    slug: "baker-hollow-hill",
    series: "The Baker of Hollow Hill",
    sky: "#261d17", ground: "#4f3b2e", accent: "#ffcf7d", coat: "#d49a6a", motif: "tea",
    blurb: "Built straight into a mossy hillside, a brick oven warms travelers from dawn till dusk with rosemary sourdough and spiced pear tarts.",
    chapters: [
      ["Four A.M. Starter", "Wood smoke threads straight through the frost toward pale stars.", "Theo scores each round loaf with a neat wheat leaf pattern."],
      ["The Lost Hiker", "A muddy boot stops at the Dutch door smelling rain and yeast.", "A thick heel of buttered rye fixes almost any bad afternoon."],
      ["Cinnamon Festival", "The village borrows three folding tables for the orchard harvest.", "Every tray empties before the brass band finishes its second march."],
      ["Cooling Racks", "Evening cools the stone floor while the last embers pulse soft gold.", "Theo sets one spare tart on the windowsill for the barn owl."],
    ],
  },
  {
    slug: "sunken-metro-lines",
    series: "Sunken Metro Lines",
    sky: "#101f29", ground: "#1f3d4f", accent: "#6be8e0", coat: "#f2a47c", motif: "door",
    blurb: "Beneath a flooded coastal city, diving archivists ride pressurized glass trams to map mosaics and posters from a century ago.",
    chapters: [
      ["Station Four", "Blue water presses calm against the thick arched viewport.", "Nadia brushes silt from an emerald tile sign reading HARBOR PARK."],
      ["Glass Tram", "Twin headlamps reveal schools of tiny silver fish circling turnstiles.", "The old departure board still reflects bright flashes of sun."],
      ["The Mosaic Hall", "Halfway down the concourse glows a mural of cranes over pine trees.", "Nadia sketches every curve carefully in her waterproof pad."],
      ["Surface Air", "Back at the dock, gulls wheel loud above dry warm concrete.", "She pins the fresh mosaic drawing beside the archive window."],
    ],
  },
  {
    slug: "petal-and-ink",
    series: "Petal & Ink Parlor",
    sky: "#1f1624", ground: "#3d2a47", accent: "#f29ec4", coat: "#a8e6cf", motif: "star",
    blurb: "Above a quiet flower shop, artist Saki draws delicate temporary ink charms that carry the courage people need for a single week.",
    chapters: [
      ["Pressed Camellia", "Sunlight drifts through lace curtains onto neat bottles of rose ink.", "A nervous violinist asks for a small steady wave along her wrist."],
      ["The Swallow Stamp", "A traveler heading north picks a tiny blue bird beside her thumb.", "Safe landings stay stitched gently into the ink until spring."],
      ["Lantern Moth", "Late shift brings a baker who just wants better sleep on Sundays.", "Two quiet wings appear in soft indigo beside a crescent moon."],
      ["Fresh Petals", "Every Friday Saki swaps the vase flowers and cleans her fine brushes.", "Good stories keep walking out the door onto rainy sidewalks."],
    ],
  },
  {
    slug: "cloud-caravan",
    series: "Drifting Cloud Caravan",
    sky: "#1c2d4a", ground: "#3b5882", accent: "#ffe18f", coat: "#e8846b", motif: "kite",
    blurb: "Linked silk airships ride steady trade winds between floating cliff towns, trading tea leaves, spices, and folded maps.",
    chapters: [
      ["Cast Off at Dawn", "Brass anchor chains rattle free into pink morning mist.", "Captain Eli trims the mainsail and pours hot ginger tea for all."],
      ["The Spice Ridge", "A sunlit dock smells sharply of cardamom, cedar, and sea salt.", "Merchant crews trade tin lamps for bright bolts of woven cloth."],
      ["Crosswind Gap", "Tall cumulus towers shimmer like white castles to starboard.", "Steady ropes and calm whistles carry every barge neatly through."],
      ["Lantern Harbor", "Night docks hang hundreds of paper orbs over warm timber piers.", "Eli logs another safe crossing before turning in with a book."],
    ],
  },
  {
    slug: "tape-deck-travelers",
    series: "Tape Deck Time Travelers",
    sky: "#1a1830", ground: "#342e5c", accent: "#88f2d8", coat: "#ff9ec4", motif: "clock",
    blurb: "Two college radio DJs discover a dusty mixtape that lets them visit quiet rainy afternoons from the exact song playing on Side A.",
    chapters: [
      ["Side A, Track One", "Chrome reels hiss softly before a warm synthesizer chord opens.", "The dorm window shifts from winter snow to a bright 1994 porch."],
      ["Borrowed Sunshine", "They sit quietly on a curb eating melting lemon popsicles.", "Nobody tries to change anything—just listen to the summer wind."],
      ["Rewind Button", "A gentle pencil turn pulls them straight back before dinner.", "The cassette case still smells faintly of cut grass and pine."],
      ["Side B", "Three blank tracks sit neatly labeled FOR NEXT WEEK.", "They leave a note inside the sleeve: bring extra quarters."],
    ],
  },
  {
    slug: "last-lighthouse-keeper",
    series: "The Last Lighthouse Keeper",
    sky: "#121e2e", ground: "#263c59", accent: "#ffe28a", coat: "#d97762", motif: "lantern",
    blurb: "On a granite point shaped like a sleeping whale, young keeper Bram maintains an automated lens—and the stories left in its logbook.",
    chapters: [
      ["One Hundred Steps", "The spiral iron stair hums softly whenever ocean wind turns north.", "Bram wipes salt mist clean off the curved Fresnel glass."],
      ["The Old Logbook", "Every page from 1912 holds careful sketches of passing gulls.", "One margin note marks a secret cove of smooth green sea glass."],
      ["Fog Bank Signal", "Thick white air erases the horizon before four in the afternoon.", "The bright sweeping beam turns mist into a spinning silver wheel."],
      ["Clear Morning", "Three fishing boats wave orange flags as they pass the point.", "Bram sets the kettle on and writes a fresh line in the ledger."],
    ],
  },
];

function drawScene(w, h, s, seed) {
  const ink = "#171929";
  const cream = "#fff8eb";
  const a = s.accent;
  const g = s.ground;
  const c = s.coat;
  const motifs = {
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
    const x = ((i * 211 + seed * 53) % (w - 40)) + 20;
    const y = ((i * 97 + seed * 41) % Math.floor(h * 0.48)) + 16;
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
  s.chapters.forEach(([chTitle, beatA, beatB], idx) => {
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
      ${drawScene(1000, 1500, s, vol * 13)}
      <rect x="52" y="56" width="896" height="${titleLines.length > 1 ? 330 : 265}" rx="12" fill="${ink}" opacity="0.94" stroke="${s.accent}" stroke-width="4"/>
      <text x="88" y="118" fill="${s.accent}" font-size="26" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · MANGA</text>
      <text x="88" y="206" fill="${cream}" font-size="62" font-family="Georgia, serif" font-weight="700">${titleSvg}</text>
      <text x="88" y="${titleLines.length > 1 ? 344 : 280}" fill="${s.accent}" font-size="31" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">Ch. ${vol}: ${esc(chTitle)}</text>
    </svg>\n`;
    writeFileSync(resolve(dir, "000.svg"), cover, "utf8");
    totalPages++;

    const pageBeats = [
      [beatA, beatB],
      ["The light shifts gently along the wall.", `Chapter ${vol} unfolds under a calm sky.`],
      ["Every small kindness leaves a quiet trail.", beatA],
      [beatB, "Nobody forgets the warmth of a good pause."],
      ["Night folds softly over the last panel.", `To be continued in ${s.series}.`],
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

writeFileSync(resolve(ROOT, "tools/.manga-mega-entries.txt"), entries.join("\n") + "\n", "utf8");
console.log(`Generated ${entries.length} manga chapters across ${SERIES_DEFS.length} series (${totalPages} SVG files).`);
