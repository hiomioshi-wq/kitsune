// Generates 60 brand-new original Kitsune manga chapters (20 series × 3 chapters,
// cover + 5 illustrated SVG pages each = 360 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "cedar-observatory", name: "Cedar Observatory", sky: "#182438", mid: "#2d4366", accent: "#f7d488", coat: "#d97a54", blurb: "High in the cedar ridge, an apprentice maps drifting constellations that visit only after rain.", chs: ["The Brass Lens", "Clouds at Noon", "Starlight Ledger"] },
  { slug: "harbor-bakery", name: "Harbor Bakery", sky: "#2e202c", mid: "#52384d", accent: "#ffd29d", coat: "#7ec4b8", blurb: "Every sunrise before the ferries dock, warm cardamom loaves guide fishing boats through the fog.", chs: ["First Rise", "The Salt Recipe", "Loaf for the Lighthouse"] },
  { slug: "paper-ferry", name: "Paper Ferry", sky: "#172d3b", mid: "#2c5069", accent: "#9be7ff", coat: "#e68e6b", blurb: "A folding-boat ferryman carries letters and tiny wishes across the silver estuary.", chs: ["Origami Keel", "Tide Schedule", "The Last Crossing"] },
  { slug: "raindrop-pharmacy", name: "Raindrop Pharmacy", sky: "#1b2e29", mid: "#31544a", accent: "#b8f2b8", coat: "#e0b06e", blurb: "Glass vials behind an oak counter hold calm thunder, warm tea scent, and forgotten lullabies.", chs: ["Bottle Number Nine", "Mist Prescription", "Closing Bell"] },
  { slug: "cobalt-tram", name: "Cobalt Tram", sky: "#16213d", mid: "#283c6e", accent: "#a8d8ff", coat: "#f08a6c", blurb: "Line 04 climbs through quiet hills where every stop reveals a different season.", chs: ["End of the Wire", "Autumn Ticket", "Midnight Depot"] },
  { slug: "fox-and-compass", name: "Fox & Compass", sky: "#2b2024", mid: "#543b42", accent: "#ffbe7b", coat: "#e06d44", blurb: "A brass compass that never points north leads a young fox courier to places people miss most.", chs: ["True South", "Bridge of Lanterns", "The Second Needle"] },
  { slug: "indigo-bindery", name: "Indigo Bindery", sky: "#1b1d36", mid: "#323663", accent: "#d1b3ff", coat: "#6ec4b0", blurb: "Hand-sewn spines dyed in midnight indigo keep their readers' favorite memories warm.", chs: ["Thread & Bone", "Missing Colophon", "Blue Edge"] },
  { slug: "amber-conservatory", name: "Amber Conservatory", sky: "#2b2419", mid: "#544530", accent: "#ffe08c", coat: "#7ab88f", blurb: "Under curved glass roofs, rare night-blooming orchids sing when the wind shifts east.", chs: ["Glasshouse Key", "Pollen Chorus", "Winter Bloom"] },
  { slug: "river-postal", name: "River Postal", sky: "#152933", mid: "#284d5e", accent: "#94f0d8", coat: "#e69a5c", blurb: "A reed boat delivers floating postcards to houseboats moored along the slow canal.", chs: ["Wax Seal", "Floodgate Delay", "Upstream Reply"] },
  { slug: "copper-planetarium", name: "Copper Planetarium", sky: "#1d1a30", mid: "#38325c", accent: "#f5c77e", coat: "#b87058", blurb: "Projecting ancient skies onto a dome of hammered copper wakes stories older than the town.", chs: ["Southern Cross", "Eclipsed Lantern", "Projector Song"] },
  { slug: "wisteria-station", name: "Wisteria Station", sky: "#291e38", mid: "#4d386b", accent: "#e8baff", coat: "#7ad1b5", blurb: "Purple vines drape a rural platform where trains arrive five minutes ahead of memory.", chs: ["Platform B", "Dropped Umbrella", "Purple Dusk"] },
  { slug: "driftwood-radio", name: "Driftwood Radio", sky: "#162a30", mid: "#294d57", accent: "#ffd68a", coat: "#d97566", blurb: "A cliffside tower built from sea-smoothed beams broadcasts quiet music to night fishermen.", chs: ["Frequency 88", "Static & Salt", "Dawn Sign-Off"] },
  { slug: "mint-umbrella", name: "Mint Umbrella", sky: "#192d2e", mid: "#2f5457", accent: "#a3f7e1", coat: "#f2b06d", blurb: "An emerald umbrella left on a park bench refuses to close until its owner finds a dry path.", chs: ["June Shower", "Sidewalk River", "Clear Sky"] },
  { slug: "porcelain-owl", name: "Porcelain Owl", sky: "#222436", mid: "#404466", accent: "#fff0b3", coat: "#7aa8d9", blurb: "Perched above a watchmaker's shelf, a painted owl blinks once whenever a promise is kept.", chs: ["Midnight Chime", "Cracked Feather", "Morning Perch"] },
  { slug: "saffron-kitchen", name: "Saffron Kitchen", sky: "#33211a", mid: "#613e31", accent: "#ffd470", coat: "#d95d4c", blurb: "A hillside noodle stall cooks comfort dishes inspired by letters travelers leave on the bar.", chs: ["Cardamom Steam", "Rainy Broth", "Second Serving"] },
  { slug: "silver-kite", name: "Silver Kite", sky: "#1c2a3d", mid: "#344f73", accent: "#d4ecff", coat: "#f08c6e", blurb: "Every spring festival, kites carry chalk-drawn maps above the terraced rice fields.", chs: ["First Gust", "Tangled String", "Above the Mist"] },
  { slug: "moss-clocktower", name: "Moss Clocktower", sky: "#1a2b20", mid: "#31523d", accent: "#d4f29e", coat: "#c9965d", blurb: "Inside a leafy stone tower, tiny gears tick in harmony with the forest canopy.", chs: ["Green Pendulum", "Stopped Hour", "Sunbeam Gear"] },
  { slug: "coral-lighthouse", name: "Coral Lighthouse", sky: "#172536", mid: "#2b4666", accent: "#ffa694", coat: "#7fe0d8", blurb: "Pink plaster walls glow bright against storm clouds as two keepers polish the rotating prism.", chs: ["Storm Watch", "Beacon Oil", "Calm Water"] },
  { slug: "velvet-attic", name: "Velvet Attic", sky: "#261c2e", mid: "#4a3659", accent: "#f5cf93", coat: "#998ce6", blurb: "Up a narrow wooden stair sits a trunk of velvet cloaks stitched with maps of dream towns.", chs: ["Dusty Trunk", "Starlit Hem", "Rooftop Window"] },
  { slug: "pebble-courtyard", name: "Pebble Courtyard", sky: "#21292c", mid: "#3e4e54", accent: "#ffd98c", coat: "#82c2a3", blurb: "Between two quiet bookshops, a stone garden changes its pattern with every passing visitor.", chs: ["Raked Sand", "Moss Stone", "Evening Tea"] },
];

const BEATS = [
  ["The first lantern flickered at dusk,", "casting long shadows over the stone path."],
  ["A folded note rested on the wooden sill,", "addressed in neat, careful brushstrokes."],
  ["They stepped outside into the cool air,", "listening to the quiet hum of the town."],
  ["Something bright flashed near the bridge—", "small enough to cup in both hands."],
  ["Old maps told only half the story.", "The real shortcut curved behind the pines."],
  ["Warm steam curled up from the teacup", "while distant bells counted the hour."],
  ["Across the courtyard, a window opened.", "A familiar voice called them inside."],
  ["Every detail waited right where it belonged,", "patient beneath the evening stars."],
  ["With one deep breath, they turned the key.", "A soft golden glow answered back."],
  ["By dawn, the path looked brand new—", "and another journey was already calling."],
];

function drawArt(kind, accent, coat, w, h) {
  const cx = w * 0.52, cy = h * 0.51;
  switch (kind % 5) {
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
    default:
      return `<polygon points="${cx},${cy - 96} ${cx + 26},${cy - 28} ${cx + 98},${cy - 24} ${cx + 42},${cy + 20} ${cx + 60},${cy + 90} ${cx},${cy + 50} ${cx - 60},${cy + 90} ${cx - 42},${cy + 20} ${cx - 98},${cy - 24} ${cx - 26},${cy - 28}" fill="${accent}" stroke="#191a28" stroke-width="5"/>
        <circle cx="${cx}" cy="${cy + 2}" r="20" fill="${coat}" stroke="#191a28" stroke-width="4"/>`;
  }
}

function panel(s, l1, l2, y, h, idx) {
  const stars = Array.from({ length: 14 }, (_, i) => {
    const sx = ((i * 83 + idx * 41) % 860) + 28;
    const sy = ((i * 59 + idx * 31) % Math.max(80, h - 180)) + 24;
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
      <text x="96" y="222" fill="#fff7ea" font-size="66" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(s.name)}</text>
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

writeFileSync(new URL("./manga-batch3-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
