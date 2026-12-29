// Generates 120 more original manga series (5 chapters each = 600 chapters, 3,600 SVG pages)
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
  orbit: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="300" r="110" fill="${c}"/><ellipse cx="458" cy="300" rx="260" ry="50" fill="none" stroke="${a}" stroke-width="10" transform="rotate(-14 458 300)"/>`,
  waves: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="175" r="88" fill="${a}"/><path d="M0 340 Q150 265 305 340 T610 340 T916 330 V600 H0Z" fill="${c}"/><path d="M0 430 Q180 355 360 430 T720 430 T916 420 V600 H0Z" fill="#182a40"/>`,
  prism: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><polygon points="458,85 680,460 236,460" fill="${c}" opacity=".8"/><polygon points="458,155 615,435 301,435" fill="${a}" opacity=".75"/><circle cx="458" cy="315" r="46" fill="#fff4da"/>`,
  hills: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="700" cy="145" r="76" fill="${a}"/><path d="M0 430 Q230 280 480 430 T916 360 V600 H0Z" fill="${c}"/><path d="M0 490 Q310 380 620 495 T916 440 V600 H0Z" fill="#1f2538"/>`,
  halo: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="270" r="145" fill="none" stroke="${a}" stroke-width="22"/><circle cx="458" cy="270" r="88" fill="${c}"/><rect x="0" y="450" width="916" height="150" fill="#1b1f33"/>`,
  window: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><rect x="260" y="90" width="396" height="420" rx="18" fill="${c}" stroke="#fff4da" stroke-width="10"/><line x1="458" y1="90" x2="458" y2="510" stroke="#fff4da" stroke-width="8"/><line x1="260" y1="300" x2="656" y2="300" stroke="#fff4da" stroke-width="8"/><circle cx="360" cy="195" r="42" fill="${a}"/>`,
};

const MOTIFS = Object.keys(ART);
const PALETTES = [
  ["#171c36", "#ff6b6b", "#ffd166"],
  ["#14273c", "#74b9ff", "#ffeaa7"],
  ["#192e2a", "#55efc4", "#f6b93b"],
  ["#271b31", "#fd79a8", "#a29bfe"],
  ["#291e23", "#f3a683", "#e55039"],
  ["#0f1428", "#00d2d3", "#ff9ff3"],
  ["#1f2336", "#feca57", "#60a3bc"],
  ["#1b2636", "#78e08f", "#f8c291"],
];

const ADJ = [
  "Kumo", "Sora", "Kaze", "Yuki", "Hana", "Tsuki", "Hoshi", "Mori",
  "Kawa", "Umi", "Yama", "Aki", "Haru", "Natsu", "Fuyu", "Akane",
  "Aoi", "Kuro", "Shiro", "Midori", "Kohaku", "Sumire", "Tsubaki", "Momiji",
  "Sakura", "Kiri", "Shio", "Nami", "Taki", "Iwa", "Suzu", "Koma",
  "Tori", "Tsuru", "Kitsune", "Tanuki", "Usagi", "Kuma", "Neko", "Inu",
];
const NOUN = [
  "Note", "Song", "Map", "Key", "Bell", "Lamp", "Cup", "Bowl",
  "Coat", "Scarf", "Hat", "Shoe", "Boat", "Train", "Bike", "Kite",
  "Card", "Stamp", "Seal", "Book", "Page", "Ink", "Brush", "Pen",
  "Tea", "Cake", "Bread", "Soup", "Jam", "Honey", "Mint", "Yuzu",
  "Star", "Moon", "Cloud", "Rain", "Snow", "Mist", "Dawn", "Dusk",
];
const GENRES = [
  "Slice of Life", "Fantasy", "Sci-Fi", "Mystery", "Romance", "Adventure",
  "Action", "Cozy", "Yokai", "Cyberpunk", "Historical", "Sports",
  "Music", "Cooking", "Supernatural", "Steampunk", "Comedy", "Drama",
];
const ARCS = [
  ["Opening", "A bright chime echoes down the quiet lane.", "The first panel sets a gentle pace."],
  ["Discovery", "A folded sketch points toward the hill.", "Something unexpected waits behind the door."],
  ["Turning", "Evening wind sweeps across the bridge.", "Two paths cross at exactly the right moment."],
  ["Pause", "A warm cup steams beside the notebook.", "Every quiet detail finally connects."],
  ["Return", "Sunrise clears the harbor mist.", "Another volume waits just ahead."],
];

const entries = [];
const used = new Set();
for (let i = 0; i < 120; i++) {
  const adj = ADJ[i % ADJ.length];
  const noun = NOUN[(i * 11 + Math.floor(i / ADJ.length)) % NOUN.length];
  const tag = i >= 80 ? " III" : i >= 40 ? " II" : "";
  const series = `${adj} ${noun}${tag}`;
  let slug = `v8-${series.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  if (used.has(slug)) slug += `-${i}`;
  used.add(slug);
  const genre = GENRES[i % GENRES.length];
  const draw = ART[MOTIFS[i % MOTIFS.length]];
  const [sky, accent, color] = PALETTES[i % PALETTES.length];

  ARCS.forEach(([chName, b1, b2], ci) => {
    const vol = ci + 1;
    const chSlug = `${slug}-${vol}`;
    const dir = path.join(OUT_DIR, chSlug);
    mkdirSync(dir, { recursive: true });
    const fullTitle = `${series} · Ch. ${vol}: ${chName}`;
    const pages = 6;

    writeFileSync(path.join(dir, "000.svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <title>${esc(fullTitle)} · Cover</title>
  <rect width="1000" height="1500" fill="#fff4da"/>
  <g transform="scale(1.092 2.5)">${draw(color, accent, sky)}</g>
  <rect x="52" y="64" width="896" height="295" rx="14" fill="#181a2e" opacity=".92"/>
  ${text(92, 128, 28, `KITSUNE ORIGINALS · ${genre.toUpperCase()}`, accent)}
  ${text(92, 224, 58, series, "#fff4da")}
  ${text(92, 294, 38, `Ch. ${vol}: ${chName}`, color)}
  <rect x="52" y="1310" width="896" height="126" rx="12" fill="#181a2e" opacity=".88"/>
  ${text(92, 1366, 27, b1.slice(0, 62), "#fff4da", "normal")}
  ${text(92, 1408, 27, b2.slice(0, 62), "#fff4da", "normal")}
</svg>\n`);

    const beats = [
      [b1, `Part ${vol} of ${series}.`],
      [b2, "Details in the quiet frame carry the next turn."],
      ["Momentum builds.", "The scene opens wider than before."],
      ["Turning point.", "A simple gesture changes everything."],
      ["End of chapter.", vol < 5 ? `Next: Chapter ${vol + 1}.` : "Season complete · Kitsune Originals."],
    ];
    for (let p = 1; p < pages; p++) {
      const [l1, l2] = beats[p - 1];
      const split = p % 2 ? 640 : 720;
      writeFileSync(path.join(dir, `${String(p).padStart(3, "0")}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <title>${esc(fullTitle)} · Page ${p}</title>
  <rect width="1000" height="1500" fill="#fff4da"/>
  <svg x="42" y="38" width="916" height="${split}" viewBox="0 0 916 600" preserveAspectRatio="xMidYMid slice">
    ${draw(color, accent, sky)}
    <rect x="24" y="476" width="868" height="98" rx="10" fill="#fff4da" stroke="#20213a" stroke-width="4"/>
    ${text(48, 520, 29, l1)}
    ${text(48, 558, 24, `${series} · Ch. ${vol}: ${chName}`, "#4d4d68", "normal")}
    <rect x="3" y="3" width="910" height="594" fill="none" stroke="#20213a" stroke-width="6"/>
  </svg>
  <svg x="42" y="${58 + split}" width="916" height="${1368 - split}" viewBox="0 0 916 600" preserveAspectRatio="xMidYMid slice">
    ${draw(accent, color, sky)}
    <rect x="24" y="476" width="868" height="98" rx="10" fill="#fff4da" stroke="#20213a" stroke-width="4"/>
    ${text(48, 520, 29, l2)}
    ${text(48, 558, 24, p === pages - 1 ? "End of chapter · CC BY 4.0" : `Page ${p + 1} →`, "#4d4d68", "normal")}
    <rect x="3" y="3" width="910" height="594" fill="none" stroke="#20213a" stroke-width="6"/>
  </svg>
  ${text(500, 1476, 26, `${p}`, "#20213a", "bold", "middle")}
</svg>\n`);
    }

    entries.push(
      `  { id: "orig-${chSlug}", type: "manga", title: ${JSON.stringify(fullTitle)}, series: ${JSON.stringify(series)}, volume: ${vol}, pages: ${pages},\n` +
      `    cover: "/originals/${chSlug}/000.svg", blurb: ${JSON.stringify(`${b1} ${b2}`)}, genre: ${JSON.stringify(genre)},\n` +
      `    urls: Array.from({ length: ${pages} }, (_, i) => \`/originals/${chSlug}/\${String(i).padStart(3, "0")}.svg\`), minutes: 4 },`
    );
  });
}

const src = readFileSync(ORIG_JS, "utf8");
if (!src.includes("orig-v8-")) {
  const marker = "\n];\n";
  const idx = src.indexOf(marker);
  if (idx < 0) throw new Error("Could not find closing ]; of ORIGINALS");
  writeFileSync(ORIG_JS, src.slice(0, idx) + "\n" + entries.join("\n") + src.slice(idx));
  console.log(`Added ${entries.length} new directly-readable manga chapters (${entries.length * 6} SVG pages) to originals.js`);
} else {
  console.log(`Regenerated ${entries.length} manga chapter SVGs (already registered)`);
}
