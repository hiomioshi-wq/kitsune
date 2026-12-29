// Grand Lantern Night Market & Sky Observatory for Kitsune World
// A major interactive expansion featuring:
//   1. Rotating Night Market Stalls (4 artisan stalls, Hot Item 2x demand, Buy/Sell/Use)
//   2. Spirit Koi Pond (live animated fishing minigame, 16 species/treasures, combos)
//   3. Charm & Tea Workshop (8 craftable charms & brews, Artisan Level, equippable buffs)
//   4. Sky Observatory (interactive constellation tracing canvas, 6 constellations, shooting stars)
//   5. Omikuji Fortune Shrine & Lantern Wish Wheel (fortunes, purification, daily free spin)
//   6. Chronicle & Mastery (8 claimable milestones, live world ambience & fireworks burst)
//
// Mounts cleanly alongside requested-features.js, world-expansion.js,
// hypno-civilians.js, fire-npcs.js, clone-npcs.js, and shapeshifters.js
// without modifying the prebuilt world.bundle.js.

import { esc, toast, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_night_market_v1";
const STYLE_ID = "kw-nm-style";
const todayIso = () => new Date().toISOString().slice(0, 10);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- DATA: Market Items & Stalls ----------
const STALLS = [
  { id: "tea", name: "Yuzu Tea House", icon: "🍵", host: "Lady Hina", color: "#f59e0b" },
  { id: "paper", name: "Paper & Ink Booth", icon: "🖌️", host: "Scribe Ren", color: "#c084fc" },
  { id: "curio", name: "Curio & Relic Cart", icon: "🔮", host: "Old Tanu", color: "#38bdf8" },
  { id: "bakery", name: "Lantern Bakery", icon: "🍡", host: "Mochi-san", color: "#fb7185" },
];

const MARKET_ITEMS = [
  { id: "yuzu_tea", stall: "tea", name: "Yuzu Honey Tea", icon: "🍵", price: 22, sell: 12, rarity: "common", kind: "consume", xp: 12, coins: 0, desc: "Warm citrus steam. Grants +12 Artisan XP & gentle glow." },
  { id: "matcha_mist", stall: "tea", name: "Moonwake Matcha", icon: "🫖", price: 38, sell: 22, rarity: "uncommon", kind: "consume", xp: 24, coins: 8, desc: "Whisked under lantern light. +24 XP & +8 bonus coins." },
  { id: "ginger_cider", stall: "tea", name: "Ember Ginger Cider", icon: "🥂", price: 30, sell: 17, rarity: "common", kind: "ingredient", desc: "Spiced market brew used in warming charms." },
  { id: "star_oolong", stall: "tea", name: "Starlight Oolong", icon: "✨", price: 65, sell: 40, rarity: "rare", kind: "consume", xp: 45, coins: 15, desc: "Rare high-mountain leaf. +45 XP & triggers a star shower." },

  { id: "washi_sheet", stall: "paper", name: "Gold-Fleck Washi", icon: "📜", price: 18, sell: 10, rarity: "common", kind: "ingredient", desc: "Handmade mulberry paper flecked with leaf gold." },
  { id: "fox_stamp", stall: "paper", name: "Fox Wax Seal", icon: "🦊", price: 42, sell: 26, rarity: "uncommon", kind: "ingredient", desc: "Carved vermilion seal prized by shrine couriers." },
  { id: "indigo_ink", stall: "paper", name: "Midnight Indigo Ink", icon: "🖋️", price: 54, sell: 33, rarity: "rare", kind: "ingredient", desc: "Shimmering ink brewed with crushed firefly moss." },
  { id: "lucky_bookmark", stall: "paper", name: "Pressed Sakura Mark", icon: "🌸", price: 28, sell: 16, rarity: "common", kind: "consume", xp: 18, coins: 5, desc: "A fragrant keepsake for your current chapter." },

  { id: "river_pearl", stall: "curio", name: "River Mist Pearl", icon: "🫧", price: 48, sell: 30, rarity: "uncommon", kind: "ingredient", desc: "Cool pearl pulled from beneath the willow bridge." },
  { id: "brass_bell", stall: "curio", name: "Shrine Wind Bell", icon: "🔔", price: 62, sell: 38, rarity: "rare", kind: "ingredient", desc: "Chimes whenever a spirit koi leaps nearby." },
  { id: "star_shard", stall: "curio", name: "Fallen Star Shard", icon: "💫", price: 90, sell: 58, rarity: "mythic", kind: "ingredient", desc: "Still faintly warm from the midnight sky." },
  { id: "jade_bead", stall: "curio", name: "Carved Jade Bead", icon: "🟢", price: 34, sell: 20, rarity: "uncommon", kind: "ingredient", desc: "Smooth river jade strung on crimson thread." },

  { id: "sakura_mochi", stall: "bakery", name: "Sakura Mochi", icon: "🍡", price: 16, sell: 9, rarity: "common", kind: "consume", xp: 10, coins: 4, desc: "Soft pink rice cake wrapped in a salted leaf." },
  { id: "fox_bun", stall: "bakery", name: "Sweet Kitsune Bun", icon: "🥐", price: 26, sell: 15, rarity: "common", kind: "consume", xp: 16, coins: 6, desc: "Flaky custard bun shaped like fox ears." },
  { id: "honey_dango", stall: "bakery", name: "Festival Honey Dango", icon: "🍢", price: 36, sell: 21, rarity: "uncommon", kind: "consume", xp: 22, coins: 10, desc: "Three warm skewers glazed in golden syrup." },
  { id: "moon_cake", stall: "bakery", name: "Midnight Mooncake", icon: "🥮", price: 58, sell: 36, rarity: "rare", kind: "consume", xp: 40, coins: 20, desc: "Stamped with a crescent fox. Big festival cheer!" },
];

// ---------- DATA: Spirit Koi Pond ----------
const FISH_DEX = [
  { id: "minnow", name: "River Minnow", icon: "🐟", rarity: "common", minCm: 8, maxCm: 16, value: 12, xp: 8 },
  { id: "goldfish", name: "Lantern Goldfish", icon: "🐠", rarity: "common", minCm: 11, maxCm: 22, value: 16, xp: 10 },
  { id: "paper_koi", name: "Paper Koi", icon: "🎏", rarity: "common", minCm: 20, maxCm: 38, value: 20, xp: 12 },
  { id: "moss_carp", name: "Moss Carp", icon: "🐟", rarity: "common", minCm: 24, maxCm: 44, value: 22, xp: 14 },
  { id: "jade_loach", name: "Jade Loach", icon: "🐍", rarity: "common", minCm: 15, maxCm: 30, value: 18, xp: 12 },
  { id: "sakura_betta", name: "Sakura Betta", icon: "🌸", rarity: "uncommon", minCm: 12, maxCm: 24, value: 30, xp: 18 },
  { id: "amber_eel", name: "Amber Ribbon Eel", icon: "〰️", rarity: "uncommon", minCm: 32, maxCm: 64, value: 36, xp: 20 },
  { id: "cloud_catfish", name: "Cloud Catfish", icon: "☁️", rarity: "uncommon", minCm: 30, maxCm: 58, value: 34, xp: 19 },
  { id: "lost_cup", name: "Lost Teacup", icon: "🍵", rarity: "uncommon", minCm: 9, maxCm: 14, value: 38, xp: 22 },
  { id: "ghost_koi", name: "Ghost Koi", icon: "👻", rarity: "rare", minCm: 38, maxCm: 72, value: 60, xp: 32 },
  { id: "moon_jelly", name: "Lantern Moonjelly", icon: "🪼", rarity: "rare", minCm: 18, maxCm: 40, value: 65, xp: 35 },
  { id: "brass_compass", name: "Sunken Compass", icon: "🧭", rarity: "rare", minCm: 10, maxCm: 16, value: 72, xp: 38 },
  { id: "starlit_koi", name: "Starlit Koi", icon: "✨", rarity: "rare", minCm: 42, maxCm: 80, value: 78, xp: 40 },
  { id: "ninetail_fish", name: "Nine-Tail Spiritfish", icon: "🦊", rarity: "mythic", minCm: 58, maxCm: 112, value: 145, xp: 75 },
  { id: "dragonling", name: "Celestial Dragonling", icon: "🐉", rarity: "mythic", minCm: 66, maxCm: 130, value: 165, xp: 85 },
  { id: "midnight_pearl", name: "Midnight Oyster Pearl", icon: "🔮", rarity: "mythic", minCm: 14, maxCm: 28, value: 155, xp: 80 },
];

// ---------- DATA: Craftable Charms & Keepsakes ----------
const RECIPES = [
  {
    id: "crane_charm", name: "Origami Crane Charm", icon: "🕊️", rarity: "common",
    buff: "coin", buffLabel: "+20% Sell & Shard Coins", sell: 55, xp: 30,
    ingredients: { washi_sheet: 1, ginger_cider: 1 },
    desc: "Folded with warm paper for luck at every market stall.",
  },
  {
    id: "koi_talisman", name: "Whispering Koi Talisman", icon: "🎏", rarity: "uncommon",
    buff: "fish", buffLabel: "+Rare Bite Chance", sell: 92, xp: 45,
    ingredients: { river_pearl: 1, jade_bead: 1 },
    desc: "Draws curious rare fish and shimmering pond treasures.",
  },
  {
    id: "ember_lantern", name: "Fox-Seal Paper Lantern", icon: "🏮", rarity: "uncommon",
    buff: "xp", buffLabel: "+30% Artisan XP", sell: 105, xp: 52,
    ingredients: { washi_sheet: 2, fox_stamp: 1 },
    desc: "Cast with warm vermilion wax. Brightens night walks.",
  },
  {
    id: "indigo_scroll", name: "Star-Chart Scroll", icon: "🗺️", rarity: "rare",
    buff: "stardust", buffLabel: "+1 Bonus Stardust", sell: 138, xp: 68,
    ingredients: { indigo_ink: 1, washi_sheet: 1 },
    desc: "Traces faint silver paths between hidden constellations.",
  },
  {
    id: "bell_amulet", name: "Shrine Echo Amulet", icon: "🔔", rarity: "rare",
    buff: "fish", buffLabel: "+Rare Bite Chance", sell: 150, xp: 75,
    ingredients: { brass_bell: 1, fox_stamp: 1 },
    desc: "Each gentle ring calms the water before a big catch.",
  },
  {
    id: "star_crown", name: "Astral Kitsune Brooch", icon: "👑", rarity: "mythic",
    buff: "coin", buffLabel: "+20% Sell & Shard Coins", sell: 240, xp: 120,
    ingredients: { star_shard: 1, indigo_ink: 1, brass_bell: 1 },
    desc: "A festival centerpiece that hums softly when stars fall.",
  },
  {
    id: "moon_brew", name: "Moon-Pearl Elixir", icon: "🧪", rarity: "rare",
    buff: "xp", buffLabel: "+30% Artisan XP", sell: 145, xp: 70,
    ingredients: { river_pearl: 1, ginger_cider: 2 },
    desc: "Luminous tea-tonic prized by midnight stargazers.",
  },
  {
    id: "celestial_fan", name: "Twilight Silk Fan", icon: "🪭", rarity: "mythic",
    buff: "stardust", buffLabel: "+1 Bonus Stardust", sell: 260, xp: 130,
    ingredients: { star_shard: 1, jade_bead: 2, washi_sheet: 1 },
    desc: "Painted with drifting lantern boats and foxfire trails.",
  },
];

// ---------- DATA: Sky Observatory Constellations ----------
const CONSTELLATIONS = [
  {
    id: "kitsune", name: "The Nine-Tail Fox", icon: "🦊", color: "#fbbf24", stardust: 4, coins: 65,
    lore: "Seen highest during winter festivals. Legend says tracing its tail keeps lost readers warm.",
    stars: [[0.2, 0.72], [0.32, 0.56], [0.46, 0.48], [0.6, 0.36], [0.72, 0.24], [0.65, 0.52], [0.8, 0.58]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]],
  },
  {
    id: "crane", name: "The Paper Crane", icon: "🕊️", color: "#a78bfa", stardust: 3, coins: 50,
    lore: "Wings folded from pale cloudlight, carrying quiet wishes across the sleeping bay.",
    stars: [[0.18, 0.44], [0.38, 0.5], [0.52, 0.28], [0.58, 0.62], [0.82, 0.42], [0.46, 0.76]],
    edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5]],
  },
  {
    id: "lantern_boat", name: "The Lantern Boat", icon: "⛵", color: "#38bdf8", stardust: 3, coins: 55,
    lore: "Drifts silently above the cedar ridge whenever a reader finishes a beloved trilogy.",
    stars: [[0.22, 0.64], [0.42, 0.72], [0.68, 0.7], [0.8, 0.56], [0.52, 0.42], [0.52, 0.2]],
    edges: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [5, 3]],
  },
  {
    id: "cat", name: "The Sleeping Cat", icon: "🐈", color: "#f472b6", stardust: 3, coins: 50,
    lore: "Curled tight above the rooftop bakery, purring soft meteors into the chimneys.",
    stars: [[0.28, 0.38], [0.38, 0.22], [0.5, 0.36], [0.68, 0.44], [0.76, 0.66], [0.52, 0.72], [0.3, 0.62]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
  },
  {
    id: "kettle", name: "The Tea Kettle", icon: "🫖", color: "#34d399", stardust: 4, coins: 60,
    lore: "Its rising steam is said to become the morning fog over the bamboo grove.",
    stars: [[0.24, 0.58], [0.38, 0.44], [0.6, 0.44], [0.72, 0.58], [0.58, 0.74], [0.36, 0.74], [0.74, 0.32]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6]],
  },
  {
    id: "torii", name: "The Midnight Torii", icon: "⛩️", color: "#fb7185", stardust: 5, coins: 85,
    lore: "The oldest gate in the night sky. Only appears clearly when your heart is unhurried.",
    stars: [[0.18, 0.26], [0.5, 0.26], [0.82, 0.26], [0.3, 0.44], [0.7, 0.44], [0.3, 0.76], [0.7, 0.76]],
    edges: [[0, 1], [1, 2], [3, 4], [3, 5], [4, 6], [0, 3], [2, 4]],
  },
];

// ---------- DATA: Omikuji Fortunes & Wheel ----------
const FORTUNES = [
  { tier: "Great Blessing (Daikichi)", color: "#fbbf24", bad: false, coins: 40, xp: 30, verse: "Every lantern you pass tonight leans slightly closer to light your way.", mood: "Uplifting fantasy or cozy adventure", luckyColor: "Marigold Gold" },
  { tier: "Middle Blessing (Chukichi)", color: "#34d399", bad: false, coins: 26, xp: 20, verse: "A small detour beside the river turns into the best chapter of the week.", mood: "Warm slice-of-life or mystery", luckyColor: "Jade Mist" },
  { tier: "Small Blessing (Shokichi)", color: "#38bdf8", bad: false, coins: 18, xp: 14, verse: "Patience brews the sweetest tea; wait one more ripple before you pull.", mood: "Reflective fiction or short essays", luckyColor: "Lantern Blue" },
  { tier: "Gentle Patience (Suekichi)", color: "#c084fc", bad: true, coins: 8, xp: 10, verse: "The road fogs tonight, yet the stepping stones beneath your boots hold true.", mood: "Atmospheric noir or slow-burn lore", luckyColor: "Plum Dusk" },
  { tier: "Turn the Tide (Kyo)", color: "#fb7185", bad: true, coins: 6, xp: 8, verse: "Tie this slip to the shrine cord—misfortune prefers the wind to your pocket.", mood: "Comfort reread with hot tea", luckyColor: "Vermilion Silk" },
];

const WHEEL_PRIZES = [
  { label: "+45 Coins", icon: "🪙", color: "#f59e0b", type: "coins", amount: 45 },
  { label: "Washi x2", icon: "📜", color: "#a78bfa", type: "item", itemId: "washi_sheet", amount: 2 },
  { label: "+2 Stardust", icon: "✨", color: "#38bdf8", type: "stardust", amount: 2 },
  { label: "Fox Seal", icon: "🦊", color: "#fb7185", type: "item", itemId: "fox_stamp", amount: 1 },
  { label: "+80 Coins", icon: "💰", color: "#fbbf24", type: "coins", amount: 80 },
  { label: "Star Shard", icon: "💫", color: "#c084fc", type: "item", itemId: "star_shard", amount: 1 },
  { label: "Mooncake", icon: "🥮", color: "#f472b6", type: "item", itemId: "moon_cake", amount: 1 },
  { label: "+3 Stardust", icon: "🌠", color: "#34d399", type: "stardust", amount: 3 },
];

const MILESTONES = [
  { id: "m_fish1", title: "First Ripple", desc: "Catch your first fish or treasure", icon: "🎣", coins: 35, stardust: 1, check: (s) => s.totalCatches >= 1 },
  { id: "m_fish5", title: "Pond Regular", desc: "Discover 5 unique pond species", icon: "🐟", coins: 75, stardust: 2, check: (s) => Object.keys(s.fishCaught).length >= 5 },
  { id: "m_fish12", title: "Master of the Koi Pond", desc: "Discover 12 unique pond species", icon: "🐉", coins: 180, stardust: 5, check: (s) => Object.keys(s.fishCaught).length >= 12 },
  { id: "m_craft1", title: "Spark of the Craft", desc: "Craft your first charm or keepsake", icon: "⚗️", coins: 50, stardust: 1, check: (s) => s.itemsCrafted >= 1 },
  { id: "m_craft5", title: "Night Market Artisan", desc: "Craft 5 charms at the Workshop", icon: "🏮", coins: 120, stardust: 3, check: (s) => s.itemsCrafted >= 5 },
  { id: "m_sky1", title: "First Constellation", desc: "Trace 1 constellation in the Sky", icon: "🔭", coins: 65, stardust: 2, check: (s) => s.constellationsDone.length >= 1 },
  { id: "m_sky6", title: "Architect of Stars", desc: "Trace all 6 constellations", icon: "🌌", coins: 240, stardust: 6, check: (s) => s.constellationsDone.length >= CONSTELLATIONS.length },
  { id: "m_fortune", title: "Shrine Pilgrim", desc: "Draw an Omikuji fortune & spin the wheel", icon: "⛩️", coins: 60, stardust: 2, check: (s) => s.fortunesDrawn >= 1 && s.wheelSpins >= 1 },
];

const ARTISAN_RANKS = [
  [0, "Market Wanderer"],
  [80, "Lantern Browser"],
  [200, "Teahouse Regular"],
  [380, "Koi Whisperer"],
  [620, "Charm Maker"],
  [950, "Sky Cartographer"],
  [1400, "Festival Grandmaster"],
];

const RARITY_COLOR = {
  common: "#cbd5e1",
  uncommon: "#34d399",
  rare: "#38bdf8",
  mythic: "#fbbf24",
};

const getItem = (id) => MARKET_ITEMS.find((x) => x.id === id) || RECIPES.find((x) => x.id === id);
const getRank = (xp) => {
  let name = ARTISAN_RANKS[0][1];
  for (const [req, label] of ARTISAN_RANKS) {
    if (xp >= req) name = label;
  }
  return name;
};

function defaultState() {
  return {
    coins: 180,
    stardust: 3,
    xp: 0,
    hotItemId: pick(MARKET_ITEMS).id,
    marketSeed: Date.now(),
    stallFilter: "all",
    bag: { washi_sheet: 2, ginger_cider: 1, sakura_mochi: 1 },
    equippedCharm: null,
    fishCaught: {}, // { [fishId]: { count, bestCm } }
    totalCatches: 0,
    fishCombo: 0,
    itemsCrafted: 0,
    constellationsDone: [],
    activeConstellationId: "kitsune",
    fortunesDrawn: 0,
    lastFortune: null,
    fortuneTied: false,
    wheelSpins: 0,
    lastFreeSpinDay: "",
    claimedMilestones: [],
    ambienceOn: true,
    starShardsOn: true,
    log: [
      { at: Date.now(), icon: "🏮", text: "The Grand Lantern Night Market opened its gates." },
    ],
  };
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = STYLE_ID;
  st.textContent = `
    .kw-nm-canvas {
      position: fixed; inset: 0; pointer-events: none; z-index: 42;
    }
    .kw-nm-shard {
      position: fixed; z-index: 58; cursor: pointer; user-select: none;
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 11px; border-radius: 999px;
      background: radial-gradient(circle at 30% 30%, rgba(254, 240, 138, 0.95), rgba(245, 158, 11, 0.85));
      color: #1e1306; font-weight: 700; font-size: 12px;
      border: 1px solid rgba(255, 251, 235, 0.9);
      box-shadow: 0 0 22px rgba(251, 191, 36, 0.72), 0 6px 18px rgba(0, 0, 0, 0.35);
      animation: kwNmFloat 2.8s ease-in-out infinite;
      transition: transform 0.16s ease;
    }
    .kw-nm-shard:hover { transform: scale(1.12); }
    @keyframes kwNmFloat {
      0%, 100% { transform: translateY(0px) rotate(-2deg); }
      50% { transform: translateY(-7px) rotate(2deg); }
    }
    .kw-nm-dock {
      position: fixed; right: 16px; bottom: 354px; z-index: 65;
      display: inline-flex; align-items: center; gap: 8px;
      padding: 8px 13px; border-radius: 999px; cursor: pointer;
      background: linear-gradient(135deg, rgba(36, 20, 48, 0.92), rgba(76, 29, 44, 0.92));
      color: #fef3c7; border: 1px solid rgba(251, 191, 36, 0.45);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.42), 0 0 18px rgba(251, 191, 36, 0.2);
      backdrop-filter: blur(10px);
      font-size: 12.5px; font-weight: 600;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .kw-nm-dock:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5), 0 0 22px rgba(251, 191, 36, 0.35);
    }
    .kw-nm-badge {
      padding: 1px 6px; border-radius: 999px;
      background: rgba(251, 191, 36, 0.2); color: #fde68a;
      font-size: 11px; font-weight: 700;
    }
    .kw-nm-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px;
      width: min(440px, calc(100vw - 28px)); z-index: 78;
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 18px;
      background: linear-gradient(180deg, rgba(20, 14, 30, 0.96), rgba(14, 11, 24, 0.97));
      border: 1px solid rgba(251, 191, 36, 0.3);
      color: #f8fafc;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(14px);
      font-family: inherit;
    }
    .kw-nm-drawer[hidden] { display: none !important; }
    .kw-nm-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 13px 16px;
      background: linear-gradient(90deg, rgba(120, 53, 15, 0.35), rgba(88, 28, 135, 0.35));
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-nm-stats {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 7px 14px; font-size: 11.5px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .kw-nm-pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.08); color: #fef3c7; font-weight: 600;
    }
    .kw-nm-tabs {
      display: grid; grid-template-columns: repeat(6, 1fr); gap: 3px;
      padding: 8px 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-nm-tab {
      border: 1px solid transparent; border-radius: 10px;
      background: rgba(255, 255, 255, 0.05); color: #cbd5e1;
      padding: 6px 2px; font-size: 10.5px; font-weight: 600;
      cursor: pointer; text-align: center; transition: all 0.14s ease;
    }
    .kw-nm-tab:hover { background: rgba(255, 255, 255, 0.11); color: #fff; }
    .kw-nm-tab.is-active {
      background: rgba(251, 191, 36, 0.22);
      border-color: rgba(251, 191, 36, 0.55);
      color: #fef3c7;
    }
    .kw-nm-body {
      flex: 1; overflow-y: auto; padding: 12px 14px 18px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .kw-nm-card {
      border-radius: 13px; padding: 11px 12px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.09);
    }
    .kw-nm-hot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 9px 12px; border-radius: 12px;
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.2), rgba(244, 63, 94, 0.2));
      border: 1px solid rgba(251, 191, 36, 0.42);
      font-size: 12px;
    }
    .kw-nm-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .kw-nm-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kw-nm-btn {
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.09); color: #f8fafc;
      border-radius: 9px; padding: 5px 10px; font-size: 11.5px; font-weight: 600;
      cursor: pointer; transition: all 0.14s ease;
    }
    .kw-nm-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.18); }
    .kw-nm-btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .kw-nm-btn-gold {
      background: linear-gradient(135deg, #f59e0b, #d97706);
      border-color: rgba(254, 243, 199, 0.45); color: #1a1004;
    }
    .kw-nm-btn-gold:hover:not(:disabled) { filter: brightness(1.1); }
    .kw-nm-btn-sky {
      background: linear-gradient(135deg, #0ea5e9, #6366f1);
      border-color: rgba(224, 242, 254, 0.35); color: #fff;
    }
    .kw-nm-btn-rose {
      background: linear-gradient(135deg, #f43f5e, #db2777);
      border-color: rgba(255, 228, 230, 0.35); color: #fff;
    }
    .kw-nm-muted { color: #94a3b8; font-size: 11.5px; }
    .kw-nm-chip {
      display: inline-block; padding: 1px 6px; border-radius: 999px;
      font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em;
      background: rgba(255, 255, 255, 0.09);
    }
    .kw-nm-canvas-box {
      position: relative; border-radius: 14px; overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #0a1020;
    }
    .kw-nm-pond-canvas, .kw-nm-sky-canvas {
      display: block; width: 100%; height: 196px; cursor: pointer;
    }
    .kw-nm-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .kw-nm-wheel-wrap {
      display: flex; align-items: center; justify-content: center; padding: 8px 0;
    }
    .kw-nm-wheel-pointer {
      position: absolute; top: 2px; left: 50%; transform: translateX(-50%);
      font-size: 16px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.6)); z-index: 2;
    }
    @media (max-width: 640px) {
      .kw-nm-dock { right: 12px; bottom: 332px; padding: 7px 11px; font-size: 12px; }
    }
  `;
  document.head.appendChild(st);
}

export function mountNightMarket(view) {
  injectStyles();

  let disposed = false;
  let state = defaultState();
  let activeTab = "market";
  let rafId = null;
  let shardTimer = null;
  let pondRaf = null;
  let skyRaf = null;

  // Fishing minigame ephemeral state
  let fishPhase = "idle"; // idle | waiting | bite | caught
  let fishTimer = null;
  let fishLastCatch = null;
  let fishRipples = [];
  let fishBobberY = 0;

  // Observatory ephemeral state
  let tracedIdx = 0;
  let shootingStars = [];
  let skySparkles = [];

  // Wheel ephemeral state
  let wheelSpinning = false;
  let wheelAngle = 0;
  let lastWheelPrize = null;

  // Particle layer on main viewport
  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "kw-nm-canvas";
  const fxCtx = fxCanvas.getContext("2d");
  let particles = [];
  let lanterns = [];

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCanvas.style.width = `${window.innerWidth}px`;
    fxCanvas.style.height = `${window.innerHeight}px`;
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener("resize", resizeFx);

  function seedLanterns() {
    lanterns = Array.from({ length: 10 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 4 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.18 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      hue: pick(["#fbbf24", "#fb923c", "#fde047", "#f472b6"]),
    }));
  }
  seedLanterns();

  function spawnBurst(x, y, count = 28, palette = ["#fde047", "#fb923c", "#f472b6", "#38bdf8", "#a78bfa"]) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.6 + Math.random() * 4.4;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.9,
        life: 1,
        decay: 0.012 + Math.random() * 0.018,
        size: 2.5 + Math.random() * 4,
        color: pick(palette),
      });
    }
  }

  function launchFestivalFireworks() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (disposed) return;
        spawnBurst(
          w * (0.2 + Math.random() * 0.6),
          h * (0.18 + Math.random() * 0.35),
          36
        );
      }, i * 240);
    }
    toast("Festival fireworks launched over Kitsune World!");
  }

  function tickFx(now) {
    if (disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    fxCtx.clearRect(0, 0, w, h);

    if (state.ambienceOn) {
      for (const l of lanterns) {
        l.x += l.vx + Math.sin(now * 0.001 + l.phase) * 0.16;
        l.y += l.vy;
        if (l.y < -20) { l.y = h + 20; l.x = Math.random() * w; }
        if (l.x < -20) l.x = w + 20;
        if (l.x > w + 20) l.x = -20;

        const pulse = 0.5 + 0.5 * Math.sin(now * 0.002 + l.phase);
        const grad = fxCtx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r * 3.4);
        grad.addColorStop(0, l.hue);
        grad.addColorStop(0.45, "rgba(251, 191, 36, 0.22)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        fxCtx.globalAlpha = 0.28 + pulse * 0.26;
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(l.x, l.y, l.r * 3.4, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
    rafId = requestAnimationFrame(tickFx);
  }

  // Wandering Star Shard collectible
  const shardEl = document.createElement("button");
  shardEl.type = "button";
  shardEl.className = "kw-nm-shard";
  shardEl.hidden = true;
  shardEl.innerHTML = `💫 <span>Star Shard</span>`;

  function placeShard() {
    if (disposed || !state.starShardsOn) { shardEl.hidden = true; return; }
    const x = 40 + Math.random() * Math.max(120, window.innerWidth - 240);
    const y = 90 + Math.random() * Math.max(120, window.innerHeight - 280);
    shardEl.style.left = `${x}px`;
    shardEl.style.top = `${y}px`;
    shardEl.hidden = false;
  }

  function hasBuff(kind) {
    if (!state.equippedCharm) return false;
    const r = RECIPES.find((x) => x.id === state.equippedCharm);
    return r?.buff === kind;
  }

  function addLog(icon, text) {
    state.log.unshift({ at: Date.now(), icon, text });
    if (state.log.length > 30) state.log.length = 30;
  }

  function grantXp(base) {
    const gain = hasBuff("xp") ? Math.round(base * 1.3) : base;
    state.xp += gain;
    return gain;
  }

  function grantCoins(base) {
    const gain = hasBuff("coin") ? Math.round(base * 1.2) : base;
    state.coins += gain;
    return gain;
  }

  function grantStardust(base) {
    const gain = hasBuff("stardust") ? base + 1 : base;
    state.stardust += gain;
    return gain;
  }

  function save() {
    kvSet(KV_KEY, state);
  }

  // Dock button
  const dock = document.createElement("button");
  dock.type = "button";
  dock.className = "kw-nm-dock";

  // Drawer
  const drawer = document.createElement("aside");
  drawer.className = "kw-nm-drawer";
  drawer.hidden = true;
  drawer.setAttribute("aria-label", "Night Market & Sky Observatory");

  function claimableCount() {
    return MILESTONES.filter((m) => !state.claimedMilestones.includes(m.id) && m.check(state)).length;
  }

  function renderDock() {
    const ready = claimableCount();
    dock.innerHTML = `
      <span>🏮</span>
      <span>Night Market</span>
      <span class="kw-nm-badge">${state.coins}🪙${ready ? ` · ${ready}!` : ""}</span>
    `;
  }

  function renderDrawer() {
    const rank = getRank(state.xp);
    const hot = getItem(state.hotItemId) || MARKET_ITEMS[0];
    const charm = state.equippedCharm ? RECIPES.find((r) => r.id === state.equippedCharm) : null;
    const ready = claimableCount();

    const tabs = [
      ["market", "🏮 Market"],
      ["pond", "🎣 Pond"],
      ["craft", "⚗️ Craft"],
      ["sky", "🔭 Sky"],
      ["shrine", "⛩️ Shrine"],
      ["log", `📜 Log${ready ? ` (${ready})` : ""}`],
    ];

    let bodyHtml = "";
    if (activeTab === "market") bodyHtml = renderMarketTab(hot);
    else if (activeTab === "pond") bodyHtml = renderPondTab();
    else if (activeTab === "craft") bodyHtml = renderCraftTab();
    else if (activeTab === "sky") bodyHtml = renderSkyTab();
    else if (activeTab === "shrine") bodyHtml = renderShrineTab();
    else bodyHtml = renderLogTab();

    drawer.innerHTML = `
      <div class="kw-nm-head">
        <div>
          <div style="font-weight:700;font-size:15px">🏮 Night Market & Sky Observatory</div>
          <div class="kw-nm-muted">${esc(rank)} · ${state.xp} Artisan XP</div>
        </div>
        <button class="kw-nm-btn" data-nm-close aria-label="Close">✕</button>
      </div>
      <div class="kw-nm-stats">
        <span class="kw-nm-pill">🪙 ${state.coins} Coins</span>
        <span class="kw-nm-pill">✨ ${state.stardust} Stardust</span>
        <span class="kw-nm-pill">🐟 ${Object.keys(state.fishCaught).length}/${FISH_DEX.length}</span>
        ${charm ? `<span class="kw-nm-pill" style="background:rgba(251,191,36,0.18)">${charm.icon} ${esc(charm.buffLabel)}</span>` : ""}
      </div>
      <div class="kw-nm-tabs">
        ${tabs.map(([id, label]) => `
          <button class="kw-nm-tab ${activeTab === id ? "is-active" : ""}" data-nm-tab="${id}">${label}</button>
        `).join("")}
      </div>
      <div class="kw-nm-body">${bodyHtml}</div>
    `;

    // Bind live canvases if visible
    cancelAnimationFrame(pondRaf);
    cancelAnimationFrame(skyRaf);
    if (!drawer.hidden && activeTab === "pond") startPondCanvas();
    if (!drawer.hidden && activeTab === "sky") startSkyCanvas();
  }

  function renderMarketTab(hot) {
    const filtered = state.stallFilter === "all"
      ? MARKET_ITEMS
      : MARKET_ITEMS.filter((i) => i.stall === state.stallFilter);

    const bagEntries = Object.entries(state.bag).filter(([, qty]) => qty > 0);

    return `
      <div class="kw-nm-hot">
        <div>
          <div style="font-weight:700;color:#fde68a">🔥 Hot Demand: ${hot.icon} ${esc(hot.name)}</div>
          <div class="kw-nm-muted">Selling for <strong>2× coins</strong> (${hot.sell * 2}🪙 each) right now!</div>
        </div>
        <button class="kw-nm-btn" data-nm-rotate-hot>Refresh</button>
      </div>

      <div class="kw-nm-row">
        <button class="kw-nm-btn ${state.stallFilter === "all" ? "kw-nm-btn-gold" : ""}" data-nm-stall="all">All Stalls</button>
        ${STALLS.map((s) => `
          <button class="kw-nm-btn ${state.stallFilter === s.id ? "kw-nm-btn-gold" : ""}" data-nm-stall="${s.id}">${s.icon} ${esc(s.name.split(" ")[0])}</button>
        `).join("")}
      </div>

      ${filtered.map((item) => {
        const qty = state.bag[item.id] || 0;
        const isHot = item.id === state.hotItemId;
        const sellVal = item.sell * (isHot ? 2 : 1);
        return `
          <div class="kw-nm-card" style="border-left:3px solid ${RARITY_COLOR[item.rarity]}">
            <div class="kw-nm-between">
              <div>
                <div style="font-weight:600;font-size:13px">${item.icon} ${esc(item.name)} <span class="kw-nm-chip" style="color:${RARITY_COLOR[item.rarity]}">${item.rarity}</span></div>
                <div class="kw-nm-muted">${esc(item.desc)}</div>
              </div>
              <span class="kw-nm-pill" style="font-size:11px">Bag: ${qty}</span>
            </div>
            <div class="kw-nm-row" style="margin-top:8px">
              <button class="kw-nm-btn kw-nm-btn-gold" data-nm-buy="${item.id}" ${state.coins < item.price ? "disabled" : ""}>Buy ${item.price}🪙</button>
              <button class="kw-nm-btn" data-nm-sell="${item.id}" ${qty < 1 ? "disabled" : ""}>Sell ${sellVal}🪙${isHot ? " 🔥" : ""}</button>
              ${item.kind === "consume" ? `<button class="kw-nm-btn kw-nm-btn-sky" data-nm-use="${item.id}" ${qty < 1 ? "disabled" : ""}>Use</button>` : ""}
            </div>
          </div>
        `;
      }).join("")}

      ${bagEntries.length ? `
        <div class="kw-nm-card">
          <div style="font-weight:700;font-size:12.5px;margin-bottom:6px">🎒 Your Night Market Satchel</div>
          <div class="kw-nm-row">
            ${bagEntries.map(([id, qty]) => {
              const it = getItem(id);
              return it ? `<span class="kw-nm-pill">${it.icon} ${esc(it.name)} ×${qty}</span>` : "";
            }).join("")}
          </div>
        </div>
      ` : ""}
    `;
  }

  function renderPondTab() {
    const caughtCount = Object.keys(state.fishCaught).length;
    const btnLabel = fishPhase === "waiting"
      ? "Waiting for a bite…"
      : fishPhase === "bite"
        ? "🎣 REEL NOW!"
        : "Cast Line";

    return `
      <div class="kw-nm-card">
        <div class="kw-nm-between" style="margin-bottom:6px">
          <div>
            <div style="font-weight:700">🎣 Spirit Koi Pond</div>
            <div class="kw-nm-muted">Cast your line, watch for ripples, and reel during the golden splash!</div>
          </div>
          <span class="kw-nm-pill">Combo ×${state.fishCombo}</span>
        </div>
        <div class="kw-nm-canvas-box">
          <canvas class="kw-nm-pond-canvas" id="kw-nm-pond-canvas"></canvas>
        </div>
        <div class="kw-nm-row" style="margin-top:9px;justify-content:space-between">
          <button class="kw-nm-btn ${fishPhase === "bite" ? "kw-nm-btn-rose" : "kw-nm-btn-sky"}" data-nm-cast ${fishPhase === "waiting" ? "disabled" : ""}>${btnLabel}</button>
          <span class="kw-nm-muted">${caughtCount}/${FISH_DEX.length} species · ${state.totalCatches} total catches</span>
        </div>
        ${fishLastCatch ? `
          <div style="margin-top:9px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.06);font-size:12px">
            Last catch: <strong>${fishLastCatch.icon} ${esc(fishLastCatch.name)}</strong> (${fishLastCatch.cm} cm) ·
            <span style="color:${RARITY_COLOR[fishLastCatch.rarity]}">${fishLastCatch.rarity}</span> ·
            +${fishLastCatch.coins}🪙 +${fishLastCatch.xp} XP
          </div>
        ` : ""}
      </div>

      <div class="kw-nm-card">
        <div style="font-weight:700;margin-bottom:6px">📖 Pond Collection Log</div>
        <div class="kw-nm-grid-2">
          ${FISH_DEX.map((f) => {
            const rec = state.fishCaught[f.id];
            return `
              <div style="padding:7px 8px;border-radius:9px;background:rgba(255,255,255,0.04);border-left:2px solid ${rec ? RARITY_COLOR[f.rarity] : "rgba(255,255,255,0.12)"};font-size:11.5px">
                <div>${rec ? f.icon : "❔"} <strong>${rec ? esc(f.name) : "Undiscovered"}</strong></div>
                <div class="kw-nm-muted">${rec ? `Best: ${rec.bestCm} cm · ×${rec.count}` : f.rarity}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderCraftTab() {
    return `
      <div class="kw-nm-card">
        <div style="font-weight:700">⚗️ Charm & Tea Workshop</div>
        <div class="kw-nm-muted">Combine market curios to craft charms you can equip for live buffs or sell for profit.</div>
      </div>
      ${RECIPES.map((r) => {
        const canCraft = Object.entries(r.ingredients).every(([id, need]) => (state.bag[id] || 0) >= need);
        const owned = state.bag[r.id] || 0;
        const equipped = state.equippedCharm === r.id;
        return `
          <div class="kw-nm-card" style="border-left:3px solid ${RARITY_COLOR[r.rarity]}">
            <div class="kw-nm-between">
              <div>
                <div style="font-weight:600;font-size:13px">${r.icon} ${esc(r.name)} <span class="kw-nm-chip" style="color:${RARITY_COLOR[r.rarity]}">${r.rarity}</span></div>
                <div class="kw-nm-muted">${esc(r.desc)}</div>
                <div style="font-size:11.5px;color:#fde68a;margin-top:3px">Buff: ${esc(r.buffLabel)}</div>
              </div>
              <span class="kw-nm-pill">Owned: ${owned}</span>
            </div>
            <div class="kw-nm-row" style="margin-top:7px">
              ${Object.entries(r.ingredients).map(([id, need]) => {
                const it = getItem(id);
                const have = state.bag[id] || 0;
                const ok = have >= need;
                return `<span class="kw-nm-pill" style="color:${ok ? "#86efac" : "#fca5a5"};font-size:11px">${it?.icon || "📦"} ${esc(it?.name || id)} ${have}/${need}</span>`;
              }).join("")}
            </div>
            <div class="kw-nm-row" style="margin-top:8px">
              <button class="kw-nm-btn kw-nm-btn-gold" data-nm-craft="${r.id}" ${canCraft ? "" : "disabled"}>Craft (+${r.xp} XP)</button>
              <button class="kw-nm-btn ${equipped ? "kw-nm-btn-sky" : ""}" data-nm-equip="${r.id}" ${owned < 1 ? "disabled" : ""}>${equipped ? "Equipped ✓" : "Equip"}</button>
              <button class="kw-nm-btn" data-nm-sell-craft="${r.id}" ${owned < 1 ? "disabled" : ""}>Sell ${r.sell}🪙</button>
            </div>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderSkyTab() {
    const active = CONSTELLATIONS.find((c) => c.id === state.activeConstellationId) || CONSTELLATIONS[0];
    const done = state.constellationsDone.includes(active.id);
    return `
      <div class="kw-nm-card">
        <div class="kw-nm-between" style="margin-bottom:6px">
          <div>
            <div style="font-weight:700">🔭 Sky Observatory</div>
            <div class="kw-nm-muted">${done ? "Constellation completed! Enjoy its starlight or choose another." : `Click pulsing star #${tracedIdx + 1} of ${active.stars.length} to trace lines!`}</div>
          </div>
          <span class="kw-nm-pill">${state.constellationsDone.length}/${CONSTELLATIONS.length}</span>
        </div>
        <div class="kw-nm-canvas-box">
          <canvas class="kw-nm-sky-canvas" id="kw-nm-sky-canvas"></canvas>
        </div>
        <div class="kw-nm-between" style="margin-top:8px">
          <div>
            <strong style="color:${active.color}">${active.icon} ${esc(active.name)}</strong>
            <div class="kw-nm-muted">${esc(active.lore)}</div>
          </div>
          ${done ? `<span class="kw-nm-pill" style="color:#86efac">✓ Mapped</span>` : `<span class="kw-nm-pill">+${active.stardust}✨ · +${active.coins}🪙</span>`}
        </div>
      </div>

      <div class="kw-nm-grid-2">
        ${CONSTELLATIONS.map((c) => {
          const isDone = state.constellationsDone.includes(c.id);
          const isSel = c.id === active.id;
          return `
            <button class="kw-nm-card" data-nm-sky="${c.id}" style="text-align:left;cursor:pointer;border-color:${isSel ? c.color : "rgba(255,255,255,0.1)"}">
              <div style="font-weight:600;font-size:12.5px">${c.icon} ${esc(c.name)}</div>
              <div class="kw-nm-muted">${isDone ? "✓ Completed" : `${c.stars.length} stars · +${c.stardust}✨`}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderShrineTab() {
    const freeSpin = state.lastFreeSpinDay !== todayIso();
    const f = state.lastFortune;
    return `
      <div class="kw-nm-card">
        <div class="kw-nm-between">
          <div>
            <div style="font-weight:700">⛩️ Bamboo Omikuji Shrine</div>
            <div class="kw-nm-muted">Shake the wooden cylinder for a poetic fortune & daily reading mood.</div>
          </div>
          <button class="kw-nm-btn kw-nm-btn-gold" data-nm-fortune>Draw Slip</button>
        </div>
        ${f ? `
          <div style="margin-top:10px;padding:10px;border-radius:11px;background:rgba(255,255,255,0.06);border-left:3px solid ${f.color}">
            <div style="font-weight:700;color:${f.color}">${esc(f.tier)}</div>
            <div style="font-style:italic;margin:4px 0;font-size:12.5px">"${esc(f.verse)}"</div>
            <div class="kw-nm-muted">Mood: ${esc(f.mood)} · Lucky Color: ${esc(f.luckyColor)} · #${f.luckyNumber}</div>
            ${f.bad && !state.fortuneTied ? `<button class="kw-nm-btn kw-nm-btn-rose" style="margin-top:7px" data-nm-tie>Tie to Shrine Cord (+20🪙 Purify)</button>` : ""}
            ${state.fortuneTied && f.bad ? `<div style="margin-top:6px;font-size:11.5px;color:#86efac">✓ Tied to the shrine cord. Gentle winds carry it away.</div>` : ""}
          </div>
        ` : ""}
      </div>

      <div class="kw-nm-card">
        <div class="kw-nm-between" style="margin-bottom:6px">
          <div>
            <div style="font-weight:700">🎡 Lantern Wish Wheel</div>
            <div class="kw-nm-muted">${freeSpin ? "Your daily FREE spin is ready!" : "Spin again for 25 coins."}</div>
          </div>
          <button class="kw-nm-btn kw-nm-btn-sky" data-nm-spin ${wheelSpinning || (!freeSpin && state.coins < 25) ? "disabled" : ""}>
            ${freeSpin ? "Free Spin!" : "Spin (25🪙)"}
          </button>
        </div>
        <div class="kw-nm-wheel-wrap" style="position:relative">
          <div class="kw-nm-wheel-pointer">🔻</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;width:100%;margin-top:16px">
            ${WHEEL_PRIZES.map((p, i) => `
              <div style="padding:7px 4px;border-radius:9px;text-align:center;font-size:10.5px;background:rgba(255,255,255,0.05);border:1px solid ${lastWheelPrize?.idx === i ? p.color : "rgba(255,255,255,0.09)"}">
                <div style="font-size:15px">${p.icon}</div>
                <div>${esc(p.label)}</div>
              </div>
            `).join("")}
          </div>
        </div>
        ${lastWheelPrize ? `<div class="kw-nm-muted" style="text-align:center;color:#fde68a">Won: <strong>${lastWheelPrize.icon} ${esc(lastWheelPrize.label)}</strong>!</div>` : ""}
      </div>
    `;
  }

  function renderLogTab() {
    return `
      <div class="kw-nm-card">
        <div class="kw-nm-between">
          <div style="font-weight:700">✨ Live World Effects</div>
          <button class="kw-nm-btn kw-nm-btn-gold" data-nm-fireworks>🎆 Launch Fireworks</button>
        </div>
        <div class="kw-nm-row" style="margin-top:8px">
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
            <input type="checkbox" data-nm-ambience ${state.ambienceOn ? "checked" : ""}/> Floating Lantern Glow
          </label>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;cursor:pointer">
            <input type="checkbox" data-nm-shards ${state.starShardsOn ? "checked" : ""}/> Wandering Star Shards
          </label>
        </div>
      </div>

      <div class="kw-nm-card">
        <div style="font-weight:700;margin-bottom:6px">🏆 Milestones (${state.claimedMilestones.length}/${MILESTONES.length})</div>
        ${MILESTONES.map((m) => {
          const done = m.check(state);
          const claimed = state.claimedMilestones.includes(m.id);
          return `
            <div class="kw-nm-between" style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.07);font-size:12px">
              <div>
                <strong>${m.icon} ${esc(m.title)}</strong>
                <div class="kw-nm-muted">${esc(m.desc)}</div>
              </div>
              ${claimed
                ? `<span class="kw-nm-pill" style="color:#86efac">✓ Claimed</span>`
                : done
                  ? `<button class="kw-nm-btn kw-nm-btn-gold" data-nm-claim="${m.id}">Claim +${m.coins}🪙</button>`
                  : `<span class="kw-nm-muted">+${m.coins}🪙 +${m.stardust}✨</span>`}
            </div>
          `;
        }).join("")}
      </div>

      <div class="kw-nm-card">
        <div style="font-weight:700;margin-bottom:6px">📜 Market Chronicle</div>
        ${state.log.slice(0, 14).map((e) => `
          <div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px">
            <span>${e.icon}</span> ${esc(e.text)}
          </div>
        `).join("")}
      </div>
    `;
  }

  // ---------- LIVE CANVAS: Spirit Koi Pond ----------
  function startPondCanvas() {
    const canvas = drawer.querySelector("#kw-nm-pond-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, rect.width || 380);
    const h = 196;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const koi = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * w,
      y: 35 + Math.random() * (h - 70),
      vx: (i % 2 === 0 ? 1 : -1) * (0.45 + Math.random() * 0.5),
      color: pick(["#fb923c", "#fde047", "#f472b6", "#e2e8f0", "#38bdf8"]),
      size: 6 + Math.random() * 4,
    }));

    function drawPond(now) {
      if (disposed || activeTab !== "pond" || drawer.hidden) return;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0f2c3f");
      bg.addColorStop(1, "#081926");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Gentle koi silhouettes
      for (const k of koi) {
        k.x += k.vx;
        if (k.x < -20) k.x = w + 20;
        if (k.x > w + 20) k.x = -20;
        ctx.save();
        ctx.translate(k.x, k.y + Math.sin(now * 0.002 + k.x * 0.03) * 3);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = k.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, k.size * 1.8, k.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating lily pads
      ctx.globalAlpha = 0.72;
      for (const [lx, ly, lr] of [[w * 0.16, h * 0.25, 18], [w * 0.84, h * 0.74, 21], [w * 0.76, h * 0.22, 13]]) {
        ctx.fillStyle = "#166534";
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0.25, Math.PI * 2 - 0.25);
        ctx.lineTo(lx, ly);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Ripples
      for (let i = fishRipples.length - 1; i >= 0; i--) {
        const r = fishRipples[i];
        r.rad += r.speed;
        r.alpha -= 0.018;
        if (r.alpha <= 0) { fishRipples.splice(i, 1); continue; }
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Fishing bobber
      const bx = w * 0.5;
      const by = h * 0.52 + Math.sin(now * 0.004) * 3 + fishBobberY;
      if (fishPhase === "waiting" || fishPhase === "bite") {
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.moveTo(w * 0.1, 0);
        ctx.quadraticCurveTo(w * 0.34, by * 0.35, bx, by);
        ctx.stroke();

        ctx.fillStyle = fishPhase === "bite" ? "#fb7185" : "#ef4444";
        ctx.beginPath();
        ctx.arc(bx, by, fishPhase === "bite" ? 9 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(bx, by + 2, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (fishPhase === "bite") {
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 15px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("SPLASH! TAP REEL!", bx, by - 20);
        }
      } else {
        ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
        ctx.font = "600 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Tap pond or 'Cast Line' to fish", bx, h * 0.5);
      }

      pondRaf = requestAnimationFrame(drawPond);
    }

    canvas.onclick = () => triggerFishAction();
    pondRaf = requestAnimationFrame(drawPond);
  }

  function triggerFishAction() {
    if (fishPhase === "idle" || fishPhase === "caught") {
      fishPhase = "waiting";
      fishBobberY = 0;
      fishRipples.push({ x: 190, y: 102, rad: 6, speed: 1.4, alpha: 0.9, color: "#7dd3fc" });
      renderDrawer();
      clearTimeout(fishTimer);
      fishTimer = setTimeout(() => {
        if (disposed || fishPhase !== "waiting") return;
        fishPhase = "bite";
        fishBobberY = 10;
        fishRipples.push({ x: 190, y: 102, rad: 4, speed: 2.3, alpha: 1, color: "#fef08a" });
        fishRipples.push({ x: 190, y: 102, rad: 10, speed: 1.8, alpha: 0.9, color: "#fb7185" });
        renderDrawer();
      }, 1500 + Math.random() * 2000);
      return;
    }
    if (fishPhase === "bite") {
      clearTimeout(fishTimer);
      const rareBoost = hasBuff("fish") ? 0.14 : 0;
      const roll = Math.random();
      const tier = roll < 0.07 + rareBoost * 0.4
        ? "mythic"
        : roll < 0.24 + rareBoost
          ? "rare"
          : roll < 0.56
            ? "uncommon"
            : "common";
      const pool = FISH_DEX.filter((f) => f.rarity === tier);
      const catchObj = pick(pool);
      const cm = Math.round(catchObj.minCm + Math.random() * (catchObj.maxCm - catchObj.minCm));
      state.fishCombo += 1;
      const comboBonus = Math.min(state.fishCombo - 1, 5) * 4;
      const coins = grantCoins(catchObj.value + comboBonus);
      const xp = grantXp(catchObj.xp);
      state.totalCatches += 1;
      const prev = state.fishCaught[catchObj.id] || { count: 0, bestCm: 0 };
      state.fishCaught[catchObj.id] = { count: prev.count + 1, bestCm: Math.max(prev.bestCm, cm) };
      fishLastCatch = { ...catchObj, cm, coins, xp };
      fishPhase = "caught";
      fishBobberY = 0;
      addLog(catchObj.icon, `Caught ${catchObj.name} (${cm} cm) for +${coins} coins.`);
      spawnBurst(window.innerWidth - 220, 260, tier === "mythic" ? 36 : 18);
      toast(`${catchObj.icon} Caught ${catchObj.name}! +${coins}🪙`);
      save();
      renderAll();
    }
  }

  // ---------- LIVE CANVAS: Sky Observatory ----------
  function startSkyCanvas() {
    const canvas = drawer.querySelector("#kw-nm-sky-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, rect.width || 380);
    const h = 196;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const active = CONSTELLATIONS.find((c) => c.id === state.activeConstellationId) || CONSTELLATIONS[0];
    const bgStars = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 1.4,
      p: Math.random() * Math.PI * 2,
    }));

    function drawSky(now) {
      if (disposed || activeTab !== "sky" || drawer.hidden) return;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#090b1f");
      bg.addColorStop(1, "#1a1134");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Background twinkle stars
      for (const s of bgStars) {
        ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 + s.p));
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Occasional shooting stars
      if (Math.random() < 0.008 && shootingStars.length < 2) {
        shootingStars.push({ x: Math.random() * w * 0.5, y: Math.random() * h * 0.4, vx: 4.5, vy: 1.9, life: 1 });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx; ss.y += ss.vy; ss.life -= 0.018;
        if (ss.life <= 0) { shootingStars.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(254, 240, 138, ${ss.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 6, ss.y - ss.vy * 6);
        ctx.stroke();
      }

      const isDone = state.constellationsDone.includes(active.id);
      // Constellation lines
      ctx.strokeStyle = active.color;
      ctx.lineWidth = isDone ? 2.4 : 1.7;
      for (const [a, b] of active.edges) {
        const show = isDone || (a < tracedIdx && b < tracedIdx);
        ctx.globalAlpha = show ? 0.9 : 0.16;
        ctx.beginPath();
        ctx.moveTo(active.stars[a][0] * w, active.stars[a][1] * h);
        ctx.lineTo(active.stars[b][0] * w, active.stars[b][1] * h);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Constellation stars
      active.stars.forEach(([sx, sy], idx) => {
        const px = sx * w;
        const py = sy * h;
        const mapped = isDone || idx < tracedIdx;
        const next = !isDone && idx === tracedIdx;
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
        if (next) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(px, py, 9 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = mapped ? active.color : next ? "#fef08a" : "#cbd5e1";
        ctx.beginPath();
        ctx.arc(px, py, mapped ? 5.5 : next ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        if (!isDone) {
          ctx.fillStyle = "#fff";
          ctx.font = "bold 10px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(idx + 1), px, py - 10);
        }
      });

      // Click sparkles
      for (let i = skySparkles.length - 1; i >= 0; i--) {
        const sp = skySparkles[i];
        sp.x += sp.vx; sp.y += sp.vy; sp.life -= 0.03;
        if (sp.life <= 0) { skySparkles.splice(i, 1); continue; }
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = active.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      skyRaf = requestAnimationFrame(drawSky);
    }

    canvas.onclick = (e) => {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;

      // Bonus click on shooting star
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        if (Math.hypot(mx - ss.x, my - ss.y) < 28) {
          shootingStars.splice(i, 1);
          const sd = grantStardust(1);
          toast(`🌠 Wish caught! +${sd} Stardust`);
          addLog("🌠", "Caught a shooting star in the Sky Observatory.");
          save();
          renderAll();
          return;
        }
      }

      if (state.constellationsDone.includes(active.id)) return;
      const [sx, sy] = active.stars[tracedIdx];
      const px = sx * w;
      const py = sy * h;
      if (Math.hypot(mx - px, my - py) < 26) {
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2;
          skySparkles.push({ x: px, y: py, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, life: 1 });
        }
        tracedIdx += 1;
        if (tracedIdx >= active.stars.length) {
          state.constellationsDone.push(active.id);
          const sd = grantStardust(active.stardust);
          const coins = grantCoins(active.coins);
          grantXp(45);
          tracedIdx = 0;
          addLog("🔭", `Mapped constellation ${active.name} (+${sd} Stardust, +${coins} coins).`);
          spawnBurst(window.innerWidth - 220, 260, 32);
          toast(`✨ ${active.name} mapped! +${sd} Stardust · +${coins}🪙`);
          save();
        }
        renderAll();
      }
    };

    skyRaf = requestAnimationFrame(drawSky);
  }

  function renderAll() {
    renderDock();
    renderDrawer();
  }

  // ---------- EVENTS ----------
  dock.addEventListener("click", () => {
    drawer.hidden = !drawer.hidden;
    renderAll();
  });

  shardEl.addEventListener("click", () => {
    const rect = shardEl.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22, ["#fef08a", "#fbbf24", "#38bdf8"]);
    shardEl.hidden = true;
    const sd = grantStardust(1);
    const coins = grantCoins(18);
    grantXp(12);
    addLog("💫", `Collected a drifting Star Shard (+${sd} Stardust, +${coins} coins).`);
    toast(`💫 Star Shard collected! +${sd} Stardust · +${coins}🪙`);
    save();
    renderAll();
  });

  drawer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    if (btn.matches("[data-nm-close]")) {
      drawer.hidden = true;
      cancelAnimationFrame(pondRaf);
      cancelAnimationFrame(skyRaf);
      return;
    }
    if (btn.matches("[data-nm-tab]")) {
      activeTab = btn.dataset.nmTab;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-nm-stall]")) {
      state.stallFilter = btn.dataset.nmStall;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-nm-rotate-hot]")) {
      state.hotItemId = pick(MARKET_ITEMS).id;
      save();
      renderDrawer();
      return;
    }
    if (btn.matches("[data-nm-buy]")) {
      const it = MARKET_ITEMS.find((x) => x.id === btn.dataset.nmBuy);
      if (!it || state.coins < it.price) return;
      state.coins -= it.price;
      state.bag[it.id] = (state.bag[it.id] || 0) + 1;
      addLog(it.icon, `Bought ${it.name} for ${it.price} coins.`);
      toast(`Bought ${it.icon} ${it.name}`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-sell]")) {
      const it = MARKET_ITEMS.find((x) => x.id === btn.dataset.nmSell);
      if (!it || (state.bag[it.id] || 0) < 1) return;
      state.bag[it.id] -= 1;
      const isHot = it.id === state.hotItemId;
      const earned = grantCoins(it.sell * (isHot ? 2 : 1));
      addLog("🪙", `Sold ${it.name}${isHot ? " (HOT 2×)" : ""} for +${earned} coins.`);
      toast(`Sold ${it.name} for +${earned}🪙`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-use]")) {
      const it = MARKET_ITEMS.find((x) => x.id === btn.dataset.nmUse);
      if (!it || (state.bag[it.id] || 0) < 1) return;
      state.bag[it.id] -= 1;
      const xp = grantXp(it.xp || 12);
      const coins = it.coins ? grantCoins(it.coins) : 0;
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 22);
      addLog(it.icon, `Enjoyed ${it.name} (+${xp} XP${coins ? `, +${coins} coins` : ""}).`);
      toast(`Enjoyed ${it.icon} ${it.name}! +${xp} XP`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-cast]")) {
      triggerFishAction();
      return;
    }
    if (btn.matches("[data-nm-craft]")) {
      const r = RECIPES.find((x) => x.id === btn.dataset.nmCraft);
      if (!r) return;
      const ok = Object.entries(r.ingredients).every(([id, need]) => (state.bag[id] || 0) >= need);
      if (!ok) return;
      for (const [id, need] of Object.entries(r.ingredients)) state.bag[id] -= need;
      state.bag[r.id] = (state.bag[r.id] || 0) + 1;
      state.itemsCrafted += 1;
      const xp = grantXp(r.xp);
      addLog(r.icon, `Crafted ${r.name} (+${xp} Artisan XP).`);
      spawnBurst(window.innerWidth - 220, 300, 26);
      toast(`Crafted ${r.icon} ${r.name}! +${xp} XP`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-equip]")) {
      const r = RECIPES.find((x) => x.id === btn.dataset.nmEquip);
      if (!r || (state.bag[r.id] || 0) < 1) return;
      state.equippedCharm = state.equippedCharm === r.id ? null : r.id;
      toast(state.equippedCharm ? `Equipped ${r.icon} ${r.name}` : "Charm unequipped.");
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-sell-craft]")) {
      const r = RECIPES.find((x) => x.id === btn.dataset.nmSellCraft);
      if (!r || (state.bag[r.id] || 0) < 1) return;
      state.bag[r.id] -= 1;
      if (state.bag[r.id] === 0 && state.equippedCharm === r.id) state.equippedCharm = null;
      const earned = grantCoins(r.sell);
      addLog("🪙", `Sold crafted ${r.name} for +${earned} coins.`);
      toast(`Sold ${r.name} for +${earned}🪙`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-sky]")) {
      state.activeConstellationId = btn.dataset.nmSky;
      tracedIdx = 0;
      renderDrawer();
      return;
    }
    if (btn.matches("[data-nm-fortune]")) {
      const f = pick(FORTUNES);
      const luckyNumber = 1 + Math.floor(Math.random() * 99);
      state.lastFortune = { ...f, luckyNumber };
      state.fortuneTied = false;
      state.fortunesDrawn += 1;
      const coins = grantCoins(f.coins);
      const xp = grantXp(f.xp);
      addLog("⛩️", `Drew ${f.tier} (+${coins} coins, +${xp} XP).`);
      toast(`⛩️ ${f.tier}! +${coins}🪙`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-tie]")) {
      if (!state.lastFortune?.bad || state.fortuneTied) return;
      state.fortuneTied = true;
      const coins = grantCoins(20);
      spawnBurst(window.innerWidth - 220, 260, 20, ["#fbcfe8", "#fde047", "#ffffff"]);
      addLog("🎀", `Tied fortune slip to the shrine cord (+${coins} purification coins).`);
      toast(`Purified! +${coins}🪙`);
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-spin]")) {
      const freeSpin = state.lastFreeSpinDay !== todayIso();
      if (!freeSpin && state.coins < 25) return;
      if (freeSpin) state.lastFreeSpinDay = todayIso();
      else state.coins -= 25;
      wheelSpinning = true;
      renderDrawer();
      setTimeout(() => {
        if (disposed) return;
        wheelSpinning = false;
        const idx = Math.floor(Math.random() * WHEEL_PRIZES.length);
        const prize = WHEEL_PRIZES[idx];
        lastWheelPrize = { ...prize, idx };
        state.wheelSpins += 1;
        if (prize.type === "coins") grantCoins(prize.amount);
        else if (prize.type === "stardust") grantStardust(prize.amount);
        else state.bag[prize.itemId] = (state.bag[prize.itemId] || 0) + prize.amount;
        grantXp(15);
        addLog(prize.icon, `Lantern Wheel awarded ${prize.label}!`);
        spawnBurst(window.innerWidth - 220, 320, 24);
        toast(`🎡 Won ${prize.icon} ${prize.label}!`);
        save();
        renderAll();
      }, 420);
      return;
    }
    if (btn.matches("[data-nm-claim]")) {
      const m = MILESTONES.find((x) => x.id === btn.dataset.nmClaim);
      if (!m || state.claimedMilestones.includes(m.id) || !m.check(state)) return;
      state.claimedMilestones.push(m.id);
      const coins = grantCoins(m.coins);
      const sd = grantStardust(m.stardust);
      addLog("🏆", `Claimed milestone "${m.title}" (+${coins} coins, +${sd} Stardust).`);
      launchFestivalFireworks();
      save();
      renderAll();
      return;
    }
    if (btn.matches("[data-nm-fireworks]")) {
      launchFestivalFireworks();
    }
  });

  drawer.addEventListener("change", (e) => {
    if (e.target.matches("[data-nm-ambience]")) {
      state.ambienceOn = Boolean(e.target.checked);
      save();
    }
    if (e.target.matches("[data-nm-shards]")) {
      state.starShardsOn = Boolean(e.target.checked);
      if (!state.starShardsOn) shardEl.hidden = true;
      else placeShard();
      save();
    }
  });

  document.body.appendChild(fxCanvas);
  document.body.appendChild(shardEl);
  document.body.appendChild(dock);
  document.body.appendChild(drawer);

  kvGet(KV_KEY).then((saved) => {
    if (disposed) return;
    if (saved && typeof saved === "object") {
      state = { ...defaultState(), ...saved };
      state.bag = { ...defaultState().bag, ...(saved.bag || {}) };
    }
    renderAll();
    if (state.starShardsOn) placeShard();
  }).catch(() => renderAll());

  shardTimer = setInterval(() => {
    if (disposed || !state.starShardsOn || !shardEl.hidden) return;
    if (Math.random() < 0.7) placeShard();
  }, 45000);

  rafId = requestAnimationFrame(tickFx);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    cancelAnimationFrame(pondRaf);
    cancelAnimationFrame(skyRaf);
    clearInterval(shardTimer);
    clearTimeout(fishTimer);
    window.removeEventListener("resize", resizeFx);
    fxCanvas.remove();
    shardEl.remove();
    dock.remove();
    drawer.remove();
  };
}
