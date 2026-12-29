// Generates 24 brand-new original manga series (3 chapters each = 72 chapters, 432 SVG pages)
// readable offline directly inside Kitsune's Manga Reader, and registers them in public/js/originals.js.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "originals");
const ORIG_JS = path.join(ROOT, "public", "js", "originals.js");

const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const text = (x, y, size, str, fill = "#20213a", weight = "bold", anchor = "start") =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-family="'Trebuchet MS', 'Hiragino Sans', sans-serif" font-weight="${weight}" text-anchor="${anchor}">${esc(str)}</text>`;

const ART = {
  aurora: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><path d="M0 300 Q220 120 460 260 T916 180 V380 Q680 280 460 360 T0 420Z" fill="${a}" opacity=".45"/><path d="M0 380 Q260 210 500 330 T916 250 V600 H0Z" fill="${c}" opacity=".75"/><circle cx="710" cy="120" r="46" fill="#fff4da" opacity=".9"/>`,
  torii: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="240" r="145" fill="${a}" opacity=".85"/><rect x="0" y="420" width="916" height="180" fill="#181c30"/><rect x="278" y="180" width="360" height="28" rx="6" fill="${c}"/><rect x="308" y="232" width="300" height="18" rx="4" fill="${c}"/><rect x="328" y="208" width="26" height="230" fill="${c}"/><rect x="562" y="208" width="26" height="230" fill="${c}"/>`,
  city: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="160" r="88" fill="${a}"/><rect x="40" y="280" width="110" height="320" fill="${c}"/><rect x="170" y="210" width="130" height="390" fill="#1c2238"/><rect x="320" y="310" width="95" height="290" fill="${c}"/><rect x="435" y="185" width="145" height="415" fill="#1a1f33"/><rect x="605" y="255" width="115" height="345" fill="${c}"/><rect x="745" y="295" width="130" height="305" fill="#1d243b"/><g fill="#fff4da" opacity=".65"><rect x="195" y="240" width="18" height="24"/><rect x="230" y="240" width="18" height="24"/><rect x="468" y="220" width="22" height="28"/><rect x="515" y="220" width="22" height="28"/><rect x="468" y="275" width="22" height="28"/><rect x="635" y="290" width="18" height="24"/></g>`,
  waves: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="240" cy="175" r="72" fill="#fff4da"/><path d="M0 330 Q180 260 360 330 T720 330 T916 300 V600 H0Z" fill="${c}" opacity=".75"/><path d="M0 410 Q210 340 420 410 T840 410 T916 390 V600 H0Z" fill="${a}" opacity=".85"/><path d="M0 490 Q240 430 480 490 T916 470 V600 H0Z" fill="#162134"/>`,
  comet: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><path d="M120 460 L660 150 L690 190 Z" fill="${a}" opacity=".45"/><circle cx="675" cy="170" r="38" fill="#fff4da"/><circle cx="675" cy="170" r="22" fill="${c}"/><g fill="#fff4da" opacity=".8"><circle cx="170" cy="130" r="4"/><circle cx="290" cy="95" r="3"/><circle cx="420" cy="160" r="5"/><circle cx="810" cy="270" r="4"/><circle cx="770" cy="400" r="3"/><circle cx="210" cy="310" r="3"/></g><path d="M0 490 Q458 410 916 500 V600 H0Z" fill="#181f33"/>`,
  rings: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="285" r="190" fill="none" stroke="${c}" stroke-width="18" opacity=".45"/><circle cx="458" cy="285" r="130" fill="none" stroke="${a}" stroke-width="14" opacity=".75"/><circle cx="458" cy="285" r="74" fill="${c}"/><circle cx="458" cy="285" r="36" fill="#fff4da"/>`,
  forest: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="170" r="85" fill="${a}" opacity=".8"/><polygon points="140,600 220,250 300,600" fill="${c}"/><polygon points="290,600 390,210 490,600" fill="#192836"/><polygon points="480,600 570,240 660,600" fill="${c}"/><polygon points="650,600 740,260 830,600" fill="#1a2434"/>`,
  bridge: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="220" r="92" fill="${a}"/><rect x="0" y="385" width="916" height="215" fill="#172034"/><path d="M0 365 Q230 230 458 365 T916 365" fill="none" stroke="${c}" stroke-width="16"/><rect x="0" y="360" width="916" height="18" fill="${c}"/>`,
};

const SERIES_LIST = [
  { slug: "neon-ramen-express", title: "Neon Ramen Express", genre: "Cyberpunk", motif: "city", bg: "#121329", color: "#ff5e78", accent: "#00f5d4", blurb: "A late-night broth cart drifts across elevated rails, serving memory soup to insomniac couriers." },
  { slug: "glass-torii-mail", title: "Glass Torii Mail", genre: "Yokai", motif: "torii", bg: "#1c1630", color: "#ff7b54", accent: "#ffd56b", blurb: "A stubborn apprentice delivers misplaced letters between shrine rooftops and waking neighborhoods." },
  { slug: "saltwind-cartographer", title: "Saltwind Cartographer", genre: "Adventure", motif: "waves", bg: "#102436", color: "#4cc9f0", accent: "#ffe66d", blurb: "Two mapmakers chart islands that drift three miles east whenever the tide turns amber." },
  { slug: "orbit-bakery-9", title: "Orbit Bakery No. 9", genre: "Sci-Fi", motif: "comet", bg: "#11162c", color: "#f78c6b", accent: "#80ed99", blurb: "At a ring-station storefront, sourdough rises in low gravity while salvage pilots swap rumors." },
  { slug: "cobalt-botanist", title: "The Cobalt Botanist", genre: "Fantasy", motif: "forest", bg: "#102926", color: "#52b788", accent: "#ffd166", blurb: "An archivist cultivates bioluminescent ferns that bloom whenever someone keeps a promise." },
  { slug: "paper-moon-detective", title: "Paper Moon Detective", genre: "Mystery", motif: "rings", bg: "#1d1b30", color: "#a29bfe", accent: "#ffeaa7", blurb: "A quiet stationer solves vanished-heirloom cases using watermark dates and folded receipts." },
  { slug: "harbor-brass-club", title: "Harbor Brass Club", genre: "Music", motif: "bridge", bg: "#162038", color: "#f4a261", accent: "#e9c46a", blurb: "Four shipyard students rehearse jazz under a drawbridge before the morning ferry horn." },
  { slug: "aurora-courier", title: "Aurora Courier", genre: "Slice of Life", motif: "aurora", bg: "#0e1d2f", color: "#48bfe3", accent: "#72efdd", blurb: "A bicycle messenger rides northern winter routes delivering warm soup and hand-drawn postcards." },
  { slug: "clockwork-kendo", title: "Clockwork Kendo", genre: "Action", motif: "rings", bg: "#261722", color: "#e63946", accent: "#f4d35e", blurb: "Duels inside a brass conservatory test rhythm, breath, and split-second poise." },
  { slug: "cedar-smoke-diner", title: "Cedar Smoke Diner", genre: "Cooking", motif: "forest", bg: "#221a16", color: "#e07a5f", accent: "#f2cc8f", blurb: "Travelers arriving at dusk trade one true story for a cast-iron skillet special." },
  { slug: "midnight-tram-44", title: "Midnight Tram 44", genre: "Supernatural", motif: "city", bg: "#111524", color: "#74b9ff", accent: "#fd79a8", blurb: "Once a month, an extra streetcar stops only for passengers holding unfinished sketches." },
  { slug: "kite-maker-valley", title: "Kite Maker's Valley", genre: "Cozy", motif: "waves", bg: "#14263a", color: "#ffb703", accent: "#8ecae6", blurb: "High above terraced fields, siblings craft giant silk kites to guide summer breezes home." },
  { slug: "starlight-referee", title: "Starlight Referee", genre: "Sports", motif: "comet", bg: "#131b36", color: "#ffd166", accent: "#06d6a0", blurb: "A rookie umpire keeps peace during rooftop zero-wind baseball tournaments after sunset." },
  { slug: "crimson-origami", title: "Crimson Origami", genre: "Historical", motif: "torii", bg: "#28151d", color: "#e56b6f", accent: "#eaac8b", blurb: "Coded cranes carry weather forecasts between harbor signal towers during monsoon season." },
  { slug: "tin-lantern-guild", title: "Tin Lantern Guild", genre: "Steampunk", motif: "bridge", bg: "#1e1f2d", color: "#c99700", accent: "#56cfe1", blurb: "Tinkerers repair floating harbor buoys using brass lenses and salvaged music boxes." },
  { slug: "echo-vinyl-shop", title: "Echo Vinyl Shop", genre: "Drama", motif: "rings", bg: "#191528", color: "#b5179e", accent: "#72efdd", blurb: "Every second-hand record in a basement shop hides a penciled note from its last listener." },
  { slug: "moss-and-marmalade", title: "Moss & Marmalade", genre: "Comedy", motif: "forest", bg: "#182b24", color: "#f6bd60", accent: "#84a59d", blurb: "Two rival cottage bakers accidentally merge recipes and enter the town harvest fair." },
  { slug: "velvet-telescope", title: "The Velvet Telescope", genre: "Romance", motif: "aurora", bg: "#1b142d", color: "#ff8fab", accent: "#cdb4db", blurb: "Two astronomy club volunteers trade constellation sketches from opposite hilltops." },
  { slug: "foundry-mech-zero", title: "Foundry Mech Zero", genre: "Mecha", motif: "city", bg: "#151a24", color: "#ff9f1c", accent: "#2ec4b6", blurb: "A retired rescue frame gets rebuilt by dockyard teens to guard coastal seawalls." },
  { slug: "tidepool-oracle", title: "Tidepool Oracle", genre: "Myth", motif: "waves", bg: "#0f2532", color: "#64dfdf", accent: "#ffd166", blurb: "Shell divers listen to low-tide echoes that predict lost ships and summer storms." },
  { slug: "saffron-post-office", title: "Saffron Post Office", genre: "Slice of Life", motif: "torii", bg: "#261c18", color: "#f4a261", accent: "#a8dadc", blurb: "Stamps painted with seasonal herbs keep a hillside post office open for one more year." },
  { slug: "glass-chess-club", title: "Glass Chess Club", genre: "Thriller", motif: "rings", bg: "#121728", color: "#4ea8de", accent: "#ff6b6b", blurb: "In a winter boarding school, every tournament move echoes a decades-old cipher." },
  { slug: "driftwood-arcade", title: "Driftwood Arcade", genre: "Sci-Fi", motif: "aurora", bg: "#141c30", color: "#9b5de5", accent: "#00f5d4", blurb: "A seaside arcade cabinet unlocks a hidden co-op map whenever fog rolls over the pier." },
  { slug: "ink-and-umbrella", title: "Ink & Umbrella", genre: "Mystery", motif: "bridge", bg: "#171d2e", color: "#70a1ff", accent: "#ffeaa7", blurb: "Rainy-day illustrators trace vanishing murals that only reappear under wet streetlights." },
];

const CHAPTERS = [
  { num: 1, label: "First Light", p1: "A new page opens before the street wakes up.", p2: "Something small gleams near the threshold.", p3: "Two shadows cross under the same awning.", p4: "The clue fits neatly inside a folded pocket.", p5: "Evening settles with one unanswered promise." },
  { num: 2, label: "The Detour", p1: "Taking the longer stair reveals a hidden sign.", p2: "Old chalk marks point toward the upper deck.", p3: "Laughter breaks the hush between the girders.", p4: "A second map changes where the path begins.", p5: "Lanterns flicker on as the sky turns violet." },
  { num: 3, label: "Horizon Line", p1: "Rain clears right as the bell strikes seven.", p2: "Every loose thread pulls into a single knot.", p3: "A shared glance says what notes never could.", p4: "The bridge opens wide to the morning air.", p5: "The next chapter waits right past the bend." },
];

const entries = [];
const pages = 6;

for (const s of SERIES_LIST) {
  for (const ch of CHAPTERS) {
    const chSlug = `v10-${s.slug}-${ch.num}`;
    const dir = path.join(OUT_DIR, chSlug);
    mkdirSync(dir, { recursive: true });

    const draw = ART[s.motif];
    const fullTitle = `${s.title} · Ch. ${ch.num}: ${ch.label}`;

    // Cover (000.svg)
    writeFileSync(path.join(dir, "000.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1500">
  <rect width="1000" height="1500" fill="${s.bg}"/>
  <svg x="42" y="190" width="916" height="600" viewBox="0 0 916 600" preserveAspectRatio="xMidYMid slice">
    ${draw(s.color, s.accent, s.bg)}
    <rect x="4" y="4" width="908" height="592" fill="none" stroke="#fff4da" stroke-width="8"/>
  </svg>
  ${text(500, 128, 30, `KITSUNE ORIGINAL · ${s.genre.toUpperCase()}`, s.accent, "bold", "middle")}
  ${text(500, 915, 62, s.title, "#fff4da", "bold", "middle")}
  ${text(500, 985, 36, `Chapter ${ch.num}: ${ch.label}`, s.color, "bold", "middle")}
  <line x1="220" y1="1038" x2="780" y2="1038" stroke="${s.accent}" stroke-width="4" opacity=".6"/>
  ${text(500, 1110, 26, s.blurb.slice(0, 56), "#dfe6f5", "normal", "middle")}
  ${text(500, 1152, 26, s.blurb.slice(56, 120), "#dfe6f5", "normal", "middle")}
  ${text(500, 1418, 24, "CC BY 4.0 · Kitsune Manga Pack 10", "#9aa5c4", "normal", "middle")}
</svg>\n`);

    const lines = [
      [ch.p1, s.blurb.slice(0, 62)],
      [ch.p2, "The wind carries the scent of cedar and ink."],
      [ch.p3, "Every detail feels closer than it did yesterday."],
      [ch.p4, "Hold steady — the turn comes right after the corner."],
      [ch.p5, `End of Chapter ${ch.num} · ${s.title}`],
    ];

    for (let p = 1; p < pages; p++) {
      const [l1, l2] = lines[p - 1];
      const split = p % 2 === 1 ? 650 : 720;
      writeFileSync(path.join(dir, `${String(p).padStart(3, "0")}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1500">
  <rect width="1000" height="1500" fill="#f7f3ea"/>
  <svg x="42" y="38" width="916" height="${split}" viewBox="0 0 916 600" preserveAspectRatio="xMidYMid slice">
    ${draw(s.color, s.accent, s.bg)}
    <rect x="24" y="24" width="868" height="92" rx="10" fill="#fff4da" stroke="#20213a" stroke-width="4"/>
    ${text(48, 66, 29, l1)}
    ${text(48, 100, 22, `${s.title} · Ch. ${ch.num}`, "#4d4d68", "normal")}
    <rect x="3" y="3" width="910" height="594" fill="none" stroke="#20213a" stroke-width="6"/>
  </svg>
  <svg x="42" y="${58 + split}" width="916" height="${1368 - split}" viewBox="0 0 916 600" preserveAspectRatio="xMidYMid slice">
    ${draw(s.accent, s.color, s.bg)}
    <rect x="24" y="476" width="868" height="98" rx="10" fill="#fff4da" stroke="#20213a" stroke-width="4"/>
    ${text(48, 520, 29, l2)}
    ${text(48, 558, 24, p === pages - 1 ? "End of chapter · CC BY 4.0" : `Page ${p + 1} →`, "#4d4d68", "normal")}
    <rect x="3" y="3" width="910" height="594" fill="none" stroke="#20213a" stroke-width="6"/>
  </svg>
  ${text(500, 1476, 26, `${p}`, "#20213a", "bold", "middle")}
</svg>\n`);
    }

    entries.push(
      `  { id: "orig-${chSlug}", type: "manga", title: ${JSON.stringify(fullTitle)}, series: ${JSON.stringify(s.title)}, volume: ${ch.num}, pages: ${pages},\n` +
      `    cover: "/originals/${chSlug}/000.svg", blurb: ${JSON.stringify(s.blurb)}, genre: ${JSON.stringify(s.genre)},\n` +
      `    urls: Array.from({ length: ${pages} }, (_, i) => \`/originals/${chSlug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 4 },`
    );
  }
}

const src = readFileSync(ORIG_JS, "utf8");
if (!src.includes("orig-v10-")) {
  const marker = "\n];\n";
  const idx = src.indexOf(marker);
  if (idx < 0) throw new Error("Could not find closing ]; of ORIGINALS");
  writeFileSync(ORIG_JS, src.slice(0, idx) + "\n" + entries.join("\n") + src.slice(idx));
  console.log(`Added ${entries.length} new directly-readable manga chapters (${entries.length * pages} SVG pages) to originals.js`);
} else {
  console.log(`Regenerated ${entries.length} manga chapter SVGs (already registered)`);
}
