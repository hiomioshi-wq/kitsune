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
  circle: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="270" r="150" fill="${c}"/><circle cx="458" cy="270" r="90" fill="${a}"/><circle cx="458" cy="270" r="38" fill="#fff4da"/>`,
  valley: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><circle cx="458" cy="180" r="90" fill="${a}"/><polygon points="0,600 0,240 420,510 420,600" fill="${c}"/><polygon points="916,600 916,220 496,510 496,600" fill="#1d243b"/>`,
  beams: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><polygon points="458,0 140,600 320,600" fill="${a}" opacity=".22"/><polygon points="458,0 596,600 776,600" fill="${c}" opacity=".22"/><circle cx="458" cy="310" r="105" fill="${a}" opacity=".85"/>`,
  frame: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><rect x="150" y="90" width="616" height="420" rx="20" fill="${c}" opacity=".75" stroke="#fff4da" stroke-width="8"/><circle cx="458" cy="300" r="95" fill="${a}"/>`,
  terrace: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><rect x="0" y="340" width="916" height="90" fill="${c}" opacity=".6"/><rect x="0" y="420" width="916" height="95" fill="${c}" opacity=".85"/><rect x="0" y="505" width="916" height="95" fill="#182036"/><circle cx="240" cy="175" r="78" fill="${a}"/>`,
  stars: (c, a, d) => `<rect width="916" height="600" fill="${d}"/><g fill="${a}"><circle cx="150" cy="120" r="9"/><circle cx="330" cy="190" r="6"/><circle cx="510" cy="110" r="12"/><circle cx="690" cy="170" r="7"/><circle cx="790" cy="290" r="9"/></g><path d="M0 440 Q280 370 560 445 T916 400 V600 H0Z" fill="${c}"/>`,
};

const MOTIFS = Object.keys(ART);
const PALETTES = [
  ["#161b34", "#ff6b6b", "#ffd166"],
  ["#13263a", "#74b9ff", "#ffeaa7"],
  ["#182d29", "#55efc4", "#f6b93b"],
  ["#261a30", "#fd79a8", "#a29bfe"],
  ["#281d22", "#f3a683", "#e55039"],
  ["#0e1326", "#00d2d3", "#ff9ff3"],
  ["#1e2234", "#feca57", "#60a3bc"],
  ["#1a2534", "#78e08f", "#f8c291"],
];

const ADJ = [
  "Blue", "Red", "Gold", "Pale", "Warm", "Cool", "Soft", "Bold",
  "Deep", "High", "Wild", "Calm", "Slow", "Fast", "Late", "Early",
  "North", "South", "East", "West", "Upper", "Lower", "Inner", "Outer",
  "First", "Last", "Next", "Lost", "Found", "Open", "Folded", "Woven",
  "Painted", "Carved", "Pressed", "Tied", "Stitched", "Mended", "Gilded", "Smoked",
];
const NOUN = [
  "Lantern", "Window", "Garden", "Harbor", "Station", "Bridge", "Village", "Market",
  "Kitchen", "Bakery", "Teashop", "Bookshop", "Library", "Archive", "Gallery", "Studio",
  "Compass", "Journal", "Letter", "Parcel", "Ticket", "Ribbon", "Button", "Needle",
  "Mirror", "Candle", "Kettle", "Teapot", "Vessel", "Saucer", "Basket", "Satchel",
  "Banner", "Pennant", "Chime", "Whistle", "Flute", "Violin", "Record", "Radio",
];
const GENRES = [
  "Slice of Life", "Fantasy", "Sci-Fi", "Mystery", "Romance", "Adventure",
  "Action", "Cozy", "Yokai", "Cyberpunk", "Historical", "Sports",
  "Music", "Cooking", "Supernatural", "Steampunk", "Comedy", "Drama",
];
const ARCS = [
  ["Opening", "A gentle spark wakes up the quiet street.", "Everything shifts with the very first frame."],
  ["Detour", "Following the sign leads somewhere unexpected.", "Two strangers trade maps and smiles."],
  ["Peak", "The sky turns bright above the overlook.", "Every thread draws into a single knot."],
  ["Rest", "A warm pause catches the smallest clue.", "Laughter softens the turning point."],
  ["Closing", "Evening settles quietly over the roof.", "The next volume waits on the shelf."],
];

const entries = [];
const used = new Set();
for (let i = 0; i < 120; i++) {
  const adj = ADJ[i % ADJ.length];
  const noun = NOUN[(i * 13 + Math.floor(i / ADJ.length)) % NOUN.length];
  const tag = i >= 80 ? " III" : i >= 40 ? " II" : "";
  const series = `${adj} ${noun}${tag}`;
  let slug = `v9-${series.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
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
if (!src.includes("orig-v9-")) {
  const marker = "\n];\n";
  const idx = src.indexOf(marker);
  if (idx < 0) throw new Error("Could not find closing ]; of ORIGINALS");
  writeFileSync(ORIG_JS, src.slice(0, idx) + "\n" + entries.join("\n") + src.slice(idx));
  console.log(`Added ${entries.length} new directly-readable manga chapters (${entries.length * 6} SVG pages) to originals.js`);
} else {
  console.log(`Regenerated ${entries.length} manga chapter SVGs (already registered)`);
}
