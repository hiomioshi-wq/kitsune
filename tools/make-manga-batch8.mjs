// Generates 120 brand-new original Kitsune manga chapters (30 series × 4 chapters,
// cover + 5 illustrated SVG pages each = 720 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "alder-station", name: "Alder Station", sky: "#1a2621", mid: "#314a40", accent: "#ffe39c", coat: "#d97a54", blurb: "Quiet morning commuters share warm thermoses beneath tall alder trees beside track one.", chs: ["First Light", "Green Bench", "Steam Drift", "Evening Run"] },
  { slug: "bramble-post", name: "Bramble Post", sky: "#261c2e", mid: "#4a3659", accent: "#f2c68f", coat: "#7fc9b0", blurb: "Blackberry hedges hug a stone mailbox where rural letters pick up faint woodland magic.", chs: ["Red Flag", "Ink Seal", "Lane Bend", "Reply Mail"] },
  { slug: "cedar-bell", name: "Cedar Belltower", sky: "#1c2433", mid: "#354461", accent: "#ffd488", coat: "#85b8d9", blurb: "Carved cedar beams hold bronze bells tuned to signal calm dusk across the hillside.", chs: ["Rope Pull", "First Chime", "Mist Echo", "Night Watch"] },
  { slug: "dahlia-glass", name: "Dahlia Glasshouse", sky: "#2e1c26", mid: "#593649", accent: "#ffb8d1", coat: "#80d1ba", blurb: "Bright autumn blooms glow inside steamy curved panes overlooking a sleepy botanical park.", chs: ["Warm Mist", "Crimson Bed", "Rain Roof", "Late Bloom"] },
  { slug: "estuary-ferry", name: "Estuary Ferry", sky: "#152636", mid: "#284966", accent: "#a3ebff", coat: "#f0996e", blurb: "A flat wooden boat glides across mirror-calm brackish water between reed-lined banks.", chs: ["Slack Tide", "Reed Edge", "Crossing Bell", "Amber Dock"] },
  { slug: "fennel-bakery", name: "Fennel Bakery", sky: "#2e201a", mid: "#593e32", accent: "#ffd285", coat: "#7ec4b3", blurb: "Aromatic flatbreads cool on wicker racks while neighborhood cats nap beside the warm stone wall.", chs: ["Oven Heat", "Seed Crust", "Window Rack", "Warm Share"] },
  { slug: "garnet-alley", name: "Garnet Alley", sky: "#2e1a1f", mid: "#59323c", accent: "#ffcca3", coat: "#80b8c9", blurb: "Tiny lantern-lit workshops line a curved cobbled lane crafting beads, fans, and paper lamps.", chs: ["Bead Tray", "Red Glow", "Workshop Door", "Dusk Walk"] },
  { slug: "hemlock-inn", name: "Hemlock Inn", sky: "#172621", mid: "#2c4a40", accent: "#d4f7b0", coat: "#e69e66", blurb: "Timber eaves shield travelers from mountain drizzle while hearth soup simmers below.", chs: ["Dry Porch", "Hearth Bench", "Night Wind", "Ridge Dawn"] },
  { slug: "indigo-pier", name: "Indigo Pier", sky: "#161e36", mid: "#2a3966", accent: "#a8d8ff", coat: "#e68e6b", blurb: "Deep blue evening waves lap against mossy pilings under a single warm harbor lamp.", chs: ["Blue Hour", "Lamp Glow", "Quiet Rope", "Star Tide"] },
  { slug: "jonquil-lane", name: "Jonquil Lane", sky: "#2b261a", mid: "#544a33", accent: "#fff088", coat: "#9980cc", blurb: "Cheerful yellow spring borders guide cyclists down a peaceful stone-paved shortcut.", chs: ["Spring Bend", "Yellow Row", "Bell Ring", "Open Gate"] },
  { slug: "kingfisher-dock", name: "Kingfisher Dock", sky: "#152b2e", mid: "#285259", accent: "#88ffe0", coat: "#f08c54", blurb: "Iridescent birds flash past a quiet wooden jetty where artists sketch morning ripples.", chs: ["Blue Flash", "Sketchbook", "Calm Pool", "Golden Mist"] },
  { slug: "lichen-bridge", name: "Lichen Bridge", sky: "#1d2621", mid: "#384a40", accent: "#d9f5a8", coat: "#c98266", blurb: "Pale green moss coats ancient footbridge stones leading straight into whispering pines.", chs: ["Moss Rail", "Creek Song", "Far Arch", "Pine Trail"] },
  { slug: "marigold-cafe", name: "Marigold Teahouse", sky: "#2e1f18", mid: "#593c2e", accent: "#ffcf66", coat: "#7bc4c4", blurb: "Bright paper curtains swing softly above wooden stools serving spiced milk tea and cake.", chs: ["Open Sign", "Sweet Steam", "Sunny Stool", "Afternoon"] },
  { slug: "nautilus-shop", name: "Nautilus Curios", sky: "#182436", mid: "#2e4566", accent: "#b8f0ff", coat: "#e69c70", blurb: "Shells, brass compasses, and glass floats fill oak cabinets smelling faintly of salt air.", chs: ["Spiral Shell", "Brass Glass", "Dusty Chart", "Sea Tale"] },
  { slug: "oleander-court", name: "Oleander Courtyard", sky: "#2b1c26", mid: "#54364a", accent: "#ffc2d9", coat: "#82d4be", blurb: "Pink blossoms frame a shaded fountain where afternoon readers trade well-worn paperbacks.", chs: ["Fountain Drop", "Cool Tile", "Swapped Book", "Soft Dusk"] },
  { slug: "persimmon-hill", name: "Persimmon Hill", sky: "#2e1c1a", mid: "#593632", accent: "#ffaa66", coat: "#7ab8d4", blurb: "Bright orange fruit dots bare orchard branches above tidy tiled village rooftops.", chs: ["Harvest Pole", "Sweet Slice", "Roof View", "Autumn Wind"] },
  { slug: "quarry-garden", name: "Quarry Garden", sky: "#1d242b", mid: "#374552", accent: "#ffe39c", coat: "#85c9a3", blurb: "Steep limestone cliffs shelter a sunken pond ringed with ferns and quiet wooden benches.", chs: ["Step Down", "Still Water", "Cliff Shade", "High Sky"] },
  { slug: "redwood-library", name: "Redwood Library", sky: "#261b1a", mid: "#4a3533", accent: "#ffd28a", coat: "#7fb8c4", blurb: "Towering bark walls surround cozy reading nooks warmed by amber pendant lamps.", chs: ["Tall Door", "Cedar Desk", "Quiet Loft", "Evening Bell"] },
  { slug: "saffron-ferry", name: "Saffron Ferry", sky: "#2e2218", mid: "#59422e", accent: "#ffe078", coat: "#80a8d4", blurb: "Gold-trimmed canvas awnings shade passengers drifting lazily across the wide sunset river.", chs: ["Ticket Punch", "River Breeze", "Gold Wake", "Far Shore"] },
  { slug: "teasel-meadow", name: "Teasel Meadow", sky: "#1f291c", mid: "#3c4f36", accent: "#f2eb9c", coat: "#d98266", blurb: "Narrow footpaths wind between tall sunlit wildflowers toward a hilltop timber barn.", chs: ["Morning Dew", "Path Fork", "Barn Shade", "Low Sun"] },
  { slug: "umbra-press", name: "Umbra Printshop", sky: "#1f1c26", mid: "#3c364a", accent: "#ffd99c", coat: "#7ad6c4", blurb: "Heavy iron rollers lay crisp ink onto cream cotton sheets for local poets and artists.", chs: ["Type Case", "Ink Roll", "First Proof", "Dry Rack"] },
  { slug: "valerian-inn", name: "Valerian Inn", sky: "#241d33", mid: "#453863", accent: "#e0c2ff", coat: "#82d4b0", blurb: "Herbal tea steams beside candlelit windows while weary travelers share trail stories.", chs: ["Lantern Door", "Warm Kettle", "Song Circle", "Deep Rest"] },
  { slug: "wattle-market", name: "Wattle Lane Market", sky: "#29231a", mid: "#4f4332", accent: "#ffe67a", coat: "#85b89e", blurb: "Golden flower stalls brighten a weekend alleyway packed with baked goods and pottery.", chs: ["Morning Crate", "Gold Bloom", "Clay Bowl", "Last Call"] },
  { slug: "xeric-terrace", name: "Sunstone Terrace", sky: "#2e211b", mid: "#594034", accent: "#ffd68a", coat: "#78c2ba", blurb: "Terracotta pots line warm stone walls overlooking terraced valleys glowing in dusk light.", chs: ["Clay Pot", "Warm Wall", "Valley View", "Star Rise"] },
  { slug: "yeoman-dock", name: "Timber Harbor", sky: "#172633", mid: "#2c4961", accent: "#a8e6ff", coat: "#e69466", blurb: "Sturdy wooden piers guide working sailboats safely home before evening clouds roll in.", chs: ["Tie Post", "Sail Fold", "Lantern Lit", "Calm Bay"] },
  { slug: "zest-bakery", name: "Citrus Corner Bakery", sky: "#2e2318", mid: "#59442e", accent: "#ffea7a", coat: "#7fd4c1", blurb: "Candied lemon peels and warm glazed rolls fill a bright tiled storefront by the tram stop.", chs: ["Early Oven", "Citrus Glaze", "Paper Box", "Tram Bell"] },
  { slug: "amber-observatory", name: "Amber Star House", sky: "#1b1c36", mid: "#333669", accent: "#ffd685", coat: "#e085a8", blurb: "Warm glowing domes open silently to clear autumn skies full of drifting constellations.", chs: ["Dome Crank", "First Arc", "Quiet Note", "Midnight"] },
  { slug: "cobalt-garden", name: "Cobalt Courtyard", sky: "#162138", mid: "#2a3e6b", accent: "#a8e0ff", coat: "#f0996e", blurb: "Blue glazed planters mirror passing clouds beside a tranquil stone-lined garden walk.", chs: ["Glaze Pot", "Rain Drop", "Shade Bench", "Clear Dusk"] },
  { slug: "linden-ferry", name: "Linden Crossing", sky: "#182b24", mid: "#2e5244", accent: "#c7ffd9", coat: "#e69c70", blurb: "Fragrant summer leaves overhang a gentle river crossing used by bakers and bicyclists.", chs: ["River Bell", "Leaf Shade", "Slow Drift", "Home Bank"] },
  { slug: "silver-lantern", name: "Silver Lantern Hall", sky: "#1f2033", mid: "#3c3e61", accent: "#e8efff", coat: "#d9946c", blurb: "An old civic reading room opens late every winter evening under shimmering glass lamps.", chs: ["Brass Door", "Lamp Switch", "Warm Page", "Snow Exit"] },
];

const BEATS = [
  ["A soft chime echoed across the wooden room,", "welcoming visitors out of the cool dusk."],
  ["Pinned beside the doorway was a fresh map", "drawn in clean blue ink and golden pencil."],
  ["They paused to watch the lantern glow", "reflected softly in the calm harbor water."],
  ["Warm steam curled gently above two teacups", "while quiet laughter drifted from the hall."],
  ["Every shelf stood neatly stacked with volumes,", "waiting patiently for a curious reader."],
  ["Outside the glass, evening clouds drifted apart", "revealing bright stars over the ridge line."],
  ["A stray cat curled calmly on the warm sill,", "listening to the slow tick of the clock."],
  ["Folded neatly inside the cover was a note:", "remember to pause and enjoy the view."],
  ["The harbor bell rang once across the mist,", "steady and comforting against the night."],
  ["By morning, a fresh breeze swept the street—", "and another chapter was ready to begin."],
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
    const sx = ((i * 67 + idx * 43) % 860) + 28;
    const sy = ((i * 53 + idx * 31) % Math.max(80, h - 180)) + 24;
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

writeFileSync(new URL("./manga-batch8-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
