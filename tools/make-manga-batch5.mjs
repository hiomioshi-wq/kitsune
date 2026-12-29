// Generates 100 brand-new original Kitsune manga chapters (25 series × 4 chapters,
// cover + 5 illustrated SVG pages each = 600 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "alabaster-tower", name: "Alabaster Tower", sky: "#1c2230", mid: "#36425e", accent: "#ffe3a3", coat: "#85b8d9", blurb: "Spiral stairs climb inside a chalk-white sea tower where wind chimes forecast tomorrow's weather.", chs: ["First Step", "Sea Chime", "Fog Lantern", "Clear Bell"] },
  { slug: "basalt-quay", name: "Basalt Quay", sky: "#181d26", mid: "#2f384a", accent: "#88e0d8", coat: "#e69260", blurb: "Hexagonal stone piers shelter wooden rowboats bringing warm lanterns from across the bay.", chs: ["Dark Stone", "Harbor Knot", "Evening Oar", "Morning Tide"] },
  { slug: "clover-junction", name: "Clover Junction", sky: "#1a2b1e", mid: "#315239", accent: "#e8ff9e", coat: "#f0996e", blurb: "Three narrow country rail lines meet at a leafy wooden platform with a brass timetable.", chs: ["Branch Line", "Green Signal", "Last Switch", "Picnic Stop"] },
  { slug: "cypress-courtyard", name: "Cypress Courtyard", sky: "#1b2621", mid: "#344a40", accent: "#f5cf87", coat: "#c98566", blurb: "A shaded stone patio behind an antique shop hosts quiet evening games of shogi.", chs: ["First Move", "Shade Wall", "Lantern Table", "Rematch"] },
  { slug: "dewdrop-inn", name: "Dewdrop Inn", sky: "#1a2d33", mid: "#315561", accent: "#b3f7e8", coat: "#e8b36e", blurb: "Mountain hikers hang wet coats beside a cedar stove while tea kettles whistle softly.", chs: ["Trailhead", "Warm Socks", "Night Rain", "Ridge View"] },
  { slug: "ember-bakery", name: "Ember Bakery", sky: "#2e1c1a", mid: "#573531", accent: "#ffc478", coat: "#80c2b3", blurb: "A wood-fired oven tucked down a brick alley fills the whole neighborhood with toasted honey scent.", chs: ["Kindling", "Golden Crust", "Warm Bag", "Dawn Batch"] },
  { slug: "fern-tunnel", name: "Fern Tunnel", sky: "#15291f", mid: "#284f3c", accent: "#b8ffba", coat: "#e69b6c", blurb: "A leafy overgrown railway arch connects the hilltop orchard to the seaside village below.", chs: ["Green Mouth", "Drip Echo", "Halfway", "Sea Breeze"] },
  { slug: "granite-bridge", name: "Granite Bridge", sky: "#1f242e", mid: "#3b4557", accent: "#ffd98c", coat: "#7ab3d4", blurb: "Seven mossy arches cross the river where paper boats race under harvest moons.", chs: ["Keystone", "Paper Fleet", "Midstream", "Far Bank"] },
  { slug: "halcyon-market", name: "Halcyon Market", sky: "#291e2e", mid: "#4f3a59", accent: "#ffc9e0", coat: "#7fd9c8", blurb: "Canvas awnings glow every Friday night with stalls selling tea blends, charms, and zines.", chs: ["First Stall", "Paper Charm", "Sweet Tea", "Closing Lantern"] },
  { slug: "iris-greenhouse", name: "Iris Greenhouse", sky: "#211d38", mid: "#3f386b", accent: "#c7b8ff", coat: "#85dbbf", blurb: "Blue and violet blooms crowd misty glass benches maintained by a sleepy calico cat.", chs: ["Misting Hour", "Violet Bed", "Sunbeam", "Seed Packet"] },
  { slug: "juniper-post", name: "Juniper Post", sky: "#1a2926", mid: "#314f49", accent: "#ffe39c", coat: "#d97a66", blurb: "A wooden roadside mail box beneath ancient junipers swaps secret sketches between townsfolk.", chs: ["Red Flag", "Charcoal Note", "Reply Card", "New Stamp"] },
  { slug: "kestrel-ridge", name: "Kestrel Ridge", sky: "#1d283b", mid: "#374d70", accent: "#a8e0ff", coat: "#f0996e", blurb: "High grassy slopes let two glider makers test lightweight bamboo frames in afternoon thermals.", chs: ["Test Wing", "Updraft", "Long Glide", "Soft Landing"] },
  { slug: "linden-library", name: "Linden Library", sky: "#24291c", mid: "#454f36", accent: "#ffe896", coat: "#82b8cc", blurb: "Tall arched windows filter leafy sunlight onto oak tables stacked with atlases and journals.", chs: ["Reading Lamp", "Index Card", "High Shelf", "Quiet Bell"] },
  { slug: "marigold-steps", name: "Marigold Steps", sky: "#2e2018", mid: "#593e2e", accent: "#ffcc66", coat: "#7cb3c4", blurb: "Two hundred stone steps wind between potted flowers up to a tiny hilltop observatory.", chs: ["Bottom Landing", "Flower Pot", "Halfway Bench", "Hilltop View"] },
  { slug: "nori-noodle", name: "Nori Noodle", sky: "#1d2233", mid: "#374061", accent: "#ffd67a", coat: "#e06d5c", blurb: "A warm wooden counter under a blue curtain welcomes night workers for steaming bowls and calm talk.", chs: ["Open Curtain", "Hot Broth", "Extra Nori", "Last Bowl"] },
  { slug: "opal-harbor", name: "Opal Harbor", sky: "#172638", mid: "#2c496b", accent: "#b3f0ff", coat: "#f0a070", blurb: "Iridescent dusk clouds mirror across sheltered docks where lanterns sway beside tall masts.", chs: ["Evening Moor", "Bell Buoy", "Silver Water", "First Star"] },
  { slug: "peony-alley", name: "Peony Alley", sky: "#2e1c2b", mid: "#573552", accent: "#ffb8db", coat: "#80d1ba", blurb: "Narrow painted shutters conceal tiny print studios, button shops, and pastry counters.", chs: ["Pink Awning", "Brass Button", "Warm Tart", "Dusk Walk"] },
  { slug: "quince-orchard", name: "Quince Orchard", sky: "#29231a", mid: "#4f4332", accent: "#ffe085", coat: "#85b89c", blurb: "Late autumn trees glow bright gold as baskets fill with fragrant fruit for winter preserves.", chs: ["Ladder Up", "Golden Basket", "Simmer Pot", "Jar Label"] },
  { slug: "reed-canal", name: "Reed Canal", sky: "#162b28", mid: "#2a524c", accent: "#a8ffe0", coat: "#e69e6c", blurb: "Whispering marsh reeds line a peaceful waterway crossed by tiny humped timber footbridges.", chs: ["Bridge One", "Heron Shadow", "Shallow Bend", "Evening Mist"] },
  { slug: "sorrel-teahouse", name: "Sorrel Teahouse", sky: "#212b1f", mid: "#3f523b", accent: "#f2db8c", coat: "#cc7d7d", blurb: "Ceramic cups warmed by charcoal braziers await anyone wandering off the rainy footpath.", chs: ["Dry Towel", "Green Steep", "Second Pour", "Rain Clears"] },
  { slug: "tamarind-station", name: "Tamarind Station", sky: "#261f2e", mid: "#4a3c59", accent: "#ffd085", coat: "#78c9c4", blurb: "A sleepy countryside platform painted cream and teal marks the halfway point to the coast.", chs: ["Paper Ticket", "Platform Shade", "Bell Chime", "Sea Horizon"] },
  { slug: "urchin-cove", name: "Urchin Cove", sky: "#152536", mid: "#284766", accent: "#9ceeff", coat: "#f29970", blurb: "Clear green pools reveal miniature coral gardens whenever the afternoon spring tide recedes.", chs: ["Rock Pool", "Shell Find", "Low Water", "Sunset Spray"] },
  { slug: "violet-arcade", name: "Violet Arcade", sky: "#211936", mid: "#403069", accent: "#e0b3ff", coat: "#7ae6cc", blurb: "Glass skylights arch over an indoor walkway lined with record shops and secondhand bookstalls.", chs: ["North Arch", "Vinyl Bin", "Corner Stall", "Rain Glass"] },
  { slug: "willow-dock", name: "Willow Dock", sky: "#172b29", mid: "#2c524e", accent: "#b8ffd4", coat: "#e6a06c", blurb: "Trailing branches dip into calm green water beside a boathouse full of patched cedar canoes.", chs: ["Loose Rope", "Green Curtain", "Quiet Paddle", "Home Moor"] },
  { slug: "yarrow-hill", name: "Yarrow Hill", sky: "#1d2633", mid: "#374961", accent: "#ffe8a3", coat: "#d9826c", blurb: "Wildflower meadows sweep down from a wooden windmill turning slowly in the evening breeze.", chs: ["White Blooms", "Sail Turn", "Ridge Bench", "Amber Dusk"] },
];

const BEATS = [
  ["Evening settled gently over the town,", "turning every window into a golden square."],
  ["Inside the satchel waited a sealed letter", "stamped with a tiny crescent moon."],
  ["Footsteps paused beside the stone arch", "where cool mist drifted off the water."],
  ["A warm breeze stirred the hanging curtain,", "carrying the scent of toasted tea and pine."],
  ["They unfolded the hand-drawn neighborhood map", "and smiled at the small note in the corner."],
  ["Soft bells chimed across the hillside,", "marking the quiet hour before nightfall."],
  ["Every lantern along the rail flickered on,", "one by one, down to the harbor edge."],
  ["Behind the counter, two cups waited ready", "beside a neatly folded linen towel."],
  ["High above the rooftops, clouds drifted apart", "to show a bright ribbon of silver stars."],
  ["Tomorrow promised a clear blue morning,", "and another chapter waiting to be read."],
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
    const sx = ((i * 73 + idx * 47) % 860) + 28;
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

writeFileSync(new URL("./manga-batch5-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
