// Generates 75 brand-new original Kitsune manga chapters (25 series × 3 chapters,
// cover + 5 illustrated SVG pages each = 450 SVGs) directly readable in Kitsune's Manga Reader.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const SERIES = [
  { slug: "aurora-station", name: "Aurora Station", sky: "#112233", mid: "#1f425c", accent: "#88ffd4", coat: "#d99266", blurb: "Above the snowline, a solitary signal tower tunes its receivers to the green ribbons overhead.", chs: ["Northern Frequency", "Frost on the Dial", "Clear Horizon"] },
  { slug: "bamboo-bookshop", name: "Bamboo Bookshop", sky: "#192b22", mid: "#2e523f", accent: "#ffe396", coat: "#c97d5d", blurb: "Sliding shoji doors open onto narrow aisles stacked with hand-bound travelogues and pressed leaves.", chs: ["The Green Spine", "Evening Lanterns", "Rain on the Eaves"] },
  { slug: "cinnabar-bridge", name: "Cinnabar Bridge", sky: "#2e1b1f", mid: "#59323a", accent: "#ffca80", coat: "#80c4c2", blurb: "Painted vermilion across the misty gorge, the old footbridge echoes with footsteps from years ago.", chs: ["Red Rail", "Fog Bell", "Across the Gorge"] },
  { slug: "cloud-cartography", name: "Cloud Cartography", sky: "#1f2a3d", mid: "#3b5278", accent: "#d9eeff", coat: "#f0996e", blurb: "Two apprentices climb a wind-swept cliff every Sunday to sketch drifting island clouds before they melt.", chs: ["Cumulus Atlas", "Silver Lining", "Storm Margin"] },
  { slug: "copper-tramway", name: "Copper Tramway", sky: "#26211c", mid: "#4d4238", accent: "#ffc97d", coat: "#6fb3bd", blurb: "An old brass cable car climbs steeply above terraced orchards to a quiet hillside village.", chs: ["Morning Bell", "Orchard Curve", "Final Descent"] },
  { slug: "dusk-florist", name: "Dusk Florist", sky: "#241d33", mid: "#463863", accent: "#ffb3d9", coat: "#8fd4b0", blurb: "Opening only after sunset, a corner flower shop sells night-scented blossoms that hum softly in water.", chs: ["Midnight Petals", "Bouquet for a Ghost", "First Light"] },
  { slug: "emerald-canal", name: "Emerald Canal", sky: "#142e2a", mid: "#255750", accent: "#b0ffdc", coat: "#e8a066", blurb: "Painted barges drift past willow trees, trading spices, ribbon spools, and handwritten sheet music.", chs: ["Lock Gate Three", "Willow Shade", "Lantern Float"] },
  { slug: "fable-arcade", name: "Fable Arcade", sky: "#211830", mid: "#3f2e5c", accent: "#ffdf78", coat: "#6ed4d4", blurb: "In a tucked-away alley, glowing cabinets preserve folk tales played by pressing two brass buttons.", chs: ["Insert Coin", "Secret Stage", "High Score"] },
  { slug: "frost-mill", name: "Frost Mill", sky: "#1c2838", mid: "#364d6b", accent: "#d1ecff", coat: "#d97a6c", blurb: "By a frozen creek, an old waterwheel grinds winter wheat while owls keep watch from the rafters.", chs: ["Icy Wheel", "Warm Hearth", "Thaw Morning"] },
  { slug: "ginkgo-lane", name: "Ginkgo Lane", sky: "#2e281a", mid: "#5c4f33", accent: "#ffe87a", coat: "#9980cc", blurb: "Every November, golden fan-shaped leaves carpet the quiet street leading to the neighborhood shrine.", chs: ["Yellow Carpet", "Broom & Dustpan", "Shrine Steps"] },
  { slug: "heather-observatory", name: "Heather Observatory", sky: "#231e33", mid: "#433a61", accent: "#d4bfff", coat: "#7fc9a8", blurb: "On a windswept moor, a glass dome tracks migratory birds by the light of rising moons.", chs: ["Wing Shadow", "Moon Log", "Southward"] },
  { slug: "iron-teahouse", name: "Iron Teahouse", sky: "#26201f", mid: "#4a3e3c", accent: "#f2c27c", coat: "#78a6c8", blurb: "Heavy cast-iron kettles sing above charcoal embers while regulars trade quiet riddles.", chs: ["First Pour", "Charcoal Glow", "Empty Cup"] },
  { slug: "jade-viaduct", name: "Jade Viaduct", sky: "#162b26", mid: "#2b5248", accent: "#9cf2c8", coat: "#e8a866", blurb: "Mossy stone arches span a sunlit canyon where miniature wind-powered trains carry mail.", chs: ["Arch Seven", "Canyon Breeze", "Parcel Drop"] },
  { slug: "kite-maker", name: "Kite Maker's Loft", sky: "#1d2738", mid: "#374b6b", accent: "#ffcf7d", coat: "#e06d5c", blurb: "Paper ribs and silk tails fill an attic studio built for catching steady afternoon coastal winds.", chs: ["Bamboo Frame", "Crimson Tail", "Maiden Flight"] },
  { slug: "lilac-laundromat", name: "Lilac Laundromat", sky: "#261f36", mid: "#4a3c69", accent: "#e3c2ff", coat: "#80d6c6", blurb: "Open all night near the river, spinning windows glow softly while neighbors swap paperbacks.", chs: ["Warm Cycle", "Missing Button", "Folded Dawn"] },
  { slug: "maple-ferry", name: "Maple Ferry", sky: "#2e1e1c", mid: "#593a36", accent: "#ffb370", coat: "#7bb3c4", blurb: "A flat-bottomed wooden boat links two autumn shores beneath leaning scarlet branches.", chs: ["Morning Fog", "Red Leaves", "Last Bell"] },
  { slug: "nebula-diner", name: "Nebula Diner", sky: "#181833", mid: "#2e2e61", accent: "#ff99e0", coat: "#80e5ff", blurb: "Counter stools spin beneath a skylight showing deep-space clouds while coffee pots stay full.", chs: ["Refill Please", "Jukebox 42", "Sunrise Pancakes"] },
  { slug: "ochre-alley", name: "Ochre Alley", sky: "#2e2318", mid: "#59442f", accent: "#ffd78a", coat: "#6fa8a8", blurb: "Sun-baked plaster walls hide tiny workshops crafting tiles, brushes, and stamped notebooks.", chs: ["Clay Tile", "Brush Stroke", "Market Dusk"] },
  { slug: "pine-library", name: "Pine Library", sky: "#182920", mid: "#2f4f3e", accent: "#e6f59e", coat: "#cc885c", blurb: "Built directly between tall timber trunks, cedar shelves hold field guides and local legends.", chs: ["Due Date", "Quiet Loft", "Borrowed Map"] },
  { slug: "quartz-cave", name: "Quartz Cave", sky: "#1b2036", mid: "#333d66", accent: "#c7e6ff", coat: "#e694b8", blurb: "Lantern light bounces off clear mineral spires in a subterranean chamber tuned like a bell.", chs: ["First Step", "Crystal Echo", "Back to Sun"] },
  { slug: "russet-mill", name: "Russet Mill", sky: "#2b1f1b", mid: "#523b33", accent: "#ffcb85", coat: "#84c29e", blurb: "Worn cedar planks creak beside a quiet pond where water striders skate past lily pads.", chs: ["Pond Ripple", "Timber Beam", "Quiet Dusk"] },
  { slug: "slate-harbor", name: "Slate Harbor", sky: "#1a232e", mid: "#314257", accent: "#9cd6ff", coat: "#f0996e", blurb: "Grey shingle roofs overlook a calm inlet where wooden dinghies bob against mossy pilings.", chs: ["Low Tide", "Harbor Lamp", "Open Sea"] },
  { slug: "thistle-inn", name: "Thistle Inn", sky: "#241d2e", mid: "#453759", accent: "#f2c68f", coat: "#7fc9a4", blurb: "A travelers' lodge on the high ridge keeps warm soup simmering for anyone caught in mountain mist.", chs: ["Ridge Sign", "Hearth Room", "Clear Trail"] },
  { slug: "umber-press", name: "Umber Press", sky: "#261e1a", mid: "#4a3a32", accent: "#ffe099", coat: "#78b0c4", blurb: "A basement printshop sets lead type by hand, printing pocket chapbooks on cotton rag paper.", chs: ["Fresh Ink", "Proof Sheet", "First Edition"] },
  { slug: "verdigris-dome", name: "Verdigris Dome", sky: "#162b2b", mid: "#2a5252", accent: "#a8ffe6", coat: "#e69e6c", blurb: "Aged green copper crowns an old civic hall where community choirs practice every Thursday.", chs: ["Echo Hall", "Upper Balcony", "Evening Song"] },
];

const BEATS = [
  ["Soft light spilled across the timber floor", "as the evening bell echoed twice."],
  ["Someone had tucked a pressed leaf inside", "marking the exact page where they paused."],
  ["Beyond the archway, lanterns swayed slowly", "counting the wind along the quiet street."],
  ["The air smelled of cedar, rain, and warm paper,", "promising a story worth staying up for."],
  ["A gentle hum drifted down from the loft—", "steady, familiar, and impossible to ignore."],
  ["They traced the inked line across the map", "until it met the curve of the harbor."],
  ["One lantern dimmed while two more brightened,", "guiding travelers past the stone steps."],
  ["Every shelf held a small forgotten kindness", "waiting patiently to be borrowed again."],
  ["Outside, clouds parted over the ridge line", "revealing a crescent moon drawn in silver."],
  ["Tomorrow would bring a brand-new parcel,", "and a fresh blank page to begin."],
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
    const sx = ((i * 79 + idx * 43) % 860) + 28;
    const sy = ((i * 53 + idx * 37) % Math.max(80, h - 180)) + 24;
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

writeFileSync(new URL("./manga-batch4-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
console.log(`Generated ${totalChapters} manga chapters (${totalChapters * 6} SVG pages).`);
