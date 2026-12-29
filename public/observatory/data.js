// Kitsune Observatory — Constellation Catalog, Lore & Real Astronomy Calculations

export const CONSTELLATIONS = [
  {
    id: "kitsune",
    name: "Nine-Tailed Fox",
    jp: "九尾狐",
    season: "Autumn",
    color: "#fbbf24",
    rewardKoban: 60,
    rewardSparks: 45,
    rarity: "Mythic",
    lore: "Legend says the eldest fox guards the ridge where summer heat meets the first frost. Those who trace all nine arcs carry a calm voice through winter.",
    stars: [
      { id: "k0", name: "Snout", x: -0.34, y: -0.18, mag: 2.2 },
      { id: "k1", name: "Amber Eye", x: -0.26, y: -0.23, mag: 1.4 },
      { id: "k2", name: "Crown", x: -0.20, y: -0.30, mag: 2.0 },
      { id: "k3", name: "Ear Peak", x: -0.24, y: -0.37, mag: 2.6 },
      { id: "k4", name: "Shoulder", x: -0.15, y: -0.17, mag: 1.8 },
      { id: "k5", name: "Spine", x: -0.04, y: -0.14, mag: 2.1 },
      { id: "k6", name: "Hip", x: 0.04, y: -0.09, mag: 2.0 },
      { id: "k7", name: "Tail Crest", x: 0.14, y: -0.16, mag: 1.6 },
      { id: "k8", name: "Tail Flame", x: 0.18, y: -0.27, mag: 1.3 },
    ],
    edges: [[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,7],[7,8]],
  },
  {
    id: "torii",
    name: "Crimson Torii",
    jp: "朱鳥居",
    season: "Winter",
    color: "#fb7185",
    rewardKoban: 45,
    rewardSparks: 30,
    rarity: "Rare",
    lore: "Two parallel pillars bridge the mortal valley and the lantern sea. Watch for the faint red gleam beneath its upper beam on clear December nights.",
    stars: [
      { id: "t0", name: "West Tip", x: -0.70, y: -0.36, mag: 1.8 },
      { id: "t1", name: "East Tip", x: -0.44, y: -0.36, mag: 1.8 },
      { id: "t2", name: "West Lintel", x: -0.66, y: -0.28, mag: 2.2 },
      { id: "t3", name: "East Lintel", x: -0.48, y: -0.28, mag: 2.2 },
      { id: "t4", name: "West Base", x: -0.65, y: -0.08, mag: 2.4 },
      { id: "t5", name: "East Base", x: -0.49, y: -0.08, mag: 2.4 },
    ],
    edges: [[0,1],[2,3],[2,4],[3,5],[0,2],[1,3]],
  },
  {
    id: "lantern",
    name: "Midnight Lantern",
    jp: "宵灯籠",
    season: "Winter",
    color: "#f59e0b",
    rewardKoban: 40,
    rewardSparks: 25,
    rarity: "Common",
    lore: "Travelers arriving late to Foxhold look for this four-sided flame above the eastern pines to keep their footing on snowy stone steps.",
    stars: [
      { id: "l0", name: "Hook", x: 0.42, y: -0.40, mag: 2.5 },
      { id: "l1", name: "North Rim", x: 0.37, y: -0.32, mag: 2.0 },
      { id: "l2", name: "East Rim", x: 0.47, y: -0.32, mag: 2.0 },
      { id: "l3", name: "Wick", x: 0.42, y: -0.24, mag: 1.2 },
      { id: "l4", name: "South Rim", x: 0.38, y: -0.17, mag: 2.2 },
      { id: "l5", name: "Tassel", x: 0.46, y: -0.17, mag: 2.2 },
    ],
    edges: [[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,5]],
  },
  {
    id: "crane",
    name: "Paper Crane",
    jp: "折鶴",
    season: "Spring",
    color: "#38bdf8",
    rewardKoban: 50,
    rewardSparks: 35,
    rarity: "Rare",
    lore: "Folded from silver starlight and carried on high-altitude winds. Counting all seven stars is said to keep a distant friend safe through travel.",
    stars: [
      { id: "c0", name: "Beak", x: 0.24, y: -0.46, mag: 2.4 },
      { id: "c1", name: "Throat", x: 0.16, y: -0.40, mag: 2.1 },
      { id: "c2", name: "Left Wing", x: 0.02, y: -0.48, mag: 1.5 },
      { id: "c3", name: "Heart", x: 0.08, y: -0.35, mag: 1.6 },
      { id: "c4", name: "Right Wing", x: 0.12, y: -0.24, mag: 1.8 },
      { id: "c5", name: "Tail", x: -0.05, y: -0.28, mag: 2.3 },
    ],
    edges: [[0,1],[1,3],[3,2],[3,4],[3,5]],
  },
  {
    id: "koi",
    name: "Koi Stream",
    jp: "鯉川",
    season: "Summer",
    color: "#2dd4bf",
    rewardKoban: 45,
    rewardSparks: 30,
    rarity: "Common",
    lore: "A shimmering ribbon of blue-white stars swimming upstream toward the Milky Way. Fishers swear the carp leap higher when this arc peaks.",
    stars: [
      { id: "o0", name: "Nose", x: 0.62, y: -0.18, mag: 1.9 },
      { id: "o1", name: "Dorsal", x: 0.56, y: -0.24, mag: 2.1 },
      { id: "o2", name: "Belly", x: 0.56, y: -0.13, mag: 2.2 },
      { id: "o3", name: "Scale Bend", x: 0.66, y: -0.10, mag: 2.0 },
      { id: "o4", name: "Tail Fork N", x: 0.75, y: -0.16, mag: 2.4 },
      { id: "o5", name: "Tail Fork S", x: 0.74, y: -0.05, mag: 2.5 },
    ],
    edges: [[0,1],[0,2],[1,3],[2,3],[3,4],[3,5]],
  },
  {
    id: "kettle",
    name: "Tea Kettle",
    jp: "茶釜",
    season: "Autumn",
    color: "#fb923c",
    rewardKoban: 35,
    rewardSparks: 25,
    rarity: "Common",
    lore: "Steaming quietly over the western horizon. Bookshop keepers mark the start of evening tea when its spout dips below the ridge.",
    stars: [
      { id: "e0", name: "Lid", x: -0.34, y: 0.08, mag: 2.3 },
      { id: "e1", name: "West Rim", x: -0.41, y: 0.14, mag: 2.0 },
      { id: "e2", name: "East Rim", x: -0.27, y: 0.14, mag: 2.0 },
      { id: "e3", name: "West Base", x: -0.40, y: 0.24, mag: 2.2 },
      { id: "e4", name: "East Base", x: -0.28, y: 0.24, mag: 2.2 },
      { id: "e5", name: "Spout", x: -0.20, y: 0.11, mag: 2.4 },
    ],
    edges: [[0,1],[0,2],[1,3],[2,4],[3,4],[2,5]],
  },
  {
    id: "rabbit",
    name: "Moon Rabbit",
    jp: "月兎",
    season: "Spring",
    color: "#e2e8f0",
    rewardKoban: 55,
    rewardSparks: 40,
    rarity: "Rare",
    lore: "Pounding mochi in the quiet sea of silver light. Its long twin ears point faithfully toward the bright full moon each month.",
    stars: [
      { id: "r0", name: "Ear Tip A", x: -0.09, y: -0.58, mag: 2.0 },
      { id: "r1", name: "Ear Tip B", x: -0.02, y: -0.56, mag: 2.1 },
      { id: "r2", name: "Cheek", x: -0.06, y: -0.48, mag: 1.7 },
      { id: "r3", name: "Chest", x: -0.14, y: -0.42, mag: 2.0 },
      { id: "r4", name: "Haunch", x: -0.09, y: -0.34, mag: 2.2 },
      { id: "r5", name: "Paw", x: -0.19, y: -0.34, mag: 2.5 },
    ],
    edges: [[0,2],[1,2],[2,3],[3,4],[4,5]],
  },
  {
    id: "bell",
    name: "Storm Bell",
    jp: "風鈴",
    season: "Summer",
    color: "#a78bfa",
    rewardKoban: 50,
    rewardSparks: 35,
    rarity: "Rare",
    lore: "Hung beneath the eaves of the sky. On humid August nights, meteors radiate from its clapper like invisible summer wind.",
    stars: [
      { id: "b0", name: "Dome", x: 0.30, y: 0.04, mag: 1.8 },
      { id: "b1", name: "West Lip", x: 0.22, y: 0.16, mag: 2.1 },
      { id: "b2", name: "East Lip", x: 0.38, y: 0.16, mag: 2.1 },
      { id: "b3", name: "Clapper", x: 0.30, y: 0.22, mag: 1.4 },
      { id: "b4", name: "Paper Strip", x: 0.30, y: 0.31, mag: 2.6 },
    ],
    edges: [[0,1],[0,2],[1,2],[0,3],[3,4]],
  },
  {
    id: "brush",
    name: "Ink Brush",
    jp: "星筆",
    season: "Autumn",
    color: "#c084fc",
    rewardKoban: 45,
    rewardSparks: 30,
    rarity: "Common",
    lore: "The calligrapher's sky-tool. Scholars trace its slender handle before beginning a new notebook or writing sprint.",
    stars: [
      { id: "i0", name: "Finial", x: -0.78, y: 0.06, mag: 2.4 },
      { id: "i1", name: "Bamboo", x: -0.68, y: 0.11, mag: 2.0 },
      { id: "i2", name: "Ferrule", x: -0.58, y: 0.16, mag: 1.7 },
      { id: "i3", name: "Bristle N", x: -0.51, y: 0.14, mag: 2.3 },
      { id: "i4", name: "Ink Tip", x: -0.48, y: 0.22, mag: 1.5 },
    ],
    edges: [[0,1],[1,2],[2,3],[2,4],[3,4]],
  },
  {
    id: "boat",
    name: "Paper Boat",
    jp: "紙舟",
    season: "Summer",
    color: "#67e8f9",
    rewardKoban: 40,
    rewardSparks: 28,
    rarity: "Common",
    lore: "Set adrift on the river of night with a folded wish tucked beneath its tiny sail.",
    stars: [
      { id: "p0", name: "Mast", x: 0.02, y: 0.08, mag: 1.7 },
      { id: "p1", name: "Bow", x: -0.09, y: 0.18, mag: 2.1 },
      { id: "p2", name: "Stern", x: 0.13, y: 0.18, mag: 2.1 },
      { id: "p3", name: "Keel", x: 0.02, y: 0.25, mag: 2.2 },
    ],
    edges: [[0,1],[0,2],[1,3],[2,3],[1,2]],
  },
  {
    id: "snowbell",
    name: "Snow Bell",
    jp: "雪花",
    season: "Winter",
    color: "#a5f3fc",
    rewardKoban: 55,
    rewardSparks: 40,
    rarity: "Rare",
    lore: "Six crystal spokes hovering near the zenith. It appears brightest in the hushed hours between midnight and the first kettle whistle.",
    stars: [
      { id: "s0", name: "North", x: 0.60, y: -0.46, mag: 1.9 },
      { id: "s1", name: "Center", x: 0.60, y: -0.36, mag: 1.3 },
      { id: "s2", name: "South", x: 0.60, y: -0.26, mag: 1.9 },
      { id: "s3", name: "West", x: 0.50, y: -0.36, mag: 2.0 },
      { id: "s4", name: "East", x: 0.70, y: -0.36, mag: 2.0 },
    ],
    edges: [[0,1],[1,2],[3,1],[1,4]],
  },
  {
    id: "compass",
    name: "Astral Compass",
    jp: "星盤",
    season: "All Seasons",
    color: "#fde047",
    rewardKoban: 75,
    rewardSparks: 60,
    rarity: "Mythic",
    lore: "The oldest star-figure in the observatory vault. Every other constellation turns slowly around its steady northern needle.",
    stars: [
      { id: "a0", name: "Pole", x: -0.22, y: -0.58, mag: 1.0 },
      { id: "a1", name: "West Ring", x: -0.32, y: -0.48, mag: 2.0 },
      { id: "a2", name: "East Ring", x: -0.12, y: -0.48, mag: 2.0 },
      { id: "a3", name: "South Needle", x: -0.22, y: -0.39, mag: 1.6 },
    ],
    edges: [[0,1],[0,2],[1,3],[2,3],[0,3]],
  },
];

export const METEOR_SHOWERS = [
  { name: "Quadrantids", peakMonth: 1, peakDay: 3, zhr: 110, color: "#93c5fd", note: "Crisp blue-white winter streaks" },
  { name: "Lyrids", peakMonth: 4, peakDay: 22, zhr: 18, color: "#c4b5fd", note: "Swift spring fireballs with glowing trails" },
  { name: "Eta Aquariids", peakMonth: 5, peakDay: 6, zhr: 50, color: "#67e8f9", note: "Debris left by Halley's Comet" },
  { name: "Perseids", peakMonth: 8, peakDay: 12, zhr: 90, color: "#fde68a", note: "Warm summer spectacle with bright bolides" },
  { name: "Orionids", peakMonth: 10, peakDay: 21, zhr: 20, color: "#fbcfe8", note: "Fast autumn meteors across the midnight sky" },
  { name: "Leonids", peakMonth: 11, peakDay: 17, zhr: 15, color: "#34d399", note: "Emerald-tinted high-speed streaks" },
  { name: "Geminids", peakMonth: 12, peakDay: 14, zhr: 120, color: "#fbbf24", note: "Year's richest multicolored meteor shower" },
];

const SYNODIC_MONTH = 29.53058867;
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export function getMoonPhase(date = new Date()) {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_MS) / 86400000;
  const age = ((daysSince % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH; // 0..1
  const illumination = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);

  let name = "New Moon";
  let emoji = "🌑";
  if (phase < 0.0625 || phase >= 0.9375) { name = "New Moon"; emoji = "🌑"; }
  else if (phase < 0.1875) { name = "Waxing Crescent"; emoji = "🌒"; }
  else if (phase < 0.3125) { name = "First Quarter"; emoji = "🌓"; }
  else if (phase < 0.4375) { name = "Waxing Gibbous"; emoji = "🌔"; }
  else if (phase < 0.5625) { name = "Full Moon"; emoji = "🌕"; }
  else if (phase < 0.6875) { name = "Waning Gibbous"; emoji = "🌖"; }
  else if (phase < 0.8125) { name = "Last Quarter"; emoji = "🌗"; }
  else { name = "Waning Crescent"; emoji = "🌘"; }

  const daysToNew = Math.round((SYNODIC_MONTH - age) % SYNODIC_MONTH) || Math.round(SYNODIC_MONTH);
  const rawToFull = (SYNODIC_MONTH / 2 - age + SYNODIC_MONTH) % SYNODIC_MONTH;
  const daysToFull = Math.round(rawToFull);

  return { age, phase, illumination, name, emoji, daysToNew, daysToFull };
}

export function getUpcomingShowers(date = new Date()) {
  const year = date.getFullYear();
  return METEOR_SHOWERS.map((s) => {
    let target = new Date(year, s.peakMonth - 1, s.peakDay, 23, 0, 0);
    if (target.getTime() < date.getTime() - 86400000) {
      target = new Date(year + 1, s.peakMonth - 1, s.peakDay, 23, 0, 0);
    }
    const daysAway = Math.max(0, Math.ceil((target.getTime() - date.getTime()) / 86400000));
    return { ...s, target, daysAway };
  }).sort((a, b) => a.daysAway - b.daysAway);
}

const READINGS = [
  "Clear ink and quiet water. Finish one half-written idea before chasing the next spark.",
  "A small detour today leads to the chapter you were actually looking for.",
  "Keep your lantern low and your listening wide — someone nearby has good counsel.",
  "Favorable night for deep reading, bold sketches, and letting old clutter drift away.",
  "Momentum arrives quietly. Start with five unhurried minutes and let the current carry you.",
  "A silver wind favors curiosity. Open a book or topic you have never tried before.",
  "Rest sharpens sight more than haste. Tonight's sky rewards patience.",
];

export function getDailyReading(date = new Date(), discovered = 0) {
  const idx = (date.getFullYear() * 31 + date.getMonth() * 17 + date.getDate() + discovered) % READINGS.length;
  return READINGS[idx];
}
