// Generates 100 brand-new original Kitsune manga chapters (25 series × 4 chapters,
// cover + 5 illustrated SVG pages each = 600 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "acorn-station", name: "Acorn Station", sky: "#21261b", mid: "#404a34", accent: "#ffe394", coat: "#d97a54", blurb: "A tiny woodland rail platform where squirrels trade autumn nuts for stamped travel tickets.", chs: ["Timber Sign", "Morning Express", "Leaf Signal", "Sunset Stop"] },
  { slug: "birch-observatory", name: "Birch Observatory", sky: "#1c2433", mid: "#354461", accent: "#c7e8ff", coat: "#e69c70", blurb: "Silver bark frames a hilltop brass telescope tuned to quiet midnight meteor showers.", chs: ["First Sight", "Meteor Count", "Cloud Break", "Star Journal"] },
  { slug: "camellia-press", name: "Camellia Press", sky: "#2e1c26", mid: "#593649", accent: "#ffb8cf", coat: "#80d1ba", blurb: "Red flower motifs adorn hand-pulled woodblock prints drying across warm upstairs rafters.", chs: ["Carved Block", "Crimson Ink", "Dry Line", "Folded Folio"] },
  { slug: "dune-lighthouse", name: "Dune Lighthouse", sky: "#2e261a", mid: "#594a32", accent: "#ffdc85", coat: "#7ab8cc", blurb: "Pale coastal grasses whisper below a striped stone beacon guarding sandy tidal shoals.", chs: ["Sea Grass", "Low Beam", "Sand Drift", "Clear Night"] },
  { slug: "elm-bakery", name: "Elm Street Bakery", sky: "#29201c", mid: "#4f3e36", accent: "#ffd08a", coat: "#7ec4b3", blurb: "Warm butter buns cool on open cedar sills while schoolchildren wave every morning.", chs: ["Oven Glow", "Cinnamon Roll", "Window Tray", "Afternoon Tea"] },
  { slug: "flint-quarry", name: "Flint & Lantern", sky: "#1d222b", mid: "#374152", accent: "#ffe099", coat: "#cc8066", blurb: "Miners turned storytellers hang paper lamps inside dry limestone arches for summer concerts.", chs: ["Echo Arch", "Tuning Fork", "Lantern Row", "Encore"] },
  { slug: "gale-ferry", name: "Gale Ferry", sky: "#162633", mid: "#2b4961", accent: "#9ceeff", coat: "#f08c66", blurb: "A sturdy wooden ferry cuts bravely through brisk whitecaps between two cliffside harbors.", chs: ["Harbor Rope", "Crosswind", "Mid Channel", "Safe Berth"] },
  { slug: "hazel-bookshop", name: "Hazel Bookshop", sky: "#26211a", mid: "#4a4033", accent: "#ffe39c", coat: "#82b8d1", blurb: "Floor-to-ceiling ladders lean against shelves packed with illustrated field notes and poems.", chs: ["Rolling Ladder", "Pencil Note", "Tucked Card", "Closing Lamp"] },
  { slug: "ivory-clock", name: "Ivory Clockshop", sky: "#211f2b", mid: "#403c52", accent: "#f5d793", coat: "#78c2ba", blurb: "Dozens of gentle pendulums tick in soft chorus behind a rain-speckled glass storefront.", chs: ["Brass Key", "Quiet Tick", "Spring Tune", "Chime Hour"] },
  { slug: "jasmine-canal", name: "Jasmine Canal", sky: "#182b26", mid: "#2e5248", accent: "#d9ffdb", coat: "#e8a378", blurb: "White blossoms hang over calm water where evening boats carry paper fans and music.", chs: ["Night Scent", "Stone Step", "Oar Ripple", "Canal Bend"] },
  { slug: "kelp-garden", name: "Kelp Garden", sky: "#12262e", mid: "#224a59", accent: "#88ffe0", coat: "#f0a06e", blurb: "Below the timber jetty, clear currents sway tall green ribbons full of tiny silver fish.", chs: ["Clear Glass", "Tide Turn", "Ribbon Forest", "Blue Dusk"] },
  { slug: "larch-bridge", name: "Larch Bridge", sky: "#2b2318", mid: "#54442f", accent: "#ffdf78", coat: "#80a8d9", blurb: "Golden autumn needles drift down through slatted footboards onto the rushing creek below.", chs: ["North Rail", "Gold Drift", "Creek Sound", "South Path"] },
  { slug: "marrow-diner", name: "Marrow Corner Diner", sky: "#261c2e", mid: "#4a3659", accent: "#ffc985", coat: "#7ad6cc", blurb: "A warm tiled counter serves midnight toast, cocoa, and quiet comfort after late trains.", chs: ["Counter Two", "Warm Mug", "Neon Hum", "First Bus"] },
  { slug: "nutmeg-inn", name: "Nutmeg Inn", sky: "#2e1f1c", mid: "#593c36", accent: "#ffd28a", coat: "#7cc4a3", blurb: "Spiced cider simmers in copper pots inside a shingled guesthouse overlooking misty hills.", chs: ["Porch Bell", "Cider Pot", "Quilt Room", "Frost Window"] },
  { slug: "osprey-cliff", name: "Osprey Cliff", sky: "#182538", mid: "#2e476b", accent: "#b8e6ff", coat: "#e68e60", blurb: "High chalk ledges give birdwatchers a quiet perch above crashing surf and drifting clouds.", chs: ["Wind Gust", "White Wing", "Field Sketch", "Low Sun"] },
  { slug: "plum-alley", name: "Plum Blossom Alley", sky: "#2b1c29", mid: "#543650", accent: "#ffc2e0", coat: "#82d4be", blurb: "Early pink petals settle on dark cobblestones outside a row of tiny ceramic studios.", chs: ["Kiln Glow", "Glazed Cup", "Petal Drift", "Quiet Yard"] },
  { slug: "quail-meadow", name: "Quail Meadow", sky: "#1f291c", mid: "#3c4f36", accent: "#f2eb99", coat: "#d98266", blurb: "Tall summer grasses bend in slow waves along a dirt path leading to a wooden windmill.", chs: ["Dirt Track", "Grass Wave", "Shade Tree", "Evening Glow"] },
  { slug: "rowan-library", name: "Rowan Library", sky: "#241d26", mid: "#47394a", accent: "#ffd99c", coat: "#7fb8cc", blurb: "Red berries brighten the doorway of a small parish library rich with folklore and maps.", chs: ["Berry Arch", "Stamp Pad", "Old Atlas", "Lantern Exit"] },
  { slug: "spruce-depot", name: "Spruce Depot", sky: "#172620", mid: "#2c4a3e", accent: "#d4f7a8", coat: "#e69e66", blurb: "Freight wagons stacked with timber pause beneath tall evergreens for morning coffee.", chs: ["Iron Bell", "Steam Cloud", "Pine Bench", "Open Track"] },
  { slug: "tern-harbor", name: "Tern Harbor", sky: "#152636", mid: "#284966", accent: "#a8f0ff", coat: "#f09970", blurb: "White seabirds wheel above painted trawlers returning with full nets in amber light.", chs: ["Dock Post", "Net Mend", "Gull Call", "Dusk Moor"] },
  { slug: "upland-mill", name: "Upland Mill", sky: "#26221c", mid: "#4a4236", accent: "#ffe094", coat: "#85b89e", blurb: "Stone walls hug a tumbling stream where apprentices learn to read water levels by sound.", chs: ["Mill Race", "Water Note", "Timber Gear", "Quiet Pool"] },
  { slug: "vesper-chapel", name: "Vesper Belltower", sky: "#1f1c33", mid: "#3c3663", accent: "#e8c8ff", coat: "#80d6c4", blurb: "Soft bronze bells ring across cobbled roofs every evening when streetlamps blink awake.", chs: ["Bronze Rope", "First Ring", "Roof View", "Night Calm"] },
  { slug: "walnut-studio", name: "Walnut Art Studio", sky: "#291e1a", mid: "#4f3a32", accent: "#ffd98c", coat: "#7eb3d4", blurb: "Sunlit wooden easels hold watercolors of passing ferries, rooftops, and sleeping cats.", chs: ["Brush Jar", "Warm Wash", "Sky Study", "Gallery Wall"] },
  { slug: "xylem-garden", name: "Moss & Xylem", sky: "#182b22", mid: "#2e5241", accent: "#c2ffcf", coat: "#e6a370", blurb: "Tiny terrariums line a cellar window, each enclosing its own miniature fern valley.", chs: ["Glass Jar", "Pebble Bed", "Mist Drop", "Green World"] },
  { slug: "zephyr-pier", name: "Zephyr Pier", sky: "#192638", mid: "#30496b", accent: "#b8e0ff", coat: "#f09470", blurb: "String lights loop gracefully over weathered planks where neighbors gather for ocean breezes.", chs: ["Evening Plank", "Light Loop", "Salt Air", "Last Wave"] },
];

const BEATS = [
  ["A gentle glow warmed the corner table,", "inviting travelers to rest a little longer."],
  ["Soft rain tapped a rhythm on the glass", "while the kettle hummed its familiar tune."],
  ["Between the pages waited a crisp postcard", "drawn in faded indigo and pale gold."],
  ["Footsteps faded down the cobbled walkway", "as evening lamps flickered into view."],
  ["The wind shifted across the open harbor,", "carrying faint chimes from the distant hill."],
  ["Every shelf stood tidy and welcoming,", "packed with stories ready to be discovered."],
  ["Under the archway, a stray cat blinked once", "before leading the way toward the canal."],
  ["Warm steam curled toward the wooden beams", "while outside the twilight turned deep blue."],
  ["One small lantern lit the entire courtyard,", "steady against the quiet night breeze."],
  ["Morning would bring fresh ink and bright skies,", "with another chapter waiting just ahead."],
];

function drawArt(kind, accent, coat, w, h) {
  const cx = w * 0.52, cy = h * 0.51;
  switch (kind % 6) {
    case 0:
      return `<circle cx="${cx}" cy="${cy - 30}" r="88" fill="${accent}" opacity="0.18"/>
        <rect x="${cx - 38}" y="${cy - 76}" width="76" height="98" rx="22" fill="${accent}" stroke="#191a28" stroke-width="5"/>
        <path d="M${cx - 24} ${cy - 76}v-20h48v20M${cx} ${cy + 22}v42" stroke="#191a28" stroke-width="5" fill="none"/>`;
    case 1:
      return `<path d="M${cx - 135} ${cy + 56}Q${cx} ${cy - 105} ${cx + 135} ${cy + 56}" stroke="${accent}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M${cx - 170} ${cy + 58}H${cx + 170}" stroke="#191a28" stroke-width="6" fill="none"/>
        <circle cx="${cx - 58}" cy="${cy - 14}" r="15" fill="${coat}" stroke="#191a28" stroke-width="4"/>
        <circle cx="${cx + 58}" cy="${cy - 14}" r="15" fill="${accent}" stroke="#191a28" stroke-width="4"/>`;
    case 2:
      return `<path d="M${cx - 95} ${cy + 52}V${cy - 44}L${cx} ${cy - 116}L${cx + 95} ${cy - 44}V${cy + 52}Z" fill="${coat}" stroke="#191a28" stroke-width="5"/>
        <rect x="${cx - 34}" y="${cy - 28}" width="68" height="46" rx="6" fill="${accent}" stroke="#191a28" stroke-width="4"/>
        <path d="M${cx - 20} ${cy + 52}V${cy + 18}h40v34" fill="#191a28"/>`;
    case 3:
      return `<circle cx="${cx}" cy="${cy - 16}" r="60" fill="${coat}" stroke="#191a28" stroke-width="5"/>
        <path d="M${cx - 46} ${cy - 50}L${cx - 28} ${cy - 104}L${cx - 4} ${cy - 68}M${cx + 46} ${cy - 50}L${cx + 28} ${cy - 104}L${cx + 4} ${cy - 68}" fill="${coat}" stroke="#191a28" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="${cx - 18}" cy="${cy - 24}" r="6" fill="#191a28"/><circle cx="${cx + 18}" cy="${cy - 24}" r="6" fill="#191a28"/>
        <path d="M${cx - 12} ${cy}Q${cx} ${cy + 12} ${cx + 12} ${cy}" stroke="#191a28" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 4:
      return `<polygon points="${cx},${cy - 96} ${cx + 26},${cy - 28} ${cx + 98},${cy - 24} ${cx + 42},${cy + 20} ${cx + 60},${cy + 90} ${cx},${cy + 50} ${cx - 60},${cy + 90} ${cx - 42},${cy + 20} ${cx - 98},${cy - 24} ${cx - 26},${cy - 28}" fill="${accent}" stroke="#191a28" stroke-width="5"/>
        <circle cx="${cx}" cy="${cy + 2}" r="20" fill="${coat}" stroke="#191a28" stroke-width="4"/>`;
    default:
      return `<rect x="${cx - 88}" y="${cy - 64}" width="176" height="128" rx="10" fill="${accent}" stroke="#191a28" stroke-width="5"/>
        <path d="M${cx} ${cy - 64}V${cy + 64}M${cx - 66} ${cy - 32}h46M${cx - 66} ${cy}h46M${cx + 20} ${cy - 32}h46M${cx + 20} ${cy}h46" stroke="#191a28" stroke-width="4" stroke-linecap="round"/>`;
  }
}

function panel(s, l1, l2, y, h, idx) {
  const stars = Array.from({ length: 14 }, (_, i) => {
    const sx = ((i * 71 + idx * 41) % 860) + 28;
    const sy = ((i * 59 + idx * 29) % Math.max(80, h - 180)) + 24;
    return `<circle cx="${sx}" cy="${sy}" r="${(i % 3) + 1.4}" fill="${s.accent}" opacity="${(0.28 + (i % 4) * 0.16).toFixed(2)}"/>`;
  }).join("");
  return `<svg x="42" y="${y}" width="916" height="${h}" viewBox="0 0 916 ${h}">
    <rect width="916" height="${h}" fill="${idx % 2 ? s.mid : s.sky}"/>
    ${stars}
    <path d="M0 ${h * 0.72}Q260 ${h * 0.54} 520 ${h * 0.75}T916 ${h * 0.62}V${h}H0Z" fill="#121424" opacity="0.58"/>
    ${drawArt(idx, s.accent, s.coat, 916, h)}
    <rect x="24" y="${h - 116}" width="868" height="92" rx="12" fill="#fff7ea" stroke="#191a28" stroke-width="4"/>
    <text x="48" y="${h - 76}" fill="#191a28" font-size="30" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(l1)}</text>
    <text x="48" y="${h - 38}" fill="#191a28" font-size="30" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(l2)}</text>
    <rect x="3" y="3" width="910" height="${h - 6}" rx="4" fill="none" stroke="#191a28" stroke-width="6"/>
  </svg>`;
}

const manifest = [];
let totalChapters = 0;
SERIES.forEach((s, sIdx) => {
  s.chs.forEach((chTitle, cIdx) => {
    const vol = cIdx + 1;
    const slug = `${s.slug}-${vol}`;
    const sub = `0${vol} / ${chTitle}`;
    const dir = new URL(`../public/originals/${slug}/`, import.meta.url);
    mkdirSync(dir, { recursive: true });

    const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky}"/><stop offset="1" stop-color="${s.mid}"/></linearGradient></defs>
      <rect width="1000" height="1500" fill="url(#g)"/>
      <circle cx="500" cy="860" r="300" fill="${s.accent}" opacity="0.16"/>
      ${drawArt(sIdx + cIdx, s.accent, s.coat, 1000, 1500)}
      <rect x="52" y="56" width="896" height="284" rx="16" fill="#161726" stroke="${s.accent}" stroke-width="4"/>
      <text x="96" y="128" fill="${s.accent}" font-size="26" font-family="Trebuchet MS, sans-serif" font-weight="bold" letter-spacing="5">KITSUNE ORIGINALS</text>
      <text x="96" y="222" fill="#fff7ea" font-size="64" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(s.name)}</text>
      <text x="96" y="290" fill="${s.accent}" font-size="34" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(sub)}</text>
      <text x="500" y="1430" text-anchor="middle" fill="#fff7ea" font-size="26" font-family="Trebuchet MS, sans-serif" opacity="0.8">CC BY 4.0 · Kitsune Originals</text>
    </svg>\n`;
    writeFileSync(new URL("000.svg", dir), cover);

    for (let p = 0; p < 5; p++) {
      const [a1, a2] = BEATS[(sIdx + cIdx + p * 2) % BEATS.length];
      const [b1, b2] = BEATS[(sIdx + cIdx + p * 2 + 1) % BEATS.length];
      const split = p % 2 ? 620 : 720;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
        <title>${esc(s.name)} · ${esc(sub)} · Page ${p + 1}</title>
        <rect width="1000" height="1500" fill="#fff7ea"/>
        ${panel(s, a1, a2, 38, split, sIdx + cIdx + p * 2)}
        ${panel(s, b1, b2, 58 + split, 1368 - split, sIdx + cIdx + p * 2 + 1)}
        <text x="500" y="1474" text-anchor="middle" fill="#191a28" font-size="26" font-family="Trebuchet MS, sans-serif" font-weight="bold">${p + 1}</text>
      </svg>\n`;
      writeFileSync(new URL(`${String(p + 1).padStart(3, "0")}.svg`, dir), svg);
    }

    manifest.push(`  { id: "orig-${slug}", type: "manga", title: "${s.name} · ${sub}", series: "${s.name}", volume: ${vol}, pages: 6, cover: "/originals/${slug}/000.svg", blurb: "${s.blurb.replaceAll('"', '\\"')}", urls: Array.from({ length: 6 }, (_, i) => \`/originals/${slug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 4 },`);
    totalChapters++;
  });
});

writeFileSync(new URL("./manga-batch6-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
