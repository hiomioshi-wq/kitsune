// Generates 24 brand-new original Kitsune manga chapters (cover + 5 pages each = 144 SVGs)
// into public/originals/<slug>/ and prints/outputs their ORIGINALS manifest entries.
import { mkdirSync, writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const STORIES = [
  { slug: "lantern-courier-1", title: "Lantern Courier", sub: "01 / The Floating Address", series: "Lantern Courier", vol: 1, sky: "#1f2947", mid: "#354470", accent: "#f7c96f", coat: "#e67f4d", blurb: "Hana delivers paper lanterns that only glow for the person who lost their way home." },
  { slug: "lantern-courier-2", title: "Lantern Courier", sub: "02 / Rain on Canal Seven", series: "Lantern Courier", vol: 2, sky: "#1c3340", mid: "#315669", accent: "#8de0d6", coat: "#e67f4d", blurb: "During the monsoon festival, a silver lantern refuses to cross Canal Seven without a song." },
  { slug: "lantern-courier-3", title: "Lantern Courier", sub: "03 / The Rooftop Bridge", series: "Lantern Courier", vol: 3, sky: "#2e2445", mid: "#513f78", accent: "#f5a6d3", coat: "#e67f4d", blurb: "A stray cat leads Hana across a sky-bridge strung entirely from old festival lights." },
  { slug: "starlight-noodle-bar-1", title: "Starlight Noodle Bar", sub: "01 / Broth for a Comet", series: "Starlight Noodle Bar", vol: 1, sky: "#241d3b", mid: "#423466", accent: "#ffd37a", coat: "#d95d5d", blurb: "At 2 a.m. behind the observatory, Kenji serves miso ramen to travelers arriving by falling star." },
  { slug: "starlight-noodle-bar-2", title: "Starlight Noodle Bar", sub: "02 / Extra Scallions", series: "Starlight Noodle Bar", vol: 2, sky: "#1f2b42", mid: "#394e73", accent: "#9cd6ff", coat: "#d95d5d", blurb: "A homesick moon-rabbit asks for a soup that tastes like quiet snow." },
  { slug: "clockwork-greenhouse-1", title: "Clockwork Greenhouse", sub: "01 / The Brass Fern", series: "Clockwork Greenhouse", vol: 1, sky: "#18332c", mid: "#2d594c", accent: "#c7e88d", coat: "#c99653", blurb: "Mira tends mechanical plants that bloom on the hour and remember every gardener's voice." },
  { slug: "clockwork-greenhouse-2", title: "Clockwork Greenhouse", sub: "02 / Springtime Gear", series: "Clockwork Greenhouse", vol: 2, sky: "#21382f", mid: "#3c6151", accent: "#ffe194", coat: "#c99653", blurb: "When the oldest conservatory glass cracks, the iron vines weave a dome of stained amber." },
  { slug: "origami-fox-chronicle-1", title: "Origami Fox", sub: "01 / One Fold Too Many", series: "Origami Fox", vol: 1, sky: "#33223b", mid: "#5c3d69", accent: "#ffba8a", coat: "#e86a4a", blurb: "Sora folds a paper fox from a bus ticket, and it starts leading her down forgotten alleys." },
  { slug: "origami-fox-chronicle-2", title: "Origami Fox", sub: "02 / The Crane Post", series: "Origami Fox", vol: 2, sky: "#26334a", mid: "#42587d", accent: "#ffd97d", coat: "#e86a4a", blurb: "A flock of folded cranes delivers apologies written in disappearing blue ink." },
  { slug: "midnight-bookshop-1", title: "Midnight Bookshop", sub: "01 / Shelf Zero", series: "Midnight Bookshop", vol: 1, sky: "#201e33", mid: "#3a3659", accent: "#f2c177", coat: "#8fa8e0", blurb: "Between 12:00 and 12:01, the corner bookshop opens a ladder to books nobody finished writing." },
  { slug: "midnight-bookshop-2", title: "Midnight Bookshop", sub: "02 / The Borrowed Chapter", series: "Midnight Bookshop", vol: 2, sky: "#262138", mid: "#463c66", accent: "#a8e3cb", coat: "#8fa8e0", blurb: "A reader returns a novel with an extra chapter tucked behind the index page." },
  { slug: "cloudberry-express-1", title: "Cloudberry Express", sub: "01 / Platform Nine-and-Mist", series: "Cloudberry Express", vol: 1, sky: "#26354d", mid: "#49638a", accent: "#ffa8c2", coat: "#7fd4c1", blurb: "The morning fog train stops at cliffside orchards above the sea to pick up warm jam jars." },
  { slug: "glass-harbor-1", title: "Glass Harbor", sub: "01 / Bottle Lighthouse", series: "Glass Harbor", vol: 1, sky: "#152b3d", mid: "#284f6e", accent: "#7ae6ff", coat: "#e3b366", blurb: "Every ship sailing out of Glass Harbor carries a sea-glass charm tuned to the tide bell." },
  { slug: "glass-harbor-2", title: "Glass Harbor", sub: "02 / Low-Tide Market", series: "Glass Harbor", vol: 2, sky: "#1c3142", mid: "#335773", accent: "#ffd099", coat: "#e3b366", blurb: "Once a season the harbor drains away, revealing stone stalls built by old pearl divers." },
  { slug: "moss-and-copper-1", title: "Moss & Copper", sub: "01 / The Kettle Spirit", series: "Moss & Copper", vol: 1, sky: "#1d3026", mid: "#365745", accent: "#f2b872", coat: "#b5694e", blurb: "Taro polishes an heirloom copper kettle and wakes a polite steam sprite who critiques his tea." },
  { slug: "paper-moon-diner-1", title: "Paper Moon Diner", sub: "01 / Pie After Sunset", series: "Paper Moon Diner", vol: 1, sky: "#291e36", mid: "#4d3863", accent: "#ffcf70", coat: "#8cd4e8", blurb: "A neon diner perched on a coastal trestle serves peach pie to night-shift bakers and ghosts." },
  { slug: "tidepool-cartographers-1", title: "Tidepool Cartographers", sub: "01 / The Pocket Reef", series: "Tidepool Cartographers", vol: 1, sky: "#16333d", mid: "#295a6b", accent: "#9bf2d8", coat: "#f2a463", blurb: "Two young mapmakers chart tiny kingdoms hidden inside sunlit granite tidepools." },
  { slug: "velvet-observatory-1", title: "Velvet Observatory", sub: "01 / The Missing Star", series: "Velvet Observatory", vol: 1, sky: "#181836", mid: "#303063", accent: "#e8c8ff", coat: "#6ec7e8", blurb: "Ren climbs the brass dome to sketch a constellation that blinked out one Tuesday in autumn." },
  { slug: "snowglobe-post-1", title: "Snowglobe Post", sub: "01 / Winter in July", series: "Snowglobe Post", vol: 1, sky: "#22344d", mid: "#405f87", accent: "#d9f0ff", coat: "#e87878", blurb: "Mail packed in tiny glass snowglobes arrives chilled—and brings three minutes of snowfall." },
  { slug: "copper-kettle-witch-1", title: "Copper Kettle Witch", sub: "01 / Rainwater Jam", series: "Copper Kettle Witch", vol: 1, sky: "#2d243b", mid: "#514169", accent: "#f7c27c", coat: "#c97ca8", blurb: "A quiet hillside witch brews jams from summer clouds, cedar needles, and borrowed sunshine." },
  { slug: "whispering-viaduct-1", title: "Whispering Viaduct", sub: "01 / Echoes in Arch Four", series: "Whispering Viaduct", vol: 1, sky: "#232d3d", mid: "#41526e", accent: "#b8d6ff", coat: "#d99d6a", blurb: "Under the tall stone viaduct, spoken secrets echo back a week later in a kinder voice." },
  { slug: "sunlit-ruins-1", title: "Sunlit Ruins", sub: "01 / The Moss Library", series: "Sunlit Ruins", vol: 1, sky: "#27362b", mid: "#47614e", accent: "#ffe394", coat: "#7fc9a0", blurb: "An archaeologist finds a sunken stone atrium where wildflowers grow between carved stone tablets." },
  { slug: "saltwater-clockmaker-1", title: "Saltwater Clockmaker", sub: "01 / The Seventh Bell", series: "Saltwater Clockmaker", vol: 1, sky: "#182b3b", mid: "#2d4e69", accent: "#f2cb77", coat: "#74b8c7", blurb: "A harbor watchmaker calibrates pocket watches by the exact rhythm of the evening swell." },
  { slug: "ink-and-tide-1", title: "Ink & Tide", sub: "01 / Blue Wave Sketchbook", series: "Ink & Tide", vol: 1, sky: "#1a2842", mid: "#314975", accent: "#99d9ff", coat: "#e6905c", blurb: "A traveling painter dips her brush in the sea at dusk and finds the ink remembers old coastlines." },
];

const PANEL_LINES = [
  ["The quiet hour arrived over the valley.", "One warm window stayed lit for travelers."],
  ["A small clue waited beside the doorway:", "folded paper, silver ink, and a faint hum."],
  ["They followed the trail past stone lanterns", "until the evening breeze began to sing."],
  ["At the turning point, nothing looked lost.", "It had simply waited to be noticed."],
  ["By the time the harbor bells rang once,", "the sky opened wide above the rooftops."],
  ["A promise was written in the corner margin.", "Next time, bring two cups of tea."],
  ["Footsteps crossed the narrow wooden bridge", "as constellations reflected in the water."],
  ["The parcel weighed less than a whisper,", "yet brightened every street it passed."],
  ["Morning painted the clouds in pale gold.", "A new chapter waited down the road."],
  ["Before closing the door, they looked back:", "the light inside was steady and warm."],
];

function drawMotif(kind, accent, coat, w, h) {
  const cx = w * 0.52, cy = h * 0.52;
  if (kind === 0) {
    return `<circle cx="${cx}" cy="${cy - 40}" r="74" fill="${accent}" opacity="0.22"/>
      <rect x="${cx - 34}" y="${cy - 78}" width="68" height="90" rx="18" fill="${accent}" stroke="#1c1c2e" stroke-width="5"/>
      <path d="M${cx - 22} ${cy - 78}v-18h44v18M${cx} ${cy + 12}v36" stroke="#1c1c2e" stroke-width="5" fill="none"/>`;
  }
  if (kind === 1) {
    return `<path d="M${cx - 120} ${cy + 50}Q${cx} ${cy - 90} ${cx + 120} ${cy + 50}" stroke="${accent}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M${cx - 160} ${cy + 52}H${cx + 160}" stroke="#1c1c2e" stroke-width="6" fill="none"/>
      <circle cx="${cx - 60}" cy="${cy - 18}" r="14" fill="${coat}" stroke="#1c1c2e" stroke-width="4"/>
      <circle cx="${cx + 60}" cy="${cy - 18}" r="14" fill="${accent}" stroke="#1c1c2e" stroke-width="4"/>`;
  }
  if (kind === 2) {
    return `<path d="M${cx - 90} ${cy + 45}V${cy - 45}L${cx} ${cy - 110}L${cx + 90} ${cy - 45}V${cy + 45}Z" fill="${coat}" stroke="#1c1c2e" stroke-width="5"/>
      <rect x="${cx - 32}" y="${cy - 28}" width="64" height="44" rx="4" fill="${accent}" stroke="#1c1c2e" stroke-width="4"/>
      <path d="M${cx - 18} ${cy + 45}V${cy + 16}h36v29" fill="#1c1c2e"/>`;
  }
  return `<circle cx="${cx}" cy="${cy - 20}" r="58" fill="${coat}" stroke="#1c1c2e" stroke-width="5"/>
    <path d="M${cx - 46} ${cy - 52}L${cx - 30} ${cy - 102}L${cx - 6} ${cy - 68}M${cx + 46} ${cy - 52}L${cx + 30} ${cy - 102}L${cx + 6} ${cy - 68}" fill="${coat}" stroke="#1c1c2e" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="${cx - 18}" cy="${cy - 26}" r="6" fill="#1c1c2e"/><circle cx="${cx + 18}" cy="${cy - 26}" r="6" fill="#1c1c2e"/>
    <path d="M${cx - 12} ${cy - 4}Q${cx} ${cy + 10} ${cx + 12} ${cy - 4}" stroke="#1c1c2e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}

function panelSvg(story, line1, line2, y, h, idx) {
  const stars = Array.from({ length: 12 }, (_, i) => {
    const sx = ((i * 97 + idx * 53) % 860) + 28;
    const sy = ((i * 61 + idx * 29) % Math.max(80, h - 180)) + 24;
    const sr = (i % 3) + 1.5;
    return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${story.accent}" opacity="${(0.3 + (i % 4) * 0.16).toFixed(2)}"/>`;
  }).join("");
  return `<svg x="42" y="${y}" width="916" height="${h}" viewBox="0 0 916 ${h}">
    <rect width="916" height="${h}" fill="${idx % 2 ? story.mid : story.sky}"/>
    ${stars}
    <path d="M0 ${h * 0.72}Q240 ${h * 0.56} 500 ${h * 0.74}T916 ${h * 0.64}V${h}H0Z" fill="#151829" opacity="0.55"/>
    ${drawMotif(idx % 4, story.accent, story.coat, 916, h)}
    <rect x="24" y="${h - 116}" width="868" height="92" rx="12" fill="#fff6e6" stroke="#1c1c2e" stroke-width="4"/>
    <text x="48" y="${h - 76}" fill="#1c1c2e" font-size="30" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(line1)}</text>
    <text x="48" y="${h - 38}" fill="#1c1c2e" font-size="30" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(line2)}</text>
    <rect x="3" y="3" width="910" height="${h - 6}" rx="4" fill="none" stroke="#1c1c2e" stroke-width="6"/>
  </svg>`;
}

const manifest = [];
for (let sIdx = 0; sIdx < STORIES.length; sIdx++) {
  const s = STORIES[sIdx];
  const dir = new URL(`../public/originals/${s.slug}/`, import.meta.url);
  mkdirSync(dir, { recursive: true });

  // Cover (000.svg)
  const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky}"/><stop offset="1" stop-color="${s.mid}"/></linearGradient></defs>
    <rect width="1000" height="1500" fill="url(#g)"/>
    <circle cx="500" cy="860" r="300" fill="${s.accent}" opacity="0.16"/>
    ${drawMotif(sIdx % 4, s.accent, s.coat, 1000, 1500)}
    <rect x="52" y="56" width="896" height="284" rx="16" fill="#181929" stroke="${s.accent}" stroke-width="4"/>
    <text x="96" y="128" fill="${s.accent}" font-size="26" font-family="Trebuchet MS, sans-serif" font-weight="bold" letter-spacing="5">KITSUNE ORIGINALS</text>
    <text x="96" y="222" fill="#fff6e6" font-size="68" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(s.title)}</text>
    <text x="96" y="290" fill="${s.accent}" font-size="34" font-family="Trebuchet MS, sans-serif" font-weight="bold">${esc(s.sub)}</text>
    <text x="500" y="1430" text-anchor="middle" fill="#fff6e6" font-size="26" font-family="Trebuchet MS, sans-serif" opacity="0.8">CC BY 4.0 · Kitsune Originals</text>
  </svg>\n`;
  writeFileSync(new URL("000.svg", dir), cover);

  // 5 story pages (001.svg..005.svg)
  for (let p = 0; p < 5; p++) {
    const [a1, a2] = PANEL_LINES[(sIdx + p * 2) % PANEL_LINES.length];
    const [b1, b2] = PANEL_LINES[(sIdx + p * 2 + 1) % PANEL_LINES.length];
    const split = p % 2 ? 620 : 720;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
      <title>${esc(s.title)} · Page ${p + 1}</title>
      <rect width="1000" height="1500" fill="#fff6e6"/>
      ${panelSvg(s, a1, a2, 38, split, sIdx + p * 2)}
      ${panelSvg(s, b1, b2, 58 + split, 1368 - split, sIdx + p * 2 + 1)}
      <text x="500" y="1474" text-anchor="middle" fill="#1c1c2e" font-size="26" font-family="Trebuchet MS, sans-serif" font-weight="bold">${p + 1}</text>
    </svg>\n`;
    writeFileSync(new URL(`${String(p + 1).padStart(3, "0")}.svg`, dir), svg);
  }

  manifest.push(`  { id: "orig-${s.slug}", type: "manga", title: "${s.title} · ${s.sub}", series: "${s.series}", volume: ${s.vol}, pages: 6, cover: "/originals/${s.slug}/000.svg", blurb: "${s.blurb.replaceAll('"', '\\"')}", urls: Array.from({ length: 6 }, (_, i) => \`/originals/${s.slug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 4 },`);
}

console.log(`Generated ${STORIES.length} manga chapters (${STORIES.length * 6} SVG pages).`);
writeFileSync(new URL("./manga-batch2-manifest.txt", import.meta.url), manifest.join("\n") + "\n");
