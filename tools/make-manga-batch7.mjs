// Generates 100 brand-new original Kitsune manga chapters (25 series × 4 chapters,
// cover + 5 illustrated SVG pages each = 600 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "apricot-inn", name: "Apricot Inn", sky: "#2e201b", mid: "#593d33", accent: "#ffcf85", coat: "#7dc4b8", blurb: "Warm paper lanterns mark a courtyard inn famous for honey toast and gentle mountain songs.", chs: ["Warm Key", "Garden Gate", "Evening Song", "Morning Tea"] },
  { slug: "bellflower-lane", name: "Bellflower Lane", sky: "#1f1c36", mid: "#3c3669", accent: "#cfb8ff", coat: "#82d4be", blurb: "Violet blossoms frame stone walls along a quiet hill road leading to an old mapmaker's house.", chs: ["First Bend", "Blue Petal", "Map Table", "Dusk Walk"] },
  { slug: "cedar-wharf", name: "Cedar Wharf", sky: "#172633", mid: "#2c4961", accent: "#a8ebff", coat: "#e69260", blurb: "Weathered cedar planks stretch over calm green coves where mail boats tie up at noon.", chs: ["Noon Rope", "Salt Plank", "Mail Bag", "Low Sun"] },
  { slug: "daisy-mill", name: "Daisy Mill", sky: "#21291b", mid: "#3f4f33", accent: "#fff09c", coat: "#d98266", blurb: "A wooden flour mill hums quietly beside a sunlit meadow thick with white spring blooms.", chs: ["White Field", "Mill Wheel", "Warm Loaf", "Quiet Dusk"] },
  { slug: "echo-station", name: "Echo Station", sky: "#1a2233", mid: "#324161", accent: "#b8dcff", coat: "#f09470", blurb: "Every whistle echoes three times off the limestone ridge behind a sleepy hillside depot.", chs: ["First Echo", "Ticket Slot", "Ridge Mist", "Last Train"] },
  { slug: "fig-bakery", name: "Fig & Honey Bakery", sky: "#2e1c24", mid: "#573544", accent: "#ffcca3", coat: "#80c9a8", blurb: "Tiny tarts topped with ripe autumn figs cool beneath brass lamps in a brick alleyway.", chs: ["Sweet Glaze", "Brick Arch", "Corner Tray", "Evening Bell"] },
  { slug: "ginger-cat-cafe", name: "Ginger Cat Post", sky: "#2b201c", mid: "#543e36", accent: "#ffdb8c", coat: "#e0704a", blurb: "A sleepy orange tabby guards the neighborhood parcel shelf and stamps letters with a paw.", chs: ["Ink Pad", "Shelf Nap", "Parcel Tag", "Warm Purr"] },
  { slug: "hawthorn-bridge", name: "Hawthorn Bridge", sky: "#192920", mid: "#304f3e", accent: "#d4f7b0", coat: "#cc7d7d", blurb: "Old stone arches draped in flowering hedges cross a clear brook full of darting minnows.", chs: ["Stone Arch", "Brook Bend", "Hedge Shade", "Clear Dusk"] },
  { slug: "inkwell-alley", name: "Inkwell Alley", sky: "#1c1c2e", mid: "#353559", accent: "#ffd98c", coat: "#7ab3d4", blurb: "Bottles of midnight blue, pine green, and vermilion ink line a cramped calligraphy workshop.", chs: ["First Dip", "Brush Tip", "Rice Paper", "Wet Margin"] },
  { slug: "kale-market", name: "Harbor Produce Hall", sky: "#182b24", mid: "#2e5244", accent: "#b8ffcf", coat: "#e8a066", blurb: "Wicker baskets overflow with morning greens, citrus, and wildflowers under high glass roofs.", chs: ["Early Cart", "Glass Roof", "Paper Wrap", "Noon Calm"] },
  { slug: "lavender-tram", name: "Lavender Tram", sky: "#241d38", mid: "#45386b", accent: "#e8c2ff", coat: "#7ad6c4", blurb: "A single painted car rattles softly past purple hills connecting the market to the coast.", chs: ["First Stop", "Purple Slope", "Open Window", "Sea Air"] },
  { slug: "mulberry-park", name: "Mulberry Park", sky: "#1f2920", mid: "#3b4f3d", accent: "#ffe39c", coat: "#c9789e", blurb: "Shaded benches beneath old berry trees serve as the neighborhood's favorite open-air reading room.", chs: ["Bench Three", "Berry Stain", "Cool Shade", "Page Turn"] },
  { slug: "nectar-tea", name: "Nectar Teahouse", sky: "#2b211a", mid: "#523f31", accent: "#ffdf78", coat: "#80b8c9", blurb: "Blossom honey and toasted oolong fill quiet cedar rooms overlooking a tiny koi pond.", chs: ["Pond Ripple", "Warm Pot", "First Sip", "Quiet Rain"] },
  { slug: "olive-terrace", name: "Olive Terrace", sky: "#1d2621", mid: "#384a40", accent: "#e8f2a8", coat: "#e6946e", blurb: "Silver-green trees line sunlit stone steps overlooking boats drifting across calm blue water.", chs: ["Stone Step", "Silver Leaf", "Breeze Bell", "Evening Sea"] },
  { slug: "poppy-field", name: "Poppy Ridge", sky: "#2e1c1f", mid: "#59363c", accent: "#ffb8a3", coat: "#80d1ba", blurb: "Scarlet blooms dot rolling hills around a weathered wooden bench with a panoramic sunset view.", chs: ["Red Slope", "Hill Bench", "Sky Blush", "First Star"] },
  { slug: "quill-bookshop", name: "Quill & Folio", sky: "#241f2e", mid: "#453c59", accent: "#f5d48c", coat: "#7fb8d1", blurb: "Hand-marbled endpapers and fountain nibs fill glass cases beneath a quiet mezzanine loft.", chs: ["Brass Nib", "Marbled Leaf", "Loft Stair", "Closed Sign"] },
  { slug: "rosewood-clock", name: "Rosewood Clock", sky: "#291c24", mid: "#4f3645", accent: "#ffc98f", coat: "#82c9c4", blurb: "A tall carved grandfather clock keeps gentle melody on the landing between two studio floors.", chs: ["Carved Door", "Chime Key", "Half Hour", "Midnight Note"] },
  { slug: "sage-conservatory", name: "Sage Conservatory", sky: "#192b24", mid: "#305245", accent: "#c7ffd9", coat: "#e6a070", blurb: "Potted herbs perfume warm stone pathways inside an arched glasshouse built a century ago.", chs: ["Herb Row", "Glass Mist", "Green Sprig", "Evening Lock"] },
  { slug: "thyme-kitchen", name: "Thyme Kitchen", sky: "#26221a", mid: "#4a4232", accent: "#ffe38c", coat: "#cc7d7d", blurb: "Copper pans gleam above a wooden table where travelers share bread, soup, and old songs.", chs: ["Soup Pot", "Warm Crust", "Table Lamp", "Full Bowl"] },
  { slug: "urania-dome", name: "Urania Star Dome", sky: "#161936", mid: "#2a3066", accent: "#c7e0ff", coat: "#f09980", blurb: "Brass star charts rotate smoothly overhead as night visitors trace constellations in silence.", chs: ["Open Shutter", "Chart Ring", "North Arc", "Dawn Close"] },
  { slug: "verbena-alley", name: "Verbena Alley", sky: "#1e2924", mid: "#394f45", accent: "#d9ffbd", coat: "#d9829e", blurb: "Window boxes spill fragrant herbs over pale plaster walls along a car-free cobblestone lane.", chs: ["Window Box", "Warm Stone", "Shade Turn", "Evening Glow"] },
  { slug: "wren-cottage", name: "Wren Cottage", sky: "#21261f", mid: "#404a3c", accent: "#ffe8a3", coat: "#80b8c9", blurb: "A thatched roof tucked beside birch woods shelters tiny birds nesting safely under the eaves.", chs: ["Morning Song", "Birch Path", "Warm Eaves", "Twilight Nest"] },
  { slug: "xanthe-pier", name: "Xanthe Pier", sky: "#182436", mid: "#2e4566", accent: "#ffd98c", coat: "#7ad6cc", blurb: "Amber bulbs glow softly along a curved wooden jetty facing distant lighthouse beams.", chs: ["Light Post", "Low Ripple", "Distant Beam", "Quiet Bench"] },
  { slug: "yuzu-bathhouse", name: "Yuzu Courtyard", sky: "#2b2418", mid: "#52452e", accent: "#ffe866", coat: "#7bc4c4", blurb: "Fragrant winter citrus floats in steaming wooden tubs beneath crisp starry skies.", chs: ["Citrus Scent", "Warm Steam", "Wood Curtain", "Night Air"] },
  { slug: "zinnia-garden", name: "Zinnia Terrace", sky: "#2e1e26", mid: "#593a49", accent: "#ffc2d1", coat: "#85d6b8", blurb: "Bright late-summer blooms climb painted trellises beside a sunny wooden porch.", chs: ["Trellis Bloom", "Watering Can", "Porch Shade", "Golden Hour"] },
];

const BEATS = [
  ["Sunlight filtered through the wooden lattice,", "painting soft stripes across the quiet desk."],
  ["A gentle breeze rattled the paper screen", "bringing the clean scent of rain and cedar."],
  ["They tucked the freshly stamped map away", "and stepped onto the warm stone path."],
  ["Far across the rooftops, bells rang softly", "counting down the peaceful evening hour."],
  ["Every lantern glowed like a tiny moon", "guiding footsteps past the garden gate."],
  ["Inside the ceramic cup waited warm tea", "beside a plate of sweet honey biscuits."],
  ["Shadows stretched long across the harbor,", "silvered by the first light of the moon."],
  ["A handwritten note peeked from the bookshelf,", "promising another story on the next page."],
  ["Clouds drifted slowly over the dark hills,", "leaving bright stars reflected in the canal."],
  ["Before closing up, they paused by the door:", "tomorrow would be another bright beginning."],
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

writeFileSync(new URL("./manga-batch7-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
