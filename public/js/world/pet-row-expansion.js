// Pet Row Grand Boulevard — Huge Kitsune World Expansion (v2)
// Expands Pet Row with:
//   1. District Directory — browse & filter all 93 Pet Row shops (highlighting the 8 brand-new houses:
//      Meerkat Manor, Chinchilla Lounge, Lynx Lodge, Nudibranch Lagoon, Okapi Sanctuary,
//      Sugar-Glider Loft, Shoebill Marsh & Caracal Pavilion).
//   2. Boulevard Promenade — adopt & care for a live floating SVG companion right inside Kitsune World.
//   3. Grand Showcase Capsule & Treat Rush — 21 collectible stickers, rarity odds & interactive tap mini-game.
//   4. Showdown Arena — enter your companion in 4 themed talent contests with live animated race bars,
//      rival ambassadors, trophy ribbons (Gold/Silver/Bronze), and Paw Token payouts!
//   5. Folklore & Keeper's Tales — cozy short lore cards for all 8 new houses + 3 daily Keeper's Challenges.
//   6. Passport, Stamps & Parade — 12 claimable milestones, Mastery Ranks & live animated Pet Row Parade!
//
// Mounts cleanly alongside night-market.js and the other world modules without touching world.bundle.js.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";
import { HOUSES, HOUSE_BY_SLUG, housePetSvg } from "../xmas/houses/index.js";

const KV_KEY = "world_pet_row_blvd_v1";
const STYLE_ID = "kw-pr-style";
const NEW_SLUGS = new Set([
  "meerkats", "chinchillas", "lynxes", "nudibranchs",
  "okapis", "sugar_gliders", "shoebills", "caracals",
  "binturongs", "wombats", "tapirs", "kiwis",
  "pikas", "numbats", "servals",
  "manuls", "shoal_rays", "kiang",
  "qilin", "clouded_leopards",
  "armadillos", "tarsiers", "kakapos", "sable_antelopes", "sea_angels",
  "dugongs", "quolls",
  "markhors", "kakarikis", "margays",
  "viscachas", "genets", "potoos",
  "fennec_sprites", "rock_hyrax", "mandarin_ducks", "sky_whales",
  "tree_kangaroos", "snow_owls", "prism_kitsunes",
  "dumbo_octopuses", "leaf_sheep", "sand_cats", "kinkajous",
]);

const EGG_TIERS = [
  { id: "meadow", name: "Meadow Egg", icon: "🥚", cost: 40, tiers: ["c", "r", "e"], shinyPct: 10, desc: "Hatches a Common–Epic friend from any of the 125 shops." },
  { id: "aurora", name: "Aurora Egg", icon: "🪺", cost: 85, tiers: ["r", "e", "l"], shinyPct: 16, desc: "Guaranteed Rare, Epic, or Legendary resident!" },
  { id: "mythic", name: "Mythic Chase Egg", icon: "✨", cost: 180, tiers: ["e", "l", "chase"], shinyPct: 28, desc: "High-tier egg with a real shot at an ultra-rare Chase!" },
  { id: "prism", name: "Royal Prism Egg", icon: "💎", cost: 240, tiers: ["l", "chase"], shinyPct: 36, desc: "Guaranteed Legendary or ultra-rare Chase sovereign!" },
  { id: "whale4k", name: "4K Star-Whale Egg", icon: "🐋", cost: 320, tiers: ["chase"], shinyPct: 50, desc: "100% Ultra-Rare Chase egg with a 50% Shiny chance!" },
];

const WARDROBE = [
  { id: "hat_none", slot: "hat", name: "No Hat", icon: "—", cost: 0, glyph: "" },
  { id: "hat_crown", slot: "hat", name: "Golden Crown", icon: "👑", cost: 75, glyph: "👑" },
  { id: "hat_sakura", slot: "hat", name: "Sakura Wreath", icon: "🌸", cost: 45, glyph: "🌸" },
  { id: "hat_bow", slot: "hat", name: "Ribbon Bow", icon: "🎀", cost: 35, glyph: "🎀" },
  { id: "hat_wizard", slot: "hat", name: "Starlight Cap", icon: "🎩", cost: 65, glyph: "🎩" },
  { id: "hat_foxmask", slot: "hat", name: "Fox Mask", icon: "🦊", cost: 70, glyph: "🦊" },
  { id: "hat_witch", slot: "hat", name: "Witch Hat", icon: "🧙", cost: 80, glyph: "🧙" },
  { id: "hat_lotus", slot: "hat", name: "Lotus Halo", icon: "🪷", cost: 60, glyph: "🪷" },
  { id: "hat_moon", slot: "hat", name: "Moon Crescent", icon: "🌙", cost: 75, glyph: "🌙" },
  { id: "hat_125", slot: "hat", name: "125th Grand Crown", icon: "🏆", cost: 140, glyph: "🏆" },
  { id: "aura_none", slot: "aura", name: "Natural Glow", icon: "—", cost: 0, css: "" },
  { id: "aura_gold", slot: "aura", name: "Solar Halo", icon: "☀️", cost: 60, css: "drop-shadow(0 0 12px rgba(251,191,36,0.9))" },
  { id: "aura_aurora", slot: "aura", name: "Aurora Mist", icon: "🌌", cost: 70, css: "drop-shadow(0 0 14px rgba(56,240,220,0.9))" },
  { id: "aura_rose", slot: "aura", name: "Blossom Aura", icon: "💗", cost: 55, css: "drop-shadow(0 0 14px rgba(244,114,182,0.9))" },
  { id: "aura_nebula", slot: "aura", name: "Nebula Glow", icon: "🔮", cost: 85, css: "drop-shadow(0 0 15px rgba(192,132,252,0.95))" },
  { id: "aura_emerald", slot: "aura", name: "Emerald Flame", icon: "🍀", cost: 75, css: "drop-shadow(0 0 14px rgba(52,211,153,0.92))" },
  { id: "aura_prism", slot: "aura", name: "Prism Rainbow", icon: "🌈", cost: 110, css: "drop-shadow(0 0 10px rgba(244,114,182,0.9)) drop-shadow(0 0 18px rgba(56,189,248,0.85))" },
  { id: "badge_none", slot: "badge", name: "Standard Tag", icon: "🐾", cost: 0, glyph: "🐾" },
  { id: "badge_100", slot: "badge", name: "Centennial Star", icon: "⭐", cost: 80, glyph: "⭐" },
  { id: "badge_spark", slot: "badge", name: "Sparkle Trail", icon: "✨", cost: 50, glyph: "✨" },
  { id: "badge_wings", slot: "badge", name: "Prism Wings", icon: "🦋", cost: 90, glyph: "🦋" },
  { id: "badge_bell", slot: "badge", name: "Jade Bell", icon: "🔔", cost: 55, glyph: "🔔" },
  { id: "badge_heart", slot: "badge", name: "Rainbow Heart", icon: "💖", cost: 65, glyph: "💖" },
  { id: "badge_comet", slot: "badge", name: "Comet Ribbon", icon: "☄️", cost: 95, glyph: "☄️" },
];

const STREAK_REWARDS = [25, 35, 50, 65, 85, 110, 150, 165, 180, 200, 220, 245, 270, 300];

const ROOM_ITEMS = [
  { id: "wall_hearth", slot: "wall", name: "Warm Hearth Wall", icon: "🔥", cost: 0, bg: "linear-gradient(180deg,#4a2c24,#261614)" },
  { id: "wall_aurora", slot: "wall", name: "Aurora Glass Dome", icon: "🌌", cost: 65, bg: "linear-gradient(180deg,#1b2858,#2e2054)" },
  { id: "wall_sakura", slot: "wall", name: "Sakura Tea Pavilion", icon: "🌸", cost: 55, bg: "linear-gradient(180deg,#6e3858,#381e34)" },
  { id: "wall_fern", slot: "wall", name: "Emerald Fern Conservatory", icon: "🌿", cost: 50, bg: "linear-gradient(180deg,#1f4c3c,#142822)" },
  { id: "wall_bamboo", slot: "wall", name: "Moonlit Bamboo Grove", icon: "🎋", cost: 70, bg: "linear-gradient(180deg,#1c3c36,#101e20)" },
  { id: "wall_lagoon", slot: "wall", name: "Star-Whale Lagoon", icon: "🐋", cost: 95, bg: "linear-gradient(180deg,#18345c,#0d1430)" },
  { id: "wall_sunset", slot: "wall", name: "Mirage Sunset Dunes", icon: "🌅", cost: 80, bg: "linear-gradient(180deg,#7c3c58,#341828)" },
  { id: "wall_prism", slot: "wall", name: "Prism Torii Shrine", icon: "⛩️", cost: 130, bg: "linear-gradient(135deg,#4c1e64,#183458,#5c2444)" },
  { id: "rug_cream", slot: "rug", name: "Woven Cream Rug", icon: "🧶", cost: 0, color: "#d8c8b0" },
  { id: "rug_gold", slot: "rug", name: "Centennial Gold Carpet", icon: "👑", cost: 80, color: "#f4c458" },
  { id: "rug_orchid", slot: "rug", name: "Plush Orchid Mat", icon: "💜", cost: 45, color: "#c084fc" },
  { id: "rug_sakura", slot: "rug", name: "Sakura Petal Rug", icon: "🌸", cost: 60, color: "#f9a8d4" },
  { id: "rug_cloud", slot: "rug", name: "Rainbow Cloud Rug", icon: "☁️", cost: 90, color: "#7dd3fc" },
  { id: "rug_jade", slot: "rug", name: "Emerald Moss Mat", icon: "🍀", cost: 55, color: "#6ee7b7" },
  { id: "lamp_none", slot: "lamp", name: "Simple Daylight", icon: "☀️", cost: 0, emoji: "" },
  { id: "lamp_lantern", slot: "lamp", name: "Paper Fox Lanterns", icon: "🏮", cost: 40, emoji: "🏮" },
  { id: "lamp_stars", slot: "lamp", name: "Drifting Fairy Stars", icon: "✨", cost: 55, emoji: "✨" },
  { id: "lamp_moon", slot: "lamp", name: "Crescent Lamps", icon: "🌙", cost: 65, emoji: "🌙" },
  { id: "lamp_sakura", slot: "lamp", name: "Floating Blossoms", icon: "🌸", cost: 50, emoji: "🌸" },
  { id: "lamp_bell", slot: "lamp", name: "Golden Shrine Bells", icon: "🔔", cost: 75, emoji: "🔔" },
  { id: "toy_ball", slot: "toy", name: "Bell Yarn Ball", icon: "🧶", cost: 0, emoji: "🧶" },
  { id: "toy_cake", slot: "toy", name: "Centennial 100 Cake", icon: "🎂", cost: 75, emoji: "🎂" },
  { id: "toy_tea", slot: "toy", name: "Yuzu Tea Set", icon: "🍵", cost: 55, emoji: "🍵" },
  { id: "toy_books", slot: "toy", name: "Mini Bookshelf", icon: "📚", cost: 65, emoji: "📚" },
  { id: "toy_plush", slot: "toy", name: "Kitsune Plushie", icon: "🦊", cost: 85, emoji: "🦊" },
  { id: "toy_globe", slot: "toy", name: "Starlight Globe", icon: "🔮", cost: 100, emoji: "🔮" },
];

const EXPEDITIONS = [
  { id: "exp_oasis", name: "Sunburst Oasis Run", icon: "🏜️", secs: 12, tokens: 32, xp: 18, relics: ["rel_scarab", "rel_fig"], desc: "Quick scout loop across the red-sandstone watchtowers." },
  { id: "exp_ridge", name: "Frostpine Ridge Trek", icon: "🌲", secs: 18, tokens: 50, xp: 28, relics: ["rel_cone", "rel_quartz"], desc: "Crisp northern ridge hike through aurora-lit pines." },
  { id: "exp_reef", name: "Abyssal Reef Dive", icon: "🪸", secs: 22, tokens: 66, xp: 36, relics: ["rel_pearl", "rel_shell"], desc: "Gentle tidepool drift collecting glowing sea-glass." },
  { id: "exp_star", name: "Centennial Star Voyage", icon: "⭐", secs: 28, tokens: 95, xp: 52, relics: ["rel_compass", "rel_crown"], desc: "Grand voyage over all 100 shops for rare starlight relics." },
  { id: "exp_bamboo", name: "Bamboo Mist Walk", icon: "🎋", secs: 16, tokens: 44, xp: 24, relics: ["rel_jade_bell", "rel_scroll"], desc: "Quiet stroll through rain-washed emerald stalks." },
  { id: "exp_sakura", name: "Sakura Bridge Run", icon: "🌸", secs: 20, tokens: 60, xp: 34, relics: ["rel_petal", "rel_tea"], desc: "Collect fallen blossom tokens beneath vermilion arches." },
  { id: "exp_whale", name: "Cloud-Whale Voyage", icon: "🐋", secs: 26, tokens: 88, xp: 48, relics: ["rel_fluke", "rel_nebula"], desc: "Ride gentle twilight updrafts above Shop #122." },
  { id: "exp_prism", name: "Prism Shrine Pilgrimage", icon: "⛩️", secs: 32, tokens: 125, xp: 68, relics: ["rel_foxfire", "rel_125"], desc: "The ultimate trek to Shop #125 for mythic shrine relics!" },
];

const RELICS = [
  { id: "rel_scarab", name: "Sun-Baked Scarab", icon: "🪲", zone: "Oasis" },
  { id: "rel_fig", name: "Amber Fig Seal", icon: "🥜", zone: "Oasis" },
  { id: "rel_cone", name: "Frostpine Gold Cone", icon: "🌰", zone: "Ridge" },
  { id: "rel_quartz", name: "Glacier Quartz", icon: "💎", zone: "Ridge" },
  { id: "rel_pearl", name: "Lagoon Prism Pearl", icon: "🫧", zone: "Reef" },
  { id: "rel_shell", name: "Starlight Conch", icon: "🐚", zone: "Reef" },
  { id: "rel_compass", name: "Brass Star Compass", icon: "🧭", zone: "Voyage" },
  { id: "rel_crown", name: "Centennial 100 Crest", icon: "👑", zone: "Voyage" },
  { id: "rel_jade_bell", name: "Jade Wind Bell", icon: "🔔", zone: "Bamboo" },
  { id: "rel_scroll", name: "Moss Ink Scroll", icon: "📜", zone: "Bamboo" },
  { id: "rel_petal", name: "Pressed Sakura Seal", icon: "🌸", zone: "Bridge" },
  { id: "rel_tea", name: "Yuzu Porcelain Cup", icon: "🍵", zone: "Bridge" },
  { id: "rel_fluke", name: "Cloud-Fin Keepsake", icon: "🐋", zone: "Whale" },
  { id: "rel_nebula", name: "Nebula Bottle", icon: "🌌", zone: "Whale" },
  { id: "rel_foxfire", name: "Prism Foxfire Orb", icon: "🔥", zone: "Shrine" },
  { id: "rel_125", name: "Grand 125th Emblem", icon: "🏆", zone: "Shrine" },
];

const SHOWERS = [
  { id: "petals", label: "🌸 Blossoms", glyphs: ["🌸", "🌺", "💮"] },
  { id: "stars", label: "✨ Starlight", glyphs: ["✨", "⭐", "💫"] },
  { id: "bubbles", label: "🫧 Bubbles", glyphs: ["🫧", "💧", "🐚"] },
  { id: "snow", label: "❄️ Snow", glyphs: ["❄️", "🩵", "✨"] },
  { id: "autumn", label: "🍁 Autumn", glyphs: ["🍁", "🍂", "🌰"] },
  { id: "gems", label: "💎 Prism Gems", glyphs: ["💎", "🔮", "✨"] },
  { id: "butterflies", label: "🦋 Butterflies", glyphs: ["🦋", "🌸", "💫"] },
  { id: "confetti", label: "🎉 Confetti", glyphs: ["🎉", "🎊", "⭐"] },
];
const todayIso = () => new Date().toISOString().slice(0, 10);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const DISTRICT_MAP = {
  sea: new Set(["reef", "grotto", "turtles", "cephalopods", "crabs", "penguins", "sharks", "otters", "sealions", "seahorses", "cetaceans", "axolotls", "jellyfish", "corals", "octopuses", "koi", "seals", "narwhals", "mantas", "starfish", "seadragons", "nudibranchs", "shoebills"]),
  sky: new Set(["bats", "raptors", "peafowl", "songbirds", "owls", "flamingos", "puffins", "toucans", "butterflies", "waterfowl", "bees", "kingfishers", "hummingbirds", "fireflies", "cranes", "moths", "swans", "peacocks", "dragons", "phoenixes", "griffins", "celestials", "sugar_gliders"]),
  mythic: new Set(["glow", "amber", "mythic", "unicorns", "dragons", "sprites", "dinos", "phoenixes", "tanukis", "griffins", "slimes", "kitsunes", "ghosts", "celestials"]),
};

function districtOf(slug) {
  if (DISTRICT_MAP.mythic.has(slug)) return "mythic";
  if (DISTRICT_MAP.sea.has(slug)) return "sea";
  if (DISTRICT_MAP.sky.has(slug)) return "sky";
  return "land";
}

const RANKS = [
  { name: "Visitor", min: 0, icon: "🎟️" },
  { name: "Caretaker", min: 80, icon: "🥕" },
  { name: "Curator", min: 220, icon: "📖" },
  { name: "Warden", min: 450, icon: "🛡️" },
  { name: "Champion", min: 750, icon: "🏆" },
  { name: "Grand Sovereign", min: 1200, icon: "👑" },
  { name: "Shrine Sage", min: 1650, icon: "🦊" },
  { name: "Prism Archon", min: 2150, icon: "🌈" },
  { name: "Celestial Keeper", min: 2600, icon: "🌌" },
  { name: "Mythic Grandmaster", min: 3000, icon: "💎" },
];

const SHOWDOWN_EVENTS = [
  { id: "agility", name: "Agility Sprint", icon: "⚡", stat: "energy", cost: 10, desc: "A dash past glowing lantern hurdles — Energy gives the biggest boost!", rivals: [["meerkats", "mk_sentry"], ["caracals", "ca_copper"], ["lynxes", "lx_snow"]] },
  { id: "grace", name: "Style & Grace", icon: "🎀", stat: "bond", cost: 12, desc: "Polite bows and silk turns under the skylight — Bond shines brightest!", rivals: [["shoebills", "sb_lotus"], ["okapis", "ok_jade"], ["nudibranchs", "nd_sakura"]] },
  { id: "cute", name: "Cuteness Crown", icon: "💗", stat: "mood", cost: 10, desc: "Pure fluff & happy wiggles for the crowd — Mood wins the cheers!", rivals: [["chinchillas", "ch_lilac"], ["sugar_gliders", "sg_peach"], ["capybaras", "cap_yuzu"]] },
  { id: "star", name: "Starlight Showcase", icon: "🌌", stat: "lvl", cost: 18, desc: "The grand finale — Level, Bond, Mood & Energy all count together!", rivals: [["celestials", "cel_stardrop"], ["kitsunes", "ks_lantern"], ["pangolins", "pn_amber"]] },
  { id: "splash", name: "Splash Relay", icon: "🌊", stat: "energy", cost: 14, desc: "A bubbly sprint through coral arches — Energy takes the wave!", rivals: [["shoal_rays", "sr_classic"], ["dugongs", "dg_classic"], ["sea_angels", "ang_classic"]] },
  { id: "nightflight", name: "Nightflight Grace", icon: "🌙", stat: "bond", cost: 16, desc: "Silent midnight glides beneath chimes — Bond steals the spotlight!", rivals: [["snow_owls", "so_classic"], ["tarsiers", "tr_classic"], ["margays", "mg_classic"]] },
  { id: "teaparty", name: "Tea-Party Charm", icon: "🍵", stat: "mood", cost: 15, desc: "Polite yawns and warm biscuits — Mood wins every heart!", rivals: [["manuls", "mnl_classic"], ["viscachas", "vs_classic"], ["wombats", "wb_classic"]] },
  { id: "prismcup", name: "Prism Grand Cup", icon: "🏆", stat: "lvl", cost: 28, desc: "The supreme 125-shop championship — huge prizes for the champion!", rivals: [["prism_kitsunes", "pkx_eternal"], ["sky_whales", "sw_eternal"], ["qilin", "ql_eternal"]] },
];

const TALES = [
  { slug: "meerkats", title: "The First Watchtower", icon: "🏜️", text: "At sunrise the oldest sentry taps the red sandstone twice, waking the oasis burrows before a single page turns in Kitsune World." },
  { slug: "chinchillas", title: "Silver-Ash Lullaby", icon: "☁️", text: "Visitors say the softest sound on Pet Row is six chinchillas spinning together in freshly warmed volcanic dust while chamomile steeps." },
  { slug: "lynxes", title: "Prints on Fresh Powder", icon: "🌲", text: "Wide padded paws let every lynx cross the Frostpine balcony in total silence—only the soft clink of hearth mugs gives them away." },
  { slug: "nudibranchs", title: "Stained Glass Beneath the Waves", icon: "🪸", text: "When lanternlight hits the lagoon arch at dusk, every nudibranch casts moving violet and seafoam ripples across the glass walkway." },
  { slug: "okapis", title: "Whispering Fern Arch", icon: "🌿", text: "Keepers leave sweet fern bundles near the mossy brook at dawn; by noon only crisp striped hoofprints tell who stopped by for tea." },
  { slug: "sugar_gliders", title: "Paper-Moon Highway", icon: "🌙", text: "Each night at eight, twenty tiny silhouettes launch from the eucalyptus rail to catch drops of honey Dew from hanging bamboo cups." },
  { slug: "shoebills", title: "The Polite Bowing Rule", icon: "🌾", text: "Legend says if you bow first on the misty papyrus boardwalk, the shoebills will bow twice as deeply and offer a bright lotus petal." },
  { slug: "caracals", title: "Tassel Signals at Dusk", icon: "🌅", text: "When evening clouds turn plum and gold, the pavilion caracals flick their long ear tassels in rhythm with the town's distant chimes." },
  { slug: "binturongs", title: "Midnight Popcorn Breeze", icon: "🍿", text: "Walk beneath the rope bridge after dusk and the warm toasted aroma tells you the binturongs have settled in for bedtime stories." },
  { slug: "wombats", title: "The Round-Door Kettle", icon: "🥔", text: "Every door in Mossy Hollow is built circular so plump wombats can roll inside directly from the rain into warm clover tea." },
  { slug: "tapirs", title: "Lanterns for Sweet Dreams", icon: "💤", text: "The cove springs stay misty all year; if you whisper a worry into the steam, the gentle tapirs sweep it straight into starlight." },
  { slug: "kiwis", title: "Ten Quiet Taps", icon: "🥝", text: "Old keepers count ten soft tapping echoes along the emerald fern trail before knowing every kiwi is tucked safely for the night." },
  { slug: "pikas", title: "Wildflower Bouquets", icon: "🏔️", text: "On sunny mornings the granite ledges vanish beneath neat pastel bundles of daisies and lupines gathered by proud round pikas." },
  { slug: "numbats", title: "Brush-Tail Banners", icon: "🌻", text: "When golden wattle blooms, every numbat raises its sweeping plume like a bright sunlit parade flag down the veranda." },
  { slug: "servals", title: "The Hundredth Shop", icon: "⭐", text: "Built to crown Pet Row's 100-shop milestone, the brass observatory dome gleams every night as a welcome beacon for all readers." },
  { slug: "manuls", title: "The Body Is Round", icon: "😼", text: "Even when mountain wind sweeps the stone courtyard, every manul sits firmly atop its own bushy tail without blinking once." },
  { slug: "shoal_rays", title: "Smiling Sand Flats", icon: "🌊", text: "White coral sand glitters like sugar below the glass walkway where gentle stingrays flap in slow smiling figure-eights." },
  { slug: "kiang", title: "Banners on the Pass", icon: "🐎", text: "High above the clouds, prayer flags ripple in exact rhythm with the hooves of golden steppe ponies greeting sunrise." },
  { slug: "qilin", title: "Not One Dewdrop Spilled", icon: "🐉", text: "Ancient scrolls claim a jade qilin can cross a whole mossy temple court without disturbing a single petal or dewdrop." },
  { slug: "clouded_leopards", title: "Tail-Drape Naps", icon: "🐆", text: "Walk quietly below the misty boughs at noon and you will spot plush swirl-spotted tails hanging down like velvet ribbons." },
  { slug: "armadillos", title: "Terracotta Marbles", icon: "🛡️", text: "Whenever thunder rumbles across the adobe steps, the armadillos fold neatly together until they resemble painted pottery." },
  { slug: "tarsiers", title: "Two Tiny Lanterns", icon: "👁️", text: "Long before the hollow lamps click on at dusk, pairs of saucer-bright golden eyes blink softly along every emerald vine." },
  { slug: "kakapos", title: "Echo of the Grove", icon: "🦜", text: "Every quiet evening begins with a warm resonant boom echoing politely from the fern hollow to wish readers good night." },
  { slug: "sea_angels", title: "Shop #110 Glow", icon: "👼", text: "Carved from polar crystal glass, the 110th grotto fills with slow fluttering silhouettes lit by tiny glowing rosy hearts." },
  { slug: "dugongs", title: "Lullaby in Seagrass", icon: "🌊", text: "Keepers swear the gentlest bedtime song in all Kitsune World rises as soft bubbly hums from the emerald dugong meadow." },
  { slug: "sky_whales", title: "Four Thousand Stars", icon: "🐋", text: "When Pet Row passed 4,000 unique pets, a gentle whale spouted a bright fountain of pastel nebulae right across the brass dome." },
  { slug: "prism_kitsunes", title: "The 125th Shrine", icon: "🦊", text: "High above every shop and roof, rainbow foxfire ribbons twist gracefully through the torii gates welcoming all explorers home." },
  { slug: "dumbo_octopuses", title: "Velvet Deep Lullaby", icon: "🐙", text: "Inside the hushed midnight dome, soft ear-finned umbrellas drift upward through warm lantern bubbles like sleepy paper balloons." },
  { slug: "leaf_sheep", title: "Sunlit Algae Meadow", icon: "🌿", text: "When morning rays hit the glass bowl, tiny smiling leaf sheep glow bright emerald while pastel bunny-ears bob between rising dewdrops." },
  { slug: "sand_cats", title: "Whispering Dunes", icon: "🐱", text: "Even after a full evening of starlight moth chases, the wide-eared kittens leave barely a single print in the warm golden sand." },
  { slug: "kinkajous", title: "Honey Lantern Swings", icon: "🍯", text: "At dusk the canopy ropes come alive with curled golden tails swaying happily beneath paper lamps brimming with sweet nectar." },
];

const DAILY_QUESTS = [
  { id: "dq_care", name: "Daily Check-In", desc: "Care for your Boulevard companion 3 times", target: 3, reward: 35, stat: "care" },
  { id: "dq_care7", name: "Devoted Friend", desc: "Care for your companion 7 times today", target: 7, reward: 70, stat: "care" },
  { id: "dq_show", name: "Arena Challenger", desc: "Enter 2 Showdown contests today", target: 2, reward: 55, stat: "shows" },
  { id: "dq_show4", name: "Stage Superstar", desc: "Enter 4 Showdown contests today", target: 4, reward: 95, stat: "shows" },
  { id: "dq_stamp", name: "Passport Runner", desc: "Stamp 1 Pet Row shop today", target: 1, reward: 30, stat: "stamps" },
  { id: "dq_stamp3", name: "Boulevard Sprinter", desc: "Stamp 3 Pet Row shops today", target: 3, reward: 80, stat: "stamps" },
  { id: "dq_care12", name: "Ultimate Keeper", desc: "Care for your companion 12 times today", target: 12, reward: 120, stat: "care" },
];

const MILESTONES = [
  { id: "ms_adopt", name: "First Promenade Pal", desc: "Adopt a companion on the Boulevard", icon: "🐾", reward: 40, check: (s) => !!s.companion },
  { id: "ms_care5", name: "Warm Heart", desc: "Care for your companion 5 times", icon: "💗", reward: 50, check: (s) => s.careCount >= 5 },
  { id: "ms_care20", name: "Devoted Keeper", desc: "Care for your companion 20 times", icon: "🌟", reward: 95, check: (s) => s.careCount >= 20 },
  { id: "ms_stamp4", name: "New Wing Explorer", desc: "Stamp 4 brand-new Pet Row houses", icon: "🏜️", reward: 120, check: (s) => [...NEW_SLUGS].filter((sl) => s.stamps[sl]).length >= 4 },
  { id: "ms_stamp8", name: "Grand Expansion Tour", desc: "Stamp 8 brand-new Pet Row houses", icon: "🗺️", reward: 220, check: (s) => [...NEW_SLUGS].filter((sl) => s.stamps[sl]).length >= 8 },
  { id: "ms_stamp12", name: "Boulevard Regular", desc: "Collect 12 Pet Row District Stamps", icon: "📬", reward: 150, check: (s) => Object.keys(s.stamps).length >= 12 },
  { id: "ms_stamp25", name: "Grand Passport", desc: "Collect 25 Pet Row District Stamps", icon: "📕", reward: 260, check: (s) => Object.keys(s.stamps).length >= 25 },
  { id: "ms_roll5", name: "Capsule Collector", desc: "Open 5 Grand Showcase Capsules", icon: "🎁", reward: 85, check: (s) => s.rolls >= 5 },
  { id: "ms_rush3", name: "Treat Rush Runner", desc: "Finish 3 Treat Rush sessions", icon: "⚡", reward: 100, check: (s) => s.rushes >= 3 },
  { id: "ms_parade", name: "Festival Marshal", desc: "Launch a Pet Row Parade", icon: "🎉", reward: 75, check: (s) => s.parades >= 1 },
  { id: "ms_show1", name: "Stage Debut", desc: "Enter your first Arena Showdown", icon: "🏆", reward: 60, check: (s) => (s.shows || 0) >= 1 },
  { id: "ms_gold3", name: "Golden Ribbon", desc: "Win 3 Gold Trophies in the Arena", icon: "🥇", reward: 160, check: (s) => (s.golds || 0) >= 3 },
  { id: "ms_gold10", name: "Arena Legend", desc: "Win 10 Gold Trophies in the Arena", icon: "🏅", reward: 300, check: (s) => (s.golds || 0) >= 10 },
  { id: "ms_stickers10", name: "Sticker Archivist", desc: "Collect 10 unique Boulevard stickers", icon: "📘", reward: 140, check: (s) => Object.keys(s.stickers).length >= 10 },
  { id: "ms_stickers20", name: "Sticker Sovereign", desc: "Collect 20 unique Boulevard stickers", icon: "✨", reward: 280, check: (s) => Object.keys(s.stickers).length >= 20 },
  { id: "ms_room3", name: "Cozy Decorator", desc: "Own 3 extra Lounge Decor items", icon: "🏠", reward: 95, check: (s) => (s.roomOwned?.length || 4) >= 7 },
  { id: "ms_room10", name: "Grand Architect", desc: "Own 10+ total Lounge Decor items", icon: "🏛️", reward: 240, check: (s) => (s.roomOwned?.length || 4) >= 10 },
  { id: "ms_centennial", name: "Centennial Sovereign", desc: "Stamp the 100th shop: Savannah Serval Observatory", icon: "⭐", reward: 250, check: (s) => !!s.stamps.servals },
  { id: "ms_125", name: "125-Shop Sovereign", desc: "Stamp the 125th shop: Grand Prism Kitsune Shrine", icon: "🦊", reward: 350, check: (s) => !!s.stamps.prism_kitsunes },
  { id: "ms_exp1", name: "Expedition Scout", desc: "Complete your first Pet Row Expedition", icon: "🧭", reward: 70, check: (s) => (s.expDone || 0) >= 1 },
  { id: "ms_exp5", name: "Expedition Veteran", desc: "Complete 5 Pet Row Expeditions", icon: "🗺️", reward: 180, check: (s) => (s.expDone || 0) >= 5 },
  { id: "ms_relic4", name: "Relic Hunter", desc: "Discover 4 unique Expedition Relics", icon: "💎", reward: 150, check: (s) => Object.keys(s.relics || {}).length >= 4 },
  { id: "ms_relic10", name: "Relic Master", desc: "Discover 10 unique Expedition Relics", icon: "👑", reward: 320, check: (s) => Object.keys(s.relics || {}).length >= 10 },
  { id: "ms_fuse1", name: "Starlight Fuser", desc: "Fuse duplicate stickers in the Arcade", icon: "🔮", reward: 80, check: (s) => (s.fusions || 0) >= 1 },
  { id: "ms_style3", name: "Fashion Icon", desc: "Unlock 3 extra Wardrobe accessories", icon: "👗", reward: 90, check: (s) => (s.wardrobeOwned?.length || 3) >= 6 },
  { id: "ms_style10", name: "Wardrobe Legend", desc: "Own 10+ total Wardrobe accessories", icon: "🌈", reward: 240, check: (s) => (s.wardrobeOwned?.length || 3) >= 10 },
  { id: "ms_streak3", name: "Streak Keeper", desc: "Reach Day 3 on the Login Streak Calendar", icon: "📅", reward: 100, check: (s) => (s.streakCount || 0) >= 3 },
];

const STARTER_POOL = [
  { house: "meerkats", id: "mk_sentry" },
  { house: "meerkats", id: "mk_ochre" },
  { house: "chinchillas", id: "ch_silver" },
  { house: "chinchillas", id: "ch_lilac" },
  { house: "lynxes", id: "lx_timber" },
  { house: "lynxes", id: "lx_snow" },
  { house: "nudibranchs", id: "nd_blue" },
  { house: "nudibranchs", id: "nd_cream" },
  { house: "okapis", id: "ok_velvet" },
  { house: "okapis", id: "ok_jade" },
  { house: "sugar_gliders", id: "sg_classic" },
  { house: "sugar_gliders", id: "sg_peach" },
  { house: "shoebills", id: "sb_slate" },
  { house: "shoebills", id: "sb_lotus" },
  { house: "caracals", id: "ca_tawny" },
  { house: "caracals", id: "ca_rose" },
  { house: "binturongs", id: "bt_classic" },
  { house: "wombats", id: "wb_classic" },
  { house: "tapirs", id: "tp_classic" },
  { house: "kiwis", id: "kw_classic" },
  { house: "pikas", id: "pk_classic" },
  { house: "numbats", id: "nm_classic" },
  { house: "servals", id: "sv_classic" },
  { house: "manuls", id: "mnl_classic" },
  { house: "shoal_rays", id: "sr_classic" },
  { house: "kiang", id: "kg_classic" },
  { house: "qilin", id: "ql_jade" },
  { house: "clouded_leopards", id: "cl_classic" },
  { house: "armadillos", id: "arm_classic" },
  { house: "tarsiers", id: "tr_classic" },
  { house: "kakapos", id: "kk_classic" },
  { house: "sable_antelopes", id: "sa_classic" },
  { house: "sea_angels", id: "ang_classic" },
  { house: "dugongs", id: "dg_classic" },
  { house: "quolls", id: "qls_classic" },
  { house: "markhors", id: "mkh_classic" },
  { house: "kakarikis", id: "kr_classic" },
  { house: "margays", id: "mg_classic" },
  { house: "viscachas", id: "vs_classic" },
  { house: "genets", id: "gn_classic" },
  { house: "potoos", id: "pt_classic" },
  { house: "fennec_sprites", id: "fs_classic" },
  { house: "rock_hyrax", id: "rh_classic" },
  { house: "mandarin_ducks", id: "md_classic" },
  { house: "sky_whales", id: "sw_classic" },
  { house: "tree_kangaroos", id: "tk_classic" },
  { house: "snow_owls", id: "so_classic" },
  { house: "prism_kitsunes", id: "pkx_classic" },
  { house: "dumbo_octopuses", id: "dum_classic" },
  { house: "leaf_sheep", id: "ls_classic" },
  { house: "sand_cats", id: "sc_classic" },
  { house: "kinkajous", id: "kj_classic" },
];

const STICKERS = [
  { id: "st_mk_sun", name: "Sunburst Sentry Badge", icon: "🏜️", rarity: "common" },
  { id: "st_ch_cloud", name: "Velvet Dust Ribbon", icon: "☁️", rarity: "common" },
  { id: "st_lx_pine", name: "Frostpine Ear-Tuft Pin", icon: "🌲", rarity: "common" },
  { id: "st_nd_pearl", name: "Tidepool Glider Seal", icon: "🪸", rarity: "common" },
  { id: "st_ok_fern", name: "Velvet Fern Leaf", icon: "🌿", rarity: "common" },
  { id: "st_sg_moon", name: "Eucalyptus Moon Tag", icon: "🌙", rarity: "common" },
  { id: "st_sb_reed", name: "Papyrus Bow Stamp", icon: "🌾", rarity: "common" },
  { id: "st_ca_mesa", name: "Dusklight Mesa Crest", icon: "🌅", rarity: "common" },
  { id: "st_mk_fig", name: "Oasis Fig Charm", icon: "🥜", rarity: "rare" },
  { id: "st_ch_lav", name: "Lavender Hammock Card", icon: "💜", rarity: "rare" },
  { id: "st_lx_aurora", name: "Boreal Pawprint Stamp", icon: "❄️", rarity: "rare" },
  { id: "st_nd_sakura", name: "Sea-Bunny Postcard", icon: "🌸", rarity: "rare" },
  { id: "st_ok_dew", name: "Rain-Mist Brook Seal", icon: "💧", rarity: "rare" },
  { id: "st_sg_honey", name: "Sweet Nectar Ribbon", icon: "🍯", rarity: "rare" },
  { id: "st_sb_lotus", name: "Lotus Mirror Pin", icon: "🪷", rarity: "rare" },
  { id: "st_ca_plum", name: "Plum Cushion Ticket", icon: "🪻", rarity: "rare" },
  { id: "st_mk_pharaoh", name: "Gilded Sun Pharaoh", icon: "☀️", rarity: "epic" },
  { id: "st_ch_moon", name: "Moonbeam Silk Crest", icon: "🌙", rarity: "epic" },
  { id: "st_lx_crown", name: "Northern Lights Crest", icon: "🌌", rarity: "epic" },
  { id: "st_ok_empress", name: "Imperial Fern Empress", icon: "✨", rarity: "epic" },
  { id: "st_mnl_round", name: "Manul Round Loaf", icon: "😼", rarity: "rare" },
  { id: "st_sr_smile", name: "Starfin Sand Glider", icon: "🌊", rarity: "rare" },
  { id: "st_kg_wind", name: "High-Steppe Cloud Pony", icon: "🐎", rarity: "rare" },
  { id: "st_ql_bell", name: "Jade Qilin Chime", icon: "🐉", rarity: "epic" },
  { id: "st_cl_swirl", name: "Clouded Leopard Swirl", icon: "🐆", rarity: "epic" },
  { id: "st_ang_heart", name: "Sea-Angel Crystal Heart", icon: "👼", rarity: "epic" },
  { id: "st_dg_kelp", name: "Kelp-Song Dugong Seal", icon: "🫧", rarity: "rare" },
  { id: "st_qls_star", name: "Starspot Quoll Pin", icon: "✨", rarity: "rare" },
  { id: "st_sw_4k", name: "4K Cloud-Fin Whale", icon: "🐋", rarity: "legendary" },
  { id: "st_so_belfry", name: "Snowy Owl Belfry Seal", icon: "🦉", rarity: "epic" },
  { id: "st_pkx_125", name: "Prism Kitsune 125th Crest", icon: "🦊", rarity: "legendary" },
  { id: "st_eternal_all", name: "Grand Boulevard Crown", icon: "👑", rarity: "legendary" },
];

const RARITY_COLOR = {
  common: "#94a3b8",
  rare: "#38bdf8",
  epic: "#c084fc",
  legendary: "#fbbf24",
};

const defaultDaily = () => ({ day: todayIso(), care: 0, shows: 0, stamps: 0, claimed: {} });

const defaultState = () => ({
  tokens: 140,
  xp: 0,
  companion: null,
  stamps: {},
  stickers: {},
  claimed: {},
  careCount: 0,
  rolls: 0,
  rushes: 0,
  parades: 0,
  shows: 0,
  golds: 0,
  silvers: 0,
  bronzes: 0,
  lastShow: null,
  daily: defaultDaily(),
  dailyDay: "",
  roomOwned: ["wall_hearth", "rug_cream", "lamp_none", "toy_ball"],
  roomCfg: { wall: "wall_hearth", rug: "rug_cream", lamp: "lamp_none", toy: "toy_ball" },
  activeExp: null, // { id, endsAt }
  relics: {},      // { [id]: count }
  expDone: 0,
  fusions: 0,
  activeEgg: null, // { tierId, warmth }
  hatched: [],     // [{ house, id, name, tier, shiny }]
  wardrobeOwned: ["hat_none", "aura_none", "badge_none"],
  wardrobeCfg: { hat: "hat_none", aura: "aura_none", badge: "badge_none" },
  streakCount: 0,
  streakDay: "",
  showPet: true,
  filter: "all",
  search: "",
  lastPull: null,
});

function ensureDaily(s) {
  if (!s.daily || s.daily.day !== todayIso()) s.daily = defaultDaily();
}

function petRowSvg(houseSlug, petId, size = 56, mood = "happy", stage = 1) {
  const h = HOUSE_BY_SLUG[houseSlug];
  const r = h?.meta?.[petId];
  if (!h || !r) return "";
  return housePetSvg(`house:${houseSlug}`, r.id, r.name, r.tier, r.body, r.belly, r.accent, stage, mood, size);
}

function rankOf(xp) {
  let cur = RANKS[0];
  for (const r of RANKS) if (xp >= r.min) cur = r;
  return cur;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = STYLE_ID;
  st.textContent = `
    .kw-pr-dock {
      position: fixed; right: 16px; bottom: 406px; z-index: 65;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 8px 13px; border-radius: 999px;
      border: 1px solid rgba(251, 191, 36, 0.52);
      background: linear-gradient(135deg, rgba(36, 20, 48, 0.94), rgba(18, 32, 54, 0.94));
      color: #fef3c7; font: 700 12.5px/1 system-ui, -apple-system, sans-serif;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36);
      cursor: pointer; backdrop-filter: blur(8px);
      transition: transform .14s ease, box-shadow .14s ease;
    }
    .kw-pr-dock:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0, 0, 0, 0.44); }
    .kw-pr-badge {
      padding: 2px 6px; border-radius: 999px;
      background: linear-gradient(135deg, #f59e0b, #ec4899);
      color: #fff; font-size: 9.5px; font-weight: 800; letter-spacing: .04em;
    }
    .kw-pr-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px;
      width: min(470px, calc(100vw - 28px)); z-index: 95;
      display: flex; flex-direction: column;
      border-radius: 18px; overflow: hidden;
      border: 1px solid rgba(251, 191, 36, 0.35);
      background: linear-gradient(180deg, rgba(20, 18, 36, 0.97), rgba(14, 22, 38, 0.97));
      color: #f8fafc; font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.62);
      backdrop-filter: blur(14px);
    }
    .kw-pr-drawer[hidden] { display: none !important; }
    .kw-pr-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 14px 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.16), rgba(236, 72, 153, 0.14));
    }
    .kw-pr-head h2 { margin: 0; font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
    .kw-pr-stats {
      display: flex; flex-wrap: wrap; gap: 6px; padding: 9px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.03);
    }
    .kw-pr-pill {
      padding: 4px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 700;
      background: rgba(255, 255, 255, 0.09); color: #f1f5f9;
    }
    .kw-pr-tabs {
      display: flex; gap: 4px; padding: 8px 12px; overflow-x: auto;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .kw-pr-tab {
      border: 0; border-radius: 999px; padding: 6px 10px; white-space: nowrap;
      background: rgba(255, 255, 255, 0.07); color: #cbd5e1;
      font: 700 11.5px/1 system-ui, sans-serif; cursor: pointer;
    }
    .kw-pr-tab.on { background: linear-gradient(135deg, #f59e0b, #ec4899); color: #fff; }
    .kw-pr-body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 11px; }
    .kw-pr-card {
      padding: 11px 12px; border-radius: 13px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .kw-pr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 9px; }
    .kw-pr-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .kw-pr-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kw-pr-btn {
      border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 9px;
      padding: 6px 10px; background: rgba(255, 255, 255, 0.1);
      color: #f8fafc; font: 700 12px/1.1 system-ui, sans-serif; cursor: pointer;
      text-decoration: none; display: inline-flex; align-items: center; gap: 5px;
    }
    .kw-pr-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.2); }
    .kw-pr-btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .kw-pr-btn-gold { background: linear-gradient(135deg, #f59e0b, #f97316); border-color: transparent; color: #1c1206; }
    .kw-pr-btn-pink { background: linear-gradient(135deg, #ec4899, #8b5cf6); border-color: transparent; color: #fff; }
    .kw-pr-input {
      flex: 1; min-width: 140px; padding: 7px 10px; border-radius: 9px;
      border: 1px solid rgba(255, 255, 255, 0.18); background: rgba(0, 0, 0, 0.28);
      color: #fff; font: 500 12.5px system-ui, sans-serif;
    }
    .kw-pr-bar { height: 7px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); overflow: hidden; }
    .kw-pr-bar > i { display: block; height: 100%; border-radius: 999px; transition: width .35s ease; }
    .kw-pr-pet-float {
      position: fixed; left: 20px; bottom: 86px; z-index: 62;
      display: flex; flex-direction: column; align-items: center; gap: 2px;
      cursor: pointer; user-select: none;
      animation: kwPrFloat 2.8s ease-in-out infinite;
      filter: drop-shadow(0 8px 14px rgba(0,0,0,.42));
    }
    .kw-pr-pet-tag {
      padding: 2px 7px; border-radius: 999px;
      background: rgba(18, 16, 36, 0.88); color: #fef3c7;
      border: 1px solid rgba(251, 191, 36, 0.4);
      font: 700 10.5px/1.2 system-ui, sans-serif; white-space: nowrap;
    }
    @keyframes kwPrFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    .kw-pr-parade-layer {
      position: fixed; inset: 0; pointer-events: none; z-index: 98; overflow: hidden;
    }
    .kw-pr-marcher {
      position: fixed; bottom: 26px; left: -90px;
      display: flex; flex-direction: column; align-items: center;
      animation: kwPrMarch 8.5s linear forwards;
      filter: drop-shadow(0 8px 16px rgba(0,0,0,.42));
    }
    @keyframes kwPrMarch {
      0% { transform: translateX(0) translateY(0); opacity: 0; }
      8% { opacity: 1; }
      25% { transform: translateX(28vw) translateY(-10px); }
      50% { transform: translateX(55vw) translateY(0); }
      75% { transform: translateX(82vw) translateY(-12px); }
      92% { opacity: 1; }
      100% { transform: translateX(calc(100vw + 150px)) translateY(0); opacity: 0; }
    }
    .kw-pr-drop {
      position: fixed; top: -36px; pointer-events: none; z-index: 99;
      animation: kwPrFall 3.8s linear forwards;
      filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35));
    }
    @keyframes kwPrFall {
      0% { transform: translateY(0) rotate(0deg); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(calc(100vh + 60px)) rotate(260deg); opacity: 0; }
    }
    .kw-pr-rush-stage {
      position: relative; height: 210px; border-radius: 14px; overflow: hidden;
      background: radial-gradient(circle at 50% 25%, #3b2458, #141c34);
      border: 1px solid rgba(255,255,255,0.14);
    }
    .kw-pr-rush-target {
      position: absolute; border: 0; background: none; font-size: 32px;
      cursor: pointer; transition: transform .1s ease; user-select: none;
      filter: drop-shadow(0 4px 10px rgba(0,0,0,.45));
    }
    .kw-pr-rush-target:active { transform: scale(1.3); }
    @media (max-width: 640px) {
      .kw-pr-dock { right: 12px; bottom: 384px; padding: 7px 11px; font-size: 12px; }
      .kw-pr-pet-float { left: 10px; bottom: 72px; }
    }
  `;
  document.head.appendChild(st);
}

export function mountPetRowExpansion(root = document.body) {
  injectStyles();
  let disposed = false;
  let activeTab = "shops";
  let state = defaultState();
  let xmasPets = {};
  let rushTimer = 0;
  let rushRunning = false;
  let rushScore = 0;
  let rushLeft = 18;
  let expTick = 0;

  const dock = document.createElement("button");
  dock.type = "button";
  dock.className = "kw-pr-dock";
  dock.innerHTML = `<span>🐾</span><span>Pet Row</span><span class="kw-pr-badge">125 SHOPS</span>`;

  const drawer = document.createElement("aside");
  drawer.className = "kw-pr-drawer";
  drawer.hidden = true;
  drawer.setAttribute("aria-label", "Pet Row Grand Boulevard");

  const floatPet = document.createElement("div");
  floatPet.className = "kw-pr-pet-float";
  floatPet.hidden = true;
  floatPet.title = "Tap to pet your Boulevard companion!";

  const paradeLayer = document.createElement("div");
  paradeLayer.className = "kw-pr-parade-layer";

  root.appendChild(dock);
  root.appendChild(drawer);
  root.appendChild(floatPet);
  root.appendChild(paradeLayer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  async function load() {
    try {
      const saved = await kvGet(KV_KEY);
      if (saved && typeof saved === "object") state = { ...defaultState(), ...saved };
      ensureDaily(state);
      const xm = await kvGet("xmas");
      if (xm && xm.pets && typeof xm.pets === "object") xmasPets = xm.pets;
    } catch {}
    if (!disposed) {
      renderFloatPet();
      if (!drawer.hidden) renderDrawer();
    }
  }

  function renderFloatPet() {
    if (!state.showPet || !state.companion) {
      floatPet.hidden = true;
      return;
    }
    const c = state.companion;
    const wCfg = state.wardrobeCfg || { hat: "hat_none", aura: "aura_none", badge: "badge_none" };
    const hat = WARDROBE.find((x) => x.id === wCfg.hat);
    const aura = WARDROBE.find((x) => x.id === wCfg.aura);
    const badge = WARDROBE.find((x) => x.id === wCfg.badge);
    const svg = petRowSvg(c.house, c.id, 58, c.mood >= 75 ? "happy" : c.energy < 30 ? "sleepy" : "happy", c.lvl >= 5 ? 3 : c.lvl >= 3 ? 2 : 1);
    floatPet.style.filter = aura?.css || "drop-shadow(0 8px 14px rgba(0,0,0,.42))";
    floatPet.innerHTML = `${hat?.glyph ? `<span style="font-size:20px;margin-bottom:-10px;position:relative;z-index:2">${hat.glyph}</span>` : ""}${svg}<span class="kw-pr-pet-tag">${badge?.glyph ? badge.glyph + " " : ""}${esc(c.name)} · Lv.${c.lvl}</span>`;
    floatPet.hidden = false;
  }

  function addXp(n) {
    state.xp += n;
    if (state.companion) {
      state.companion.xp += n;
      const need = state.companion.lvl * 40;
      if (state.companion.xp >= need) {
        state.companion.xp -= need;
        state.companion.lvl += 1;
        state.tokens += 20;
        toast(`${state.companion.name} leveled up to Lv.${state.companion.lvl}! (+20 Paw Tokens)`);
      }
    }
  }

  function launchParade() {
    state.parades += 1;
    addXp(18);
    save();
    const paradeCast = [
      ["prism_kitsunes", "pkx_eternal"],
      ["sky_whales", "sw_eternal"],
      ["sea_angels", "ang_eternal"],
      ["qilin", "ql_eternal"],
      ["servals", "sv_eternal"],
      ["snow_owls", "so_eternal"],
      ["binturongs", "bt_eternal"],
      ["wombats", "wb_eternal"],
      ["tapirs", "tp_eternal"],
      ["kiwis", "kw_eternal"],
      ["pikas", "pk_eternal"],
      ["numbats", "nm_eternal"],
      ["meerkats", "mk_eternal"],
      ["chinchillas", "ch_nebula"],
      ["lynxes", "lx_aurora"],
      ["manuls", "mn_eternal"],
    ];
    paradeCast.forEach(([h, id], idx) => {
      const m = document.createElement("div");
      m.className = "kw-pr-marcher";
      m.style.animationDelay = `${idx * 0.52}s`;
      m.innerHTML = `${petRowSvg(h, id, 64, "love", 3)}`;
      paradeLayer.appendChild(m);
      setTimeout(() => m.remove(), 9800 + idx * 550);
    });
    toast("Pet Row Grand Parade is marching across Kitsune World! 🎉");
    renderDrawer();
  }

  function launchShower(id) {
    const sh = SHOWERS.find((x) => x.id === id) || SHOWERS[0];
    for (let i = 0; i < 24; i++) {
      const d = document.createElement("div");
      d.className = "kw-pr-drop";
      d.textContent = pick(sh.glyphs);
      d.style.left = `${2 + Math.random() * 94}vw`;
      d.style.fontSize = `${18 + Math.random() * 14}px`;
      d.style.animationDelay = `${Math.random() * 1.4}s`;
      paradeLayer.appendChild(d);
      setTimeout(() => d.remove(), 5600);
    }
    toast(`${sh.label} drifting across Kitsune World!`);
  }

  function dupeCount() {
    let n = 0;
    for (const v of Object.values(state.stickers || {})) if (v > 1) n += v - 1;
    return n;
  }

  function fuseStickers() {
    const keys = Object.keys(state.stickers || {}).filter((k) => state.stickers[k] > 1);
    let spent = 0;
    for (const k of keys) {
      while (state.stickers[k] > 1 && spent < 2) { state.stickers[k] -= 1; spent += 1; }
      if (spent >= 2) break;
    }
    if (spent < 2) return toast("Need 2 duplicate stickers to fuse!");
    const pool = STICKERS.filter((s) => s.rarity === "epic" || s.rarity === "legendary" || s.rarity === "rare");
    const hit = pick(pool);
    state.stickers[hit.id] = (state.stickers[hit.id] || 0) + 1;
    state.fusions = (state.fusions || 0) + 1;
    state.tokens += 15;
    addXp(28);
    state.lastPull = { ...hit, isDupe: false, refund: 0 };
    save();
    toast(`Fused into ${hit.icon} ${hit.name} (${hit.rarity.toUpperCase()}) +15 tokens!`);
    launchShower("stars");
    renderDrawer();
  }

  function rollCapsule() {
    if (state.tokens < 35) return toast("Need 35 Paw Tokens for a Grand Showcase Capsule!");
    state.tokens -= 35;
    state.rolls += 1;
    const u = Math.random() * 100;
    const rar = u < 4 ? "legendary" : u < 18 ? "epic" : u < 48 ? "rare" : "common";
    const pool = STICKERS.filter((x) => x.rarity === rar);
    const hit = pick(pool.length ? pool : STICKERS);
    const isDupe = !!state.stickers[hit.id];
    state.stickers[hit.id] = (state.stickers[hit.id] || 0) + 1;
    const refund = isDupe ? { common: 12, rare: 20, epic: 35, legendary: 65 }[rar] : 0;
    state.tokens += refund;
    state.lastPull = { ...hit, isDupe, refund };
    addXp(rar === "legendary" ? 35 : rar === "epic" ? 22 : 12);
    save();
    toast(isDupe ? `Duplicate ${hit.name} (+${refund} refund tokens)` : `Pulled ${hit.icon} ${hit.name} (${rar.toUpperCase()})!`);
    renderDrawer();
  }

  function care(kind) {
    if (!state.companion) return;
    ensureDaily(state);
    const c = state.companion;
    state.careCount += 1;
    state.daily.care += 1;
    if (kind === "feed") {
      c.energy = clamp(c.energy + 22, 0, 100);
      c.mood = clamp(c.mood + 10, 0, 100);
      c.bond = clamp(c.bond + 6, 0, 100);
      state.tokens += 6;
      addXp(12);
      toast(`${c.name} munched a Pet Row treat! +6 tokens`);
    } else if (kind === "play") {
      c.energy = clamp(c.energy - 8, 0, 100);
      c.mood = clamp(c.mood + 20, 0, 100);
      c.bond = clamp(c.bond + 10, 0, 100);
      state.tokens += 9;
      addXp(16);
      toast(`${c.name} zoomed happily down the Boulevard! +9 tokens`);
    } else if (kind === "read") {
      c.energy = clamp(c.energy + 8, 0, 100);
      c.mood = clamp(c.mood + 16, 0, 100);
      c.bond = clamp(c.bond + 12, 0, 100);
      state.tokens += 10;
      addXp(20);
      toast(`Read a cozy chapter with ${c.name}! +10 tokens`);
    } else if (kind === "sing") {
      c.energy = clamp(c.energy + 18, 0, 100);
      c.mood = clamp(c.mood + 18, 0, 100);
      c.bond = clamp(c.bond + 9, 0, 100);
      state.tokens += 8;
      addXp(15);
      toast(`Hummed a lullaby for ${c.name}! +8 tokens`);
    } else {
      c.energy = clamp(c.energy + 12, 0, 100);
      c.mood = clamp(c.mood + 14, 0, 100);
      c.bond = clamp(c.bond + 8, 0, 100);
      state.tokens += 7;
      addXp(13);
      toast(`${c.name} is freshly brushed and gleaming! +7 tokens`);
    }
    save();
    renderFloatPet();
    renderDrawer();
  }

  function enterShowdown(eventId) {
    if (!state.companion) return toast("Adopt a Boulevard companion first in the Promenade tab!");
    const ev = SHOWDOWN_EVENTS.find((e) => e.id === eventId);
    if (!ev) return;
    if (state.tokens < ev.cost) return toast(`Need ${ev.cost} Paw Tokens to enter ${ev.name}!`);
    ensureDaily(state);
    state.tokens -= ev.cost;
    state.shows = (state.shows || 0) + 1;
    state.daily.shows += 1;
    const c = state.companion;
    const base =
      ev.stat === "energy" ? c.energy * 0.72 + c.mood * 0.18 + c.lvl * 5 :
      ev.stat === "bond" ? c.bond * 0.72 + c.mood * 0.2 + c.lvl * 5 :
      ev.stat === "mood" ? c.mood * 0.75 + c.bond * 0.15 + c.lvl * 5 :
      (c.mood + c.energy + c.bond) * 0.26 + c.lvl * 9;
    const myScore = Math.round(clamp(base + Math.random() * 28, 30, 130));
    const entries = [{ name: c.name, house: c.house, id: c.id, score: myScore, isMe: true }];
    for (const [rh, rid] of ev.rivals) {
      const rMeta = HOUSE_BY_SLUG[rh]?.meta?.[rid];
      entries.push({
        name: rMeta?.name || rid,
        house: rh,
        id: rid,
        score: Math.round(52 + Math.random() * 58),
        isMe: false,
      });
    }
    entries.sort((a, b) => b.score - a.score);
    const place = entries.findIndex((x) => x.isMe) + 1;
    const prize = place === 1 ? ev.cost * 4 : place === 2 ? ev.cost * 2 + 6 : place === 3 ? ev.cost + 4 : 6;
    state.tokens += prize;
    if (place === 1) state.golds = (state.golds || 0) + 1;
    if (place === 2) state.silvers = (state.silvers || 0) + 1;
    if (place === 3) state.bronzes = (state.bronzes || 0) + 1;
    c.energy = clamp(c.energy - 10, 10, 100);
    c.bond = clamp(c.bond + 6, 0, 100);
    state.lastShow = { event: ev.name, icon: ev.icon, place, prize, entries };
    addXp(place === 1 ? 30 : place === 2 ? 20 : 12);
    save();
    const medal = place === 1 ? "🥇 Gold" : place === 2 ? "🥈 Silver" : place === 3 ? "🥉 Bronze" : "🎀 Finalist";
    toast(`${ev.name}: ${medal}! Won +${prize} Paw Tokens!`);
    renderFloatPet();
    renderDrawer();
  }

  function startRush() {
    if (rushRunning) return;
    rushRunning = true;
    rushScore = 0;
    rushLeft = 18;
    renderDrawer();
    const stage = drawer.querySelector("[data-rush-stage]");
    const scoreEl = drawer.querySelector("[data-rush-score]");
    const timeEl = drawer.querySelector("[data-rush-time]");
    if (!stage) { rushRunning = false; return; }
    const spawn = () => {
      if (!rushRunning || disposed) return;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kw-pr-rush-target";
      const isGold = Math.random() < 0.28;
      b.textContent = isGold ? "✨" : pick(["🥜", "🫧", "❄️", "🍏", "🌿", "🍯", "🐟"]);
      b.style.left = `${8 + Math.random() * 78}%`;
      b.style.top = `${10 + Math.random() * 68}%`;
      b.onclick = () => {
        rushScore += isGold ? 3 : 1;
        if (scoreEl) scoreEl.textContent = String(rushScore);
        b.remove();
      };
      stage.appendChild(b);
      setTimeout(() => b.remove(), 1150);
    };
    spawn();
    rushTimer = window.setInterval(() => {
      rushLeft -= 1;
      if (timeEl) timeEl.textContent = `${rushLeft}s`;
      spawn();
      if (rushLeft <= 0) {
        clearInterval(rushTimer);
        rushRunning = false;
        const reward = Math.max(12, rushScore * 3);
        state.tokens += reward;
        state.rushes += 1;
        addXp(18 + rushScore);
        save();
        toast(`Treat Rush finished! ${rushScore} pts → +${reward} Paw Tokens`);
        renderDrawer();
      }
    }, 1000);
  }

  function filteredHouses() {
    const q = state.search.trim().toLowerCase();
    return HOUSES.filter((h) => {
      if (state.filter === "new" && !NEW_SLUGS.has(h.slug)) return false;
      if (state.filter !== "all" && state.filter !== "new" && districtOf(h.slug) !== state.filter) return false;
      if (q && !h.name.toLowerCase().includes(q) && !h.noun.toLowerCase().includes(q) && !h.slug.includes(q)) return false;
      return true;
    }).sort((a, b) => (NEW_SLUGS.has(b.slug) ? 1 : 0) - (NEW_SLUGS.has(a.slug) ? 1 : 0));
  }

  function renderShopsTab() {
    const list = filteredHouses();
    const totalPets = HOUSES.reduce((n, h) => n + h.rows.length, 0);
    const totalOwned = HOUSES.reduce((n, h) => n + h.ids.filter((id) => xmasPets[id]).length, 0);
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(245,158,11,0.16),rgba(139,92,246,0.16))">
        <div class="kw-pr-between">
          <div>
            <strong>🎉 Centennial Milestone: ${HOUSES.length} Pet Row Shops!</strong>
            <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">+15 brand-new shops across 3 waves — crowned by Shop #100 Savannah Serval Observatory!</div>
          </div>
          <div class="kw-pr-row">
            <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-stamp5>Stamp 5</button>
            <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-parade>🎉 Parade</button>
          </div>
        </div>
        <div style="font-size:11.5px;color:#fde68a;margin-top:6px">
          ${HOUSES.length} shops total · ${totalOwned}/${totalPets} residents discovered
        </div>
      </div>
      <div class="kw-pr-row">
        <input class="kw-pr-input" data-pr-search placeholder="Search ${HOUSES.length} shops..." value="${esc(state.search)}">
      </div>
      <div class="kw-pr-row">
        ${[["all", "All"], ["new", "✨ New (40)"], ["land", "Land"], ["sea", "Sea"], ["sky", "Sky"], ["mythic", "Mythic"]].map(([k, lbl]) =>
          `<button type="button" class="kw-pr-btn ${state.filter === k ? "kw-pr-btn-gold" : ""}" data-pr-filter="${k}">${lbl}</button>`
        ).join("")}
      </div>
      <div class="kw-pr-grid">
        ${list.map((h) => {
          const owned = h.ids.filter((id) => xmasPets[id]).length;
          const isNew = NEW_SLUGS.has(h.slug);
          const stamped = !!state.stamps[h.slug];
          const sample = h.meta[h.ambassadors?.[0]] || h.rows[0];
          const thumb = sample ? petRowSvg(h.slug, sample.id, 44, "happy", 1) : "";
          return `
            <div class="kw-pr-card" style="${isNew ? "border-color:rgba(251,191,36,0.55)" : ""}">
              <div style="display:flex;gap:8px;align-items:center">
                <div style="width:44px;height:44px;flex:none">${thumb}</div>
                <div>
                  <div style="font-weight:800;font-size:12.5px;line-height:1.2">${h.icon} ${esc(h.name)} ${isNew ? `<span class="kw-pr-badge">NEW</span>` : ""}</div>
                  <div style="font-size:11px;color:#cbd5e1;margin-top:2px">${owned}/${h.rows.length} ${esc(h.noun)}</div>
                </div>
              </div>
              <div class="kw-pr-row" style="margin-top:8px">
                <a class="kw-pr-btn kw-pr-btn-gold" href="#world/houses/${h.slug}">Visit</a>
                <button type="button" class="kw-pr-btn" data-pr-stamp="${h.slug}" ${stamped ? "disabled" : ""}>${stamped ? "✓ Stamped" : "Stamp +12"}</button>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderPromenadeTab() {
    const c = state.companion;
    const activeCard = c ? `
      <div class="kw-pr-card" style="text-align:center;background:linear-gradient(135deg,rgba(56,189,248,0.14),rgba(236,72,153,0.14))">
        <div style="width:92px;height:92px;margin:0 auto">${petRowSvg(c.house, c.id, 92, c.mood >= 75 ? "love" : "happy", c.lvl >= 5 ? 3 : c.lvl >= 3 ? 2 : 1)}</div>
        <div style="font-size:16px;font-weight:800;margin-top:4px">${esc(c.name)} <span class="kw-pr-pill">Lv.${c.lvl}</span></div>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">${esc(HOUSE_BY_SLUG[c.house]?.name || c.house)} · XP ${c.xp}/${c.lvl * 40}</div>
        <div style="display:grid;gap:6px;margin-top:10px;text-align:left;font-size:11.5px">
          <div>Mood ${c.mood}% <div class="kw-pr-bar"><i style="width:${c.mood}%;background:#fb7185"></i></div></div>
          <div>Energy ${c.energy}% <div class="kw-pr-bar"><i style="width:${c.energy}%;background:#38bdf8"></i></div></div>
          <div>Bond ${c.bond}% <div class="kw-pr-bar"><i style="width:${c.bond}%;background:#fbbf24"></i></div></div>
        </div>
        <div class="kw-pr-row" style="justify-content:center;margin-top:10px">
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-care="feed">🍎 Feed</button>
          <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-care="play">🎾 Play</button>
          <button type="button" class="kw-pr-btn" data-pr-care="groom">✨ Groom</button>
          <button type="button" class="kw-pr-btn" data-pr-care="read">📚 Read</button>
          <button type="button" class="kw-pr-btn" data-pr-care="sing">🎵 Sing</button>
          <button type="button" class="kw-pr-btn" data-pr-rename>✏️ Rename</button>
          <button type="button" class="kw-pr-btn" data-pr-toggle-pet>${state.showPet ? "Hide Float" : "Show Float"}</button>
        </div>
      </div>` : `
      <div class="kw-pr-card" style="text-align:center">
        <strong>Adopt your Grand Boulevard Companion!</strong>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px">Pick any resident below to walk beside you in Kitsune World.</div>
      </div>`;

    return `
      ${activeCard}
      <div class="kw-pr-grid">
        ${STARTER_POOL.map((p) => {
          const h = HOUSE_BY_SLUG[p.house];
          const r = h?.meta?.[p.id];
          if (!r) return "";
          const isCur = c?.house === p.house && c?.id === p.id;
          return `
            <div class="kw-pr-card" style="display:flex;align-items:center;gap:8px;${isCur ? "border-color:#fbbf24" : ""}">
              <div style="width:48px;height:48px;flex:none">${petRowSvg(p.house, p.id, 48, "happy", 1)}</div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:800;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</div>
                <div style="font-size:10.5px;color:#cbd5e1">${h.icon} NEW</div>
                <button type="button" class="kw-pr-btn ${isCur ? "" : "kw-pr-btn-gold"}" style="margin-top:5px" data-pr-adopt="${p.house}:${p.id}" ${isCur ? "disabled" : ""}>${isCur ? "Active" : "Adopt"}</button>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderArenaTab() {
    const ls = state.lastShow;
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.16),rgba(236,72,153,0.14))">
        <div class="kw-pr-between">
          <div>
            <strong>Pet Row Showdown Arena</strong>
            <div style="font-size:11.5px;color:#cbd5e1">Enter your Boulevard companion against rival ambassadors!</div>
          </div>
          <span class="kw-pr-pill">🥇${state.golds || 0} 🥈${state.silvers || 0} 🥉${state.bronzes || 0}</span>
        </div>
      </div>
      ${ls ? `
        <div class="kw-pr-card" style="border-color:rgba(251,191,36,0.5)">
          <div class="kw-pr-between">
            <strong>${ls.icon} ${esc(ls.event)} — #${ls.place} Place!</strong>
            <span class="kw-pr-pill" style="background:rgba(251,191,36,0.22);color:#fde68a">+${ls.prize} tokens</span>
          </div>
          <div style="display:grid;gap:7px;margin-top:9px">
            ${ls.entries.map((en, i) => `
              <div>
                <div class="kw-pr-between" style="font-size:11.5px;margin-bottom:2px">
                  <span>${i + 1}. ${en.isMe ? "<b>★ " + esc(en.name) + "</b>" : esc(en.name)}</span>
                  <span>${en.score} pts</span>
                </div>
                <div class="kw-pr-bar"><i style="width:${Math.min(100, Math.round((en.score / 130) * 100))}%;background:${en.isMe ? "#fbbf24" : "#64748b"}"></i></div>
              </div>`).join("")}
          </div>
        </div>` : ""}
      ${SHOWDOWN_EVENTS.map((ev) => `
        <div class="kw-pr-card kw-pr-between">
          <div>
            <strong>${ev.icon} ${esc(ev.name)}</strong>
            <div style="font-size:11.5px;color:#cbd5e1">${esc(ev.desc)}</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-show="${ev.id}" ${!state.companion || state.tokens < ev.cost ? "disabled" : ""}>Enter (${ev.cost})</button>
        </div>`).join("")}`;
  }

  function renderTalesTab() {
    ensureDaily(state);
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(56,189,248,0.14),rgba(139,92,246,0.14))">
        <strong>Keeper's Daily Challenges</strong>
        <div style="display:grid;gap:8px;margin-top:8px">
          ${DAILY_QUESTS.map((dq) => {
            const val = Math.min(dq.target, state.daily[dq.stat] || 0);
            const done = val >= dq.target;
            const got = !!state.daily.claimed[dq.id];
            return `
              <div class="kw-pr-between" style="font-size:12px">
                <div>
                  <strong>${esc(dq.name)}</strong> (${val}/${dq.target})
                  <div style="font-size:11px;color:#cbd5e1">${esc(dq.desc)}</div>
                </div>
                <button type="button" class="kw-pr-btn ${got ? "" : done ? "kw-pr-btn-gold" : ""}" data-pr-dq="${dq.id}" ${got || !done ? "disabled" : ""}>${got ? "Done" : done ? `Claim +${dq.reward}` : `+${dq.reward}`}</button>
              </div>`;
          }).join("")}
        </div>
      </div>
      <div style="font-size:12px;font-weight:800;color:#fde68a;margin-top:2px">📖 New Wing Folklore</div>
      ${TALES.map((t) => `
        <div class="kw-pr-card">
          <div class="kw-pr-between">
            <strong>${t.icon} ${esc(t.title)}</strong>
            <a class="kw-pr-btn" href="#world/houses/${t.slug}">Visit</a>
          </div>
          <p style="margin:6px 0 0;font-size:12px;line-height:1.45;color:#e2e8f0">${esc(t.text)}</p>
        </div>`).join("")}`;
  }

  function renderArcadeTab() {
    const dailyReady = state.dailyDay !== todayIso();
    const streakReady = state.streakDay !== todayIso();
    const streakIdx = Math.min(STREAK_REWARDS.length - 1, state.streakCount || 0);
    const last = state.lastPull;
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.14),rgba(56,189,248,0.14))">
        <div class="kw-pr-between">
          <div>
            <strong>📅 14-Day Login Streak (Day ${(state.streakCount || 0)}/14)</strong>
            <div style="font-size:11px;color:#cbd5e1">${STREAK_REWARDS.map((v, i) => `<span style="margin-right:5px;color:${i < (state.streakCount || 0) ? "#4ade80" : i === streakIdx && streakReady ? "#fde68a" : "#94a3b8"}">D${i + 1}:${v}</span>`).join("")}</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-streak ${streakReady ? "" : "disabled"}>${streakReady ? `Claim +${STREAK_REWARDS[streakIdx]}` : "Claimed"}</button>
        </div>
      </div>
      <div class="kw-pr-card">
        <div class="kw-pr-between">
          <div>
            <strong>Daily Boulevard Gift Box</strong>
            <div style="font-size:12px;color:#cbd5e1">Claim +45 Paw Tokens & +15 XP once per day.</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-daily ${dailyReady ? "" : "disabled"}>${dailyReady ? "Claim +45" : "Claimed"}</button>
        </div>
      </div>
      <div class="kw-pr-card">
        <div class="kw-pr-between">
          <strong>Treat Rush Mini-Game</strong>
          <span>Pts: <b data-rush-score>${rushScore}</b> · <b data-rush-time>${rushLeft}s</b></span>
        </div>
        <div class="kw-pr-rush-stage" data-rush-stage style="margin-top:8px">
          ${rushRunning ? "" : `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:12px">
            <span style="font-size:12.5px;color:#e2e8f0">Tap treats & sparkles (✨ = +3) before they vanish!</span>
            <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-rush>Start Treat Rush</button>
          </div>`}
        </div>
      </div>
      <div class="kw-pr-card">
        <div class="kw-pr-between">
          <div>
            <strong>🔮 Sticker Fusion Shrine</strong>
            <div style="font-size:11.5px;color:#cbd5e1">Fuse 2 duplicate stickers into a guaranteed Rare/Epic/Legendary roll +15 tokens!</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-fuse ${dupeCount() < 2 ? "disabled" : ""}>Fuse (${dupeCount()} dupes)</button>
        </div>
      </div>
      <div class="kw-pr-card">
        <div class="kw-pr-between">
          <div>
            <strong>Grand Showcase Capsule</strong>
            <div style="font-size:11.5px;color:#cbd5e1">35 tokens · 52% Common · 30% Rare · 14% Epic · 4% Legendary</div>
          </div>
          <div class="kw-pr-row">
            <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-roll ${state.tokens < 35 ? "disabled" : ""}>Roll (35)</button>
            <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-roll3 ${state.tokens < 95 ? "disabled" : ""}>Roll ×3 (95)</button>
          </div>
        </div>
        ${last ? `<div class="kw-pr-card" style="margin-top:8px;border-left:3px solid ${RARITY_COLOR[last.rarity]}">
          <strong>${last.icon} ${esc(last.name)}</strong> <span style="color:${RARITY_COLOR[last.rarity]};font-size:11px;font-weight:800">${last.rarity.toUpperCase()}</span>
          <div style="font-size:11.5px;color:#cbd5e1">${last.isDupe ? `Duplicate refunded +${last.refund} tokens.` : "New sticker added to your album!"}</div>
        </div>` : ""}
        <div class="kw-pr-grid" style="margin-top:9px">
          ${STICKERS.map((st) => {
            const cnt = state.stickers[st.id] || 0;
            return `<div class="kw-pr-card" style="padding:8px;opacity:${cnt ? 1 : 0.45};border-left:3px solid ${RARITY_COLOR[st.rarity]}">
              <div style="font-weight:700;font-size:12px">${st.icon} ${esc(st.name)}</div>
              <div style="font-size:10.5px;color:#cbd5e1">${cnt ? `Owned ×${cnt}` : st.rarity.toUpperCase()}</div>
            </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderPassportTab() {
    const rank = rankOf(state.xp);
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.14),rgba(56,189,248,0.14))">
        <div class="kw-pr-between">
          <div>
            <strong style="font-size:15px">${rank.icon} ${rank.name}</strong>
            <div style="font-size:12px;color:#cbd5e1">${state.xp} XP · ${Object.keys(state.stamps).length}/${HOUSES.length} Stamps · ${Object.keys(state.stickers).length}/${STICKERS.length} Stickers</div>
          </div>
          <div class="kw-pr-row">
            <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-stamp5>Stamp 5</button>
            <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-parade>🎉 Parade</button>
          </div>
        </div>
      </div>
      ${MILESTONES.map((m) => {
        const done = m.check(state);
        const got = !!state.claimed[m.id];
        return `
          <div class="kw-pr-card kw-pr-between">
            <div>
              <strong>${m.icon} ${esc(m.name)}</strong>
              <div style="font-size:11.5px;color:#cbd5e1">${esc(m.desc)}</div>
            </div>
            <button type="button" class="kw-pr-btn ${got ? "" : done ? "kw-pr-btn-gold" : ""}" data-pr-claim="${m.id}" ${got || !done ? "disabled" : ""}>
              ${got ? "Claimed" : done ? `Claim +${m.reward}` : `+${m.reward}`}
            </button>
          </div>`;
      }).join("")}`;
  }

  function renderRoomsTab() {
    const owned = new Set(state.roomOwned || ["wall_hearth", "rug_cream", "lamp_none", "toy_ball"]);
    const cfg = state.roomCfg || { wall: "wall_hearth", rug: "rug_cream", lamp: "lamp_none", toy: "toy_ball" };
    const wall = ROOM_ITEMS.find((x) => x.id === cfg.wall) || ROOM_ITEMS[0];
    const rug = ROOM_ITEMS.find((x) => x.id === cfg.rug) || ROOM_ITEMS[4];
    const lamp = ROOM_ITEMS.find((x) => x.id === cfg.lamp) || ROOM_ITEMS[7];
    const toy = ROOM_ITEMS.find((x) => x.id === cfg.toy) || ROOM_ITEMS[10];
    const c = state.companion;
    const petHtml = c ? petRowSvg(c.house, c.id, 92, "happy", c.lvl >= 5 ? 3 : c.lvl >= 3 ? 2 : 1) : petRowSvg("servals", "sv_eternal", 92, "love", 3);
    return `
      <div class="kw-pr-card" style="padding:0;overflow:hidden;border-color:rgba(251,191,36,0.45)">
        <div style="position:relative;height:180px;background:${wall.bg};display:flex;align-items:flex-end;justify-content:center;padding-bottom:16px">
          ${lamp.emoji ? `<div style="position:absolute;top:14px;left:18px;font-size:24px">${lamp.emoji}</div><div style="position:absolute;top:14px;right:18px;font-size:24px">${lamp.emoji}</div>` : ""}
          <div style="position:absolute;bottom:14px;width:180px;height:36px;border-radius:50%;background:${rug.color};opacity:0.88;box-shadow:0 4px 14px rgba(0,0,0,0.4)"></div>
          <div style="position:relative;z-index:2;animation:kwPrFloat 2.8s ease-in-out infinite">${petHtml}</div>
          <div style="position:absolute;bottom:18px;right:24px;font-size:28px;z-index:3">${toy.emoji}</div>
        </div>
        <div style="padding:9px 12px;font-size:11.5px;color:#fde68a;background:rgba(0,0,0,0.28)">
          🏠 <b>${esc(c?.name || "Centennial Guest")}</b>'s Cozy Lounge · ${owned.size}/${ROOM_ITEMS.length} decor owned
        </div>
      </div>
      <div class="kw-pr-card">
        <div style="font-size:11.5px;font-weight:700;margin-bottom:6px">🌈 World Ambiance Shower</div>
        <div class="kw-pr-row">
          ${SHOWERS.map((s) => `<button type="button" class="kw-pr-btn" data-pr-shower="${s.id}">${s.label}</button>`).join("")}
        </div>
      </div>
      <div class="kw-pr-grid">
        ${ROOM_ITEMS.map((it) => {
          const has = owned.has(it.id);
          const on = cfg[it.slot] === it.id;
          return `
            <div class="kw-pr-card kw-pr-between" style="${on ? "border-color:#fbbf24" : ""}">
              <div>
                <div style="font-weight:800;font-size:12px">${it.icon} ${esc(it.name)}</div>
                <div style="font-size:10.5px;color:#cbd5e1;text-transform:uppercase">${it.slot}</div>
              </div>
              <button type="button" class="kw-pr-btn ${on ? "" : has ? "kw-pr-btn-pink" : "kw-pr-btn-gold"}" data-pr-room="${it.id}" ${on || (!has && state.tokens < it.cost) ? "disabled" : ""}>
                ${on ? "Equipped" : has ? "Equip" : `Buy ${it.cost}`}
              </button>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderQuestsTab() {
    const act = state.activeExp;
    const now = Date.now();
    const cur = act ? EXPEDITIONS.find((e) => e.id === act.id) : null;
    const left = act ? Math.max(0, Math.ceil((act.endsAt - now) / 1000)) : 0;
    const pct = cur && act ? Math.min(100, Math.round(((cur.secs - Math.max(0, (act.endsAt - now) / 1000)) / cur.secs) * 100)) : 0;
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(56,189,248,0.16),rgba(139,92,246,0.16))">
        <strong>🧭 Pet Row Expeditions</strong>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">Send scouts across the 100-shop Boulevard for Paw Tokens & rare relics!</div>
        ${cur && act ? `
          <div style="margin-top:9px">
            <div class="kw-pr-between" style="font-size:12px">
              <span>${cur.icon} <b>${esc(cur.name)}</b></span>
              <span>${left > 0 ? `${left}s left` : "Ready!"}</span>
            </div>
            <div class="kw-pr-bar" style="margin:6px 0"><i style="width:${pct}%;background:#38bdf8"></i></div>
            <div class="kw-pr-row">
              <button type="button" class="kw-pr-btn ${left > 0 ? "" : "kw-pr-btn-gold"}" data-pr-exp-claim ${left > 0 ? "disabled" : ""}>${left > 0 ? "Scouting..." : `Claim +${cur.tokens} & Relic!`}</button>
              ${left > 0 ? `<button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-exp-speed ${state.tokens < 20 ? "disabled" : ""}>⚡ Speed Up (20)</button>` : ""}
            </div>
          </div>` : ""}
      </div>
      ${EXPEDITIONS.map((e) => `
        <div class="kw-pr-card kw-pr-between">
          <div>
            <strong>${e.icon} ${esc(e.name)}</strong>
            <div style="font-size:11.5px;color:#cbd5e1">${esc(e.desc)} · ${e.secs}s → +${e.tokens} tokens</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-exp="${e.id}" ${act ? "disabled" : ""}>Go</button>
        </div>`).join("")}
      <div style="font-size:12px;font-weight:800;color:#fde68a;margin-top:2px">💎 Relic Vault (${Object.keys(state.relics || {}).length}/${RELICS.length})</div>
      <div class="kw-pr-grid">
        ${RELICS.map((r) => {
          const cnt = state.relics?.[r.id] || 0;
          return `<div class="kw-pr-card" style="padding:8px;opacity:${cnt ? 1 : 0.45}">
            <div style="font-weight:700;font-size:12px">${r.icon} ${esc(r.name)}</div>
            <div style="font-size:10.5px;color:#cbd5e1">${cnt ? `Found ×${cnt}` : r.zone}</div>
          </div>`;
        }).join("")}
      </div>`;
  }

  function renderHatchTab() {
    const ae = state.activeEgg;
    const tierDef = ae ? EGG_TIERS.find((x) => x.id === ae.tierId) : null;
    const hatched = Array.isArray(state.hatched) ? state.hatched : [];
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.16),rgba(236,72,153,0.14))">
        <strong>🥚 Starlight Egg Hatchery</strong>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">Incubate eggs pulling real residents from all ${HOUSES.length} Pet Row shops — with Shiny Starlight odds!</div>
        ${ae && tierDef ? `
          <div style="margin-top:10px;text-align:center">
            <div style="font-size:40px;animation:kwPrFloat 1.6s ease-in-out infinite">${tierDef.icon}</div>
            <div style="font-weight:800;font-size:13px">${esc(tierDef.name)} · ${ae.warmth}% warm</div>
            <div class="kw-pr-bar" style="margin:7px 0"><i style="width:${ae.warmth}%;background:linear-gradient(90deg,#f59e0b,#ec4899)"></i></div>
            <div class="kw-pr-row" style="justify-content:center">
              <button type="button" class="kw-pr-btn ${ae.warmth >= 100 ? "kw-pr-btn-gold" : "kw-pr-btn-pink"}" data-pr-egg-warm>${ae.warmth >= 100 ? "✨ Hatch Now!" : "🔥 Warm Egg (+35%)"}</button>
              ${ae.warmth < 100 ? `<button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-egg-instant ${state.tokens < 30 ? "disabled" : ""}>⚡ Instant (30)</button>` : ""}
            </div>
          </div>` : ""}
      </div>
      <div class="kw-pr-grid">
        ${EGG_TIERS.map((et) => `
          <div class="kw-pr-card">
            <div style="font-weight:800;font-size:12.5px">${et.icon} ${esc(et.name)}</div>
            <div style="font-size:11px;color:#cbd5e1;margin:3px 0 8px">${esc(et.desc)} (${et.shinyPct}% Shiny!)</div>
            <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-egg-buy="${et.id}" ${ae || state.tokens < et.cost ? "disabled" : ""}>Buy (${et.cost})</button>
          </div>`).join("")}
      </div>
      <div style="font-size:12px;font-weight:800;color:#fde68a">🐣 Recent Hatches (${hatched.length})</div>
      <div class="kw-pr-grid">
        ${hatched.slice(0, 24).map((hp) => `
          <div class="kw-pr-card" style="display:flex;align-items:center;gap:8px;${hp.shiny ? "border-color:#ffd858;box-shadow:0 0 12px rgba(255,216,88,0.22)" : ""}">
            <div style="width:44px;height:44px;flex:none">${petRowSvg(hp.house, hp.id, 44, "love", hp.shiny ? 2 : 1)}</div>
            <div style="flex:1;min-width:0">
              <div style="font-weight:800;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${hp.shiny ? "✨ " : ""}${esc(hp.name)}</div>
              <div style="font-size:10px;color:#cbd5e1;text-transform:uppercase">${esc(hp.tier)}${hp.shiny ? " · SHINY" : ""}</div>
              <button type="button" class="kw-pr-btn" style="margin-top:4px;padding:3px 7px;font-size:10.5px" data-pr-adopt="${hp.house}:${hp.id}">Set Pet</button>
            </div>
          </div>`).join("") || `<div style="font-size:11.5px;color:#cbd5e1">Hatch your first egg above to fill your hatchery!</div>`}
      </div>`;
  }

  function renderStyleTab() {
    const owned = new Set(state.wardrobeOwned || ["hat_none", "aura_none", "badge_none"]);
    const cfg = state.wardrobeCfg || { hat: "hat_none", aura: "aura_none", badge: "badge_none" };
    const hat = WARDROBE.find((x) => x.id === cfg.hat);
    const aura = WARDROBE.find((x) => x.id === cfg.aura);
    const badge = WARDROBE.find((x) => x.id === cfg.badge);
    const c = state.companion;
    const petHtml = c ? petRowSvg(c.house, c.id, 92, "happy", c.lvl >= 5 ? 3 : c.lvl >= 3 ? 2 : 1) : petRowSvg("servals", "sv_eternal", 92, "love", 3);
    return `
      <div class="kw-pr-card" style="text-align:center;background:linear-gradient(135deg,rgba(236,72,153,0.16),rgba(56,189,248,0.14))">
        <div style="display:inline-flex;flex-direction:column;align-items:center;filter:${aura?.css || "none"}">
          ${hat?.glyph ? `<span style="font-size:28px;margin-bottom:-14px;position:relative;z-index:2">${hat.glyph}</span>` : ""}
          ${petHtml}
        </div>
        <div style="font-weight:800;font-size:13px;margin-top:4px">${badge?.glyph || "🐾"} ${esc(c?.name || "Centennial Guest")}</div>
        <div style="font-size:11px;color:#cbd5e1">Equipped accessories appear live on your floating world companion! (${owned.size}/${WARDROBE.length} owned)</div>
      </div>
      <div class="kw-pr-grid">
        ${WARDROBE.map((it) => {
          const has = owned.has(it.id);
          const on = cfg[it.slot] === it.id;
          return `
            <div class="kw-pr-card kw-pr-between" style="${on ? "border-color:#fbbf24" : ""}">
              <div>
                <div style="font-weight:800;font-size:12px">${it.icon} ${esc(it.name)}</div>
                <div style="font-size:10.5px;color:#cbd5e1;text-transform:uppercase">${it.slot}</div>
              </div>
              <button type="button" class="kw-pr-btn ${on ? "" : has ? "kw-pr-btn-pink" : "kw-pr-btn-gold"}" data-pr-style="${it.id}" ${on || (!has && state.tokens < it.cost) ? "disabled" : ""}>
                ${on ? "Worn" : has ? "Wear" : `Buy ${it.cost}`}
              </button>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderTradeTab() {
    const relicTotal = Object.values(state.relics || {}).reduce((a, b) => a + b, 0);
    const dupes = dupeCount();
    const trades = [
      { id: "tr_relic_tok", title: "Sell 1 Expedition Relic", desc: "Exchange any relic for a rich merchant payout.", costLabel: "1 Relic", rewardLabel: "+55 Tokens & +20 XP", can: relicTotal >= 1 },
      { id: "tr_relic3_tok", title: "Bulk Relic Exchange", desc: "Sell 3 relics at once for a big collector bonus!", costLabel: "3 Relics", rewardLabel: "+190 Tokens & +65 XP", can: relicTotal >= 3 },
      { id: "tr_dupe_tok", title: "Recycle 1 Duplicate Sticker", desc: "Trade an extra sticker for quick Paw Tokens.", costLabel: "1 Dupe", rewardLabel: "+28 Tokens & +12 XP", can: dupes >= 1 },
      { id: "tr_dupe3_tok", title: "Bulk Sticker Bundle", desc: "Trade 3 duplicate stickers for a fat coin pouch!", costLabel: "3 Dupes", rewardLabel: "+95 Tokens & +40 XP", can: dupes >= 3 },
      { id: "tr_tok_egg", title: "Merchant Mystery Crate", desc: "Swap tokens directly for a warmed Aurora Egg!", costLabel: "75 Tokens", rewardLabel: "Aurora Egg (65% warm)", can: state.tokens >= 75 && !state.activeEgg },
      { id: "tr_tok_prism", title: "Merchant Prism Crate", desc: "Swap tokens for a warmed Royal Prism Egg!", costLabel: "200 Tokens", rewardLabel: "Prism Egg (70% warm)", can: state.tokens >= 200 && !state.activeEgg },
      { id: "tr_relic_boost", title: "Companion Feast Bundle", desc: "Trade 1 Relic to max Mood, Energy & Bond +15!", costLabel: "1 Relic", rewardLabel: "Full Boost +35 XP", can: relicTotal >= 1 && !!state.companion },
      { id: "tr_dupe_boost", title: "Starlight Snack Pack", desc: "Trade 1 Dupe to max Mood & Energy + Bond +10!", costLabel: "1 Dupe", rewardLabel: "Full Boost +22 XP", can: dupes >= 1 && !!state.companion },
    ];
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.16),rgba(56,189,248,0.14))">
        <strong>🤝 Traveling Merchant Post</strong>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">Relics available: <b>${relicTotal}</b> · Duplicate stickers: <b>${dupes}</b> · Tokens: <b>${state.tokens}</b></div>
      </div>
      ${trades.map((tr) => `
        <div class="kw-pr-card kw-pr-between">
          <div>
            <strong>${esc(tr.title)}</strong>
            <div style="font-size:11.5px;color:#cbd5e1">${esc(tr.desc)} · <i>${tr.costLabel} → ${tr.rewardLabel}</i></div>
          </div>
          <button type="button" class="kw-pr-btn ${tr.can ? "kw-pr-btn-gold" : ""}" data-pr-trade="${tr.id}" ${tr.can ? "" : "disabled"}>Swap</button>
        </div>`).join("")}`;
  }

  function renderAlbumTab() {
    const chasePool = HOUSES.flatMap((h) => h.rows.filter((r) => r.tier === "chase").map((r) => ({ house: h.slug, houseName: h.name, icon: h.icon, ...r })));
    const showcase = Array.from({ length: 8 }, () => pick(chasePool));
    const totalOwned = HOUSES.reduce((n, h) => n + h.ids.filter((id) => xmasPets[id]).length, 0);
    const totalPets = HOUSES.reduce((n, h) => n + h.rows.length, 0);
    const shinies = (state.hatched || []).filter((h) => h.shiny).length;
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.2),rgba(236,72,153,0.18))">
        <div class="kw-pr-between">
          <div>
            <strong>📸 Grand Trophy Case (${HOUSES.length} Shops)</strong>
            <div style="font-size:11.5px;color:#fde68a">${totalPets.toLocaleString()} total pets · ${chasePool.length} Ultra-Rare Chases</div>
          </div>
          <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-mega>🎉 Mega Festival</button>
        </div>
        <div class="kw-pr-between" style="margin-top:8px">
          <span style="font-size:11.5px;color:#fff0b8">🏆 <b>4,000+ Unique Pets Milestone!</b></span>
          <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-gift4k ${state.gift4k ? "disabled" : ""}>${state.gift4k ? "Claimed" : "Claim +150"}</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:9px;text-align:center;font-size:11px">
          <div class="kw-pr-card" style="padding:7px"><b>${totalOwned}</b><br>Pets</div>
          <div class="kw-pr-card" style="padding:7px"><b>${Object.keys(state.stamps).length}/${HOUSES.length}</b><br>Stamps</div>
          <div class="kw-pr-card" style="padding:7px"><b>${shinies}</b><br>Shinies</div>
          <div class="kw-pr-card" style="padding:7px"><b>${Object.keys(state.stickers).length}/${STICKERS.length}</b><br>Stickers</div>
          <div class="kw-pr-card" style="padding:7px"><b>${Object.keys(state.relics || {}).length}/${RELICS.length}</b><br>Relics</div>
          <div class="kw-pr-card" style="padding:7px"><b>${state.golds || 0}</b><br>Golds</div>
        </div>
      </div>
      <div class="kw-pr-between">
        <strong style="font-size:12px;color:#fde68a">✨ Ultra-Rare Chase Showcase</strong>
        <button type="button" class="kw-pr-btn" data-pr-shuffle>Shuffle</button>
      </div>
      <div class="kw-pr-grid">
        ${showcase.map((sc) => `
          <div class="kw-pr-card" style="text-align:center;border-color:rgba(255,92,184,0.45)">
            <div style="width:68px;height:68px;margin:0 auto">${petRowSvg(sc.house, sc.id, 68, "love", 3)}</div>
            <div style="font-weight:800;font-size:11.5px;margin-top:3px">${esc(sc.name)}</div>
            <div style="font-size:10px;color:#f9a8d4">${sc.icon} ${esc(sc.houseName)}</div>
            <a class="kw-pr-btn" style="margin-top:5px;padding:3px 7px;font-size:10.5px" href="#world/houses/${sc.house}">Visit</a>
          </div>`).join("")}
      </div>`;
  }

  function newBingoCard() {
    const pool = [...HOUSES].sort(() => Math.random() - 0.5).slice(0, 9);
    state.bingo = {
      cells: pool.map((h) => {
        const p = h.meta[h.ambassadors?.[0]] || h.rows[0];
        return { slug: h.slug, id: p.id, name: h.name.split(" ")[0], marked: false };
      }),
      lines: 0,
      blackout: false,
    };
  }

  function bingoLinesCount(cells) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return wins.filter(([a,b,c]) => cells[a].marked && cells[b].marked && cells[c].marked).length;
  }

  function renderBingoTab() {
    if (!state.bingo?.cells?.length) newBingoCard();
    const bg = state.bingo;
    const markedCount = bg.cells.filter((c) => c.marked).length;
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(139,92,246,0.18),rgba(251,191,36,0.16))">
        <div class="kw-pr-between">
          <div>
            <strong>🎲 Pet Row Stamp Bingo</strong>
            <div style="font-size:11.5px;color:#cbd5e1">${markedCount}/9 stamped · ${bg.lines} line(s) · Line = +65 · Blackout = +220!</div>
          </div>
          <button type="button" class="kw-pr-btn" data-pr-bingo-new>New Card</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">
        ${bg.cells.map((c) => `
          <div class="kw-pr-card" style="padding:7px;text-align:center;${c.marked ? "border-color:#4ade80;background:rgba(74,222,128,0.16)" : ""}">
            <div style="width:48px;height:48px;margin:0 auto">${petRowSvg(c.slug, c.id, 48, c.marked ? "love" : "happy", 1)}</div>
            <div style="font-size:10.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.name)}</div>
            <div style="font-size:10px;color:${c.marked ? "#4ade80" : "#94a3b8"}">${c.marked ? "✓ STAMPED" : "Waiting"}</div>
          </div>`).join("")}
      </div>
      <button type="button" class="kw-pr-btn kw-pr-btn-gold" style="justify-content:center;padding:10px" data-pr-bingo-draw ${bg.blackout || state.tokens < 15 ? "disabled" : ""}>${bg.blackout ? "🎉 Blackout Complete!" : "🎲 Draw Stamp Ball (15 Tokens)"}</button>`;
  }

  const WHEEL_PRIZES = [
    { id: "tok30", label: "+30 Tokens", icon: "🪙", color: "#38bdf8" },
    { id: "tok60", label: "+60 Tokens", icon: "💰", color: "#4ade80" },
    { id: "tok90", label: "+90 Tokens", icon: "💵", color: "#34d399" },
    { id: "jackpot", label: "+120 JACKPOT", icon: "👑", color: "#fbbf24" },
    { id: "mega", label: "+200 MEGA JACKPOT", icon: "🌟", color: "#f59e0b" },
    { id: "xp40", label: "+40 XP", icon: "⭐", color: "#c084fc" },
    { id: "xp80", label: "+80 XP", icon: "🚀", color: "#a855f7" },
    { id: "egg", label: "Meadow Egg", icon: "🥚", color: "#fb923c" },
    { id: "egg_aurora", label: "Aurora Egg", icon: "🪺", color: "#38bdf8" },
    { id: "egg_prism", label: "Royal Prism Egg", icon: "💎", color: "#e879f9" },
    { id: "boost", label: "Full Pet Boost", icon: "💗", color: "#f472b6" },
    { id: "relic", label: "Random Relic", icon: "💎", color: "#2dd4bf" },
    { id: "relic2", label: "Double Relics", icon: "🧳", color: "#14b8a6" },
    { id: "sticker", label: "Bonus Sticker", icon: "🎁", color: "#a78bfa" },
  ];

  function renderSpinTab() {
    const freeReady = state.spinDay !== todayIso();
    const last = state.lastSpin;
    return `
      <div class="kw-pr-card" style="text-align:center;background:linear-gradient(135deg,rgba(251,191,36,0.18),rgba(139,92,246,0.18))">
        <strong>🎡 Grand Boulevard Prize Wheel</strong>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">1 Free Spin daily · Extra spins cost 25 Paw Tokens!</div>
        ${last ? `<div class="kw-pr-pill" style="display:inline-block;margin-top:8px;background:rgba(251,191,36,0.22);color:#fde68a">Last win: ${last.icon} ${esc(last.label)}</div>` : ""}
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:10px 0">
          ${WHEEL_PRIZES.map((wp) => `
            <div class="kw-pr-card" style="padding:7px;border-left:3px solid ${wp.color};text-align:left;font-size:11.5px;font-weight:700">
              ${wp.icon} ${esc(wp.label)}
            </div>`).join("")}
        </div>
        <button type="button" class="kw-pr-btn ${freeReady ? "kw-pr-btn-gold" : "kw-pr-btn-pink"}" style="padding:10px 18px" data-pr-spin ${!freeReady && state.tokens < 25 ? "disabled" : ""}>
          ${freeReady ? "🎉 Free Daily Spin!" : "🎡 Spin Again (25 Tokens)"}
        </button>
      </div>`;
  }

  let matchBoard = null;
  let matchOpen = [];
  let matchMoves = 0;
  let matchLock = false;

  function initMatchBoard() {
    const picks = [...HOUSES].sort(() => Math.random() - 0.5).slice(0, 4).map((h) => {
      const r = h.meta[h.ambassadors?.[0]] || h.rows[0];
      return { slug: h.slug, id: r.id, name: r.name, key: `${h.slug}:${r.id}` };
    });
    matchBoard = [...picks, ...picks].sort(() => Math.random() - 0.5).map((c) => ({ ...c, done: false }));
    matchOpen = [];
    matchMoves = 0;
    matchLock = false;
  }

  function renderMatchTab() {
    if (!matchBoard) initMatchBoard();
    const won = matchBoard.every((c) => c.done);
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(56,189,248,0.16),rgba(236,72,153,0.16))">
        <div class="kw-pr-between">
          <div>
            <strong>🃏 Pet Row Memory Match</strong>
            <div style="font-size:11.5px;color:#cbd5e1">Moves: <b>${matchMoves}</b> · Win = +75 Tokens (+30 bonus in ≤6 moves!)</div>
          </div>
          <button type="button" class="kw-pr-btn" data-pr-match-reset>New</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">
        ${matchBoard.map((c, idx) => {
          const faceUp = c.done || matchOpen.includes(idx);
          return `
            <button type="button" class="kw-pr-card" data-pr-match="${idx}" style="height:78px;padding:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;${c.done ? "border-color:#4ade80;background:rgba(74,222,128,0.16)" : ""}">
              ${faceUp ? petRowSvg(c.slug, c.id, 52, c.done ? "love" : "happy", 1) : `<span style="font-size:24px">🐾</span>`}
            </button>`;
        }).join("")}
      </div>
      ${won ? `<div class="kw-pr-card" style="text-align:center;color:#4ade80;font-weight:800">🎉 Matched all pairs in ${matchMoves} moves!</div>` : ""}`;
  }

  let quizCur = null;
  let quizStreak = 0;

  function makeQuiz() {
    const h = pick(HOUSES);
    const pet = pick(h.rows);
    const decoys = [...HOUSES].filter((x) => x.slug !== h.slug).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [h, ...decoys].sort(() => Math.random() - 0.5).map((x) => ({ slug: x.slug, label: `${x.icon} ${x.name}` }));
    quizCur = { slug: h.slug, petId: pet.id, petName: pet.name, tier: pet.tier, opts, answered: false, ok: false };
  }

  function renderQuizTab() {
    if (!quizCur) makeQuiz();
    const qz = quizCur;
    return `
      <div class="kw-pr-card" style="text-align:center;background:linear-gradient(135deg,rgba(139,92,246,0.18),rgba(56,189,248,0.16))">
        <strong>❓ Pet Row Trivia Challenge</strong>
        <div style="font-size:11.5px;color:#cbd5e1">Streak: <b>${quizStreak}</b> · Right answer = +35 Tokens & +18 XP!</div>
        <div style="width:76px;height:76px;margin:10px auto">${petRowSvg(qz.slug, qz.petId, 76, qz.answered ? (qz.ok ? "love" : "sad") : "happy", 1)}</div>
        <div style="font-weight:800;font-size:13.5px;margin-bottom:8px">Which shop houses <i>${esc(qz.petName)}</i>?</div>
        <div style="display:grid;gap:6px">
          ${qz.opts.map((o) => `
            <button type="button" class="kw-pr-btn" style="justify-content:center;padding:8px" data-pr-quiz="${o.slug}" ${qz.answered ? "disabled" : ""}>${esc(o.label)}</button>`).join("")}
        </div>
        ${qz.answered ? `<button type="button" class="kw-pr-btn kw-pr-btn-gold" style="margin-top:9px" data-pr-quiz-next>Next Question →</button>` : ""}
      </div>`;
  }

  const GUILDS = [
    { id: "sunburst", name: "Sunburst Sentries", icon: "🏜️", perk: "+15% Daily Tokens", color: "#f59e0b" },
    { id: "aurora", name: "Aurora Gliders", icon: "🌌", perk: "+15% Boulevard XP", color: "#38bdf8" },
    { id: "lagoon", name: "Lagoon Keepers", icon: "🪸", perk: "Extra Egg Warmth", color: "#2dd4bf" },
    { id: "shrine", name: "Shrine Foxes", icon: "🦊", perk: "Daily Foxfire Bonus", color: "#ec4899" },
    { id: "whales", name: "Cloud-Fin Mariners", icon: "🐋", perk: "+20% Expedition Luck", color: "#60a5fa" },
    { id: "owls", name: "Starlight Owls", icon: "🦉", perk: "+15% Arena Score", color: "#c084fc" },
    { id: "blossom", name: "Blossom Wardens", icon: "🌸", perk: "Extra Care Mood", color: "#f472b6" },
    { id: "prism", name: "Prism Champions", icon: "🏆", perk: "125-Shop Prestige Aura", color: "#fbbf24" },
  ];

  function renderGuildTab() {
    const gId = state.guildId || "";
    const cur = GUILDS.find((g) => g.id === gId);
    const glvl = state.guildLvl || 1;
    const gxp = state.guildXp || 0;
    const stipendReady = state.guildDay !== todayIso();
    return `
      <div class="kw-pr-card" style="background:linear-gradient(135deg,rgba(251,191,36,0.18),rgba(236,72,153,0.16))">
        <strong>🏰 Pet Row Guild Hall</strong>
        <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">${cur ? `Joined <b>${cur.icon} ${esc(cur.name)}</b> · Lv.${glvl} (${esc(cur.perk)})` : "Join one of 4 Boulevard Guilds for daily stipends & perks!"}</div>
        ${cur ? `
          <div class="kw-pr-bar" style="margin:8px 0"><i style="width:${Math.min(100, Math.round((gxp / (glvl * 100)) * 100))}%;background:${cur.color}"></i></div>
          <div class="kw-pr-row">
            <button type="button" class="kw-pr-btn kw-pr-btn-gold" data-pr-guild-donate ${state.tokens < 40 ? "disabled" : ""}>Donate 40 Tokens (+50 G-XP)</button>
            <button type="button" class="kw-pr-btn kw-pr-btn-pink" data-pr-guild-stipend ${stipendReady ? "" : "disabled"}>${stipendReady ? `Daily Stipend +${30 + glvl * 10}` : "Claimed Today"}</button>
          </div>` : ""}
      </div>
      <div class="kw-pr-grid">
        ${GUILDS.map((g) => `
          <div class="kw-pr-card" style="border-left:3px solid ${g.color};${gId === g.id ? "border-color:#fbbf24" : ""}">
            <div style="font-weight:800;font-size:12.5px">${g.icon} ${esc(g.name)}</div>
            <div style="font-size:11px;color:#cbd5e1;margin:3px 0 7px">${esc(g.perk)}</div>
            <button type="button" class="kw-pr-btn ${gId === g.id ? "" : "kw-pr-btn-gold"}" data-pr-guild-join="${g.id}" ${gId === g.id ? "disabled" : ""}>${gId === g.id ? "Joined" : "Join Guild"}</button>
          </div>`).join("")}
      </div>`;
  }

  function renderDrawer() {
    const rank = rankOf(state.xp);
    const tabs = [
      ["shops", "🏘️ Shops"],
      ["promenade", "🐾 Pet"],
      ["guild", "🏰 Guild"],
      ["style", "👗 Style"],
      ["hatch", "🥚 Hatch"],
      ["quiz", "❓ Quiz"],
      ["match", "🃏 Match"],
      ["spin", "🎡 Spin"],
      ["bingo", "🎲 Bingo"],
      ["rooms", "🏠 Rooms"],
      ["quests", "🧭 Quests"],
      ["trade", "🤝 Trade"],
      ["arena", "🏆 Arena"],
      ["tales", "📖 Tales"],
      ["arcade", "🎁 Arcade"],
      ["album", "📸 Album"],
      ["passport", "📬 Passport"],
    ];
    const bodyHtml =
      activeTab === "shops" ? renderShopsTab() :
      activeTab === "promenade" ? renderPromenadeTab() :
      activeTab === "guild" ? renderGuildTab() :
      activeTab === "style" ? renderStyleTab() :
      activeTab === "hatch" ? renderHatchTab() :
      activeTab === "quiz" ? renderQuizTab() :
      activeTab === "match" ? renderMatchTab() :
      activeTab === "spin" ? renderSpinTab() :
      activeTab === "bingo" ? renderBingoTab() :
      activeTab === "rooms" ? renderRoomsTab() :
      activeTab === "quests" ? renderQuestsTab() :
      activeTab === "trade" ? renderTradeTab() :
      activeTab === "arena" ? renderArenaTab() :
      activeTab === "tales" ? renderTalesTab() :
      activeTab === "arcade" ? renderArcadeTab() :
      activeTab === "album" ? renderAlbumTab() :
      renderPassportTab();

    drawer.innerHTML = `
      <div class="kw-pr-head">
        <h2>🐾 Pet Row Boulevard</h2>
        <button type="button" class="kw-pr-btn" data-pr-close aria-label="Close">✕</button>
      </div>
      <div class="kw-pr-stats">
        <span class="kw-pr-pill">🪙 ${state.tokens}</span>
        <span class="kw-pr-pill">${rank.icon} ${rank.name}</span>
        <span class="kw-pr-pill">📬 ${Object.keys(state.stamps).length}/${HOUSES.length}</span>
        <span class="kw-pr-pill">🥇 ${state.golds || 0}</span>
      </div>
      <div class="kw-pr-tabs">
        ${tabs.map(([k, lbl]) => `<button type="button" class="kw-pr-tab ${activeTab === k ? "on" : ""}" data-pr-tab="${k}">${lbl}</button>`).join("")}
      </div>
      <div class="kw-pr-body">${bodyHtml}</div>`;

    drawer.querySelector("[data-pr-close]").onclick = () => { drawer.hidden = true; };
    drawer.querySelectorAll("[data-pr-tab]").forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.prTab; renderDrawer(); };
    });
    const search = drawer.querySelector("[data-pr-search]");
    if (search) search.oninput = (e) => { state.search = e.target.value; renderDrawer(); };
    drawer.querySelectorAll("[data-pr-filter]").forEach((b) => {
      b.onclick = () => { state.filter = b.dataset.prFilter; renderDrawer(); };
    });
    drawer.querySelectorAll("[data-pr-stamp]").forEach((b) => {
      b.onclick = () => {
        ensureDaily(state);
        const sl = b.dataset.prStamp;
        if (state.stamps[sl]) return;
        state.stamps[sl] = todayIso();
        state.daily.stamps += 1;
        state.tokens += 12;
        addXp(10);
        save();
        toast(`Stamped ${HOUSE_BY_SLUG[sl]?.name || sl}! (+12 Paw Tokens)`);
        renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-pr-adopt]").forEach((b) => {
      b.onclick = () => {
        const [house, id] = b.dataset.prAdopt.split(":");
        const r = HOUSE_BY_SLUG[house]?.meta?.[id];
        if (!r) return;
        state.companion = { house, id, name: r.name, mood: 85, energy: 85, bond: 20, lvl: 1, xp: 0 };
        state.showPet = true;
        addXp(15);
        save();
        renderFloatPet();
        toast(`Adopted ${r.name} as your Boulevard companion!`);
        renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-pr-care]").forEach((b) => { b.onclick = () => care(b.dataset.prCare); });
    drawer.querySelectorAll("[data-pr-room]").forEach((b) => {
      b.onclick = () => {
        const it = ROOM_ITEMS.find((x) => x.id === b.dataset.prRoom);
        if (!it) return;
        if (!Array.isArray(state.roomOwned)) state.roomOwned = ["wall_hearth", "rug_cream", "lamp_none", "toy_ball"];
        if (!state.roomCfg) state.roomCfg = { wall: "wall_hearth", rug: "rug_cream", lamp: "lamp_none", toy: "toy_ball" };
        if (!state.roomOwned.includes(it.id)) {
          if (state.tokens < it.cost) return toast(`Need ${it.cost} Paw Tokens for ${it.name}!`);
          state.tokens -= it.cost;
          state.roomOwned.push(it.id);
          addXp(18);
          toast(`Bought & equipped ${it.icon} ${it.name}!`);
        } else {
          toast(`Equipped ${it.icon} ${it.name}!`);
        }
        state.roomCfg[it.slot] = it.id;
        save();
        renderDrawer();
      };
    });
    const togglePet = drawer.querySelector("[data-pr-toggle-pet]");
    if (togglePet) togglePet.onclick = () => { state.showPet = !state.showPet; save(); renderFloatPet(); renderDrawer(); };
    const renameBtn = drawer.querySelector("[data-pr-rename]");
    if (renameBtn) renameBtn.onclick = () => {
      if (!state.companion) return;
      const next = window.prompt("Give your Boulevard companion a nickname:", state.companion.name);
      if (!next || !next.trim()) return;
      state.companion.name = next.trim().slice(0, 28);
      save();
      renderFloatPet();
      renderDrawer();
      toast(`Renamed companion to ${state.companion.name}!`);
    };
    drawer.querySelectorAll("[data-pr-show]").forEach((b) => { b.onclick = () => enterShowdown(b.dataset.prShow); });
    drawer.querySelectorAll("[data-pr-dq]").forEach((b) => {
      b.onclick = () => {
        ensureDaily(state);
        const dq = DAILY_QUESTS.find((x) => x.id === b.dataset.prDq);
        if (!dq || state.daily.claimed[dq.id] || (state.daily[dq.stat] || 0) < dq.target) return;
        state.daily.claimed[dq.id] = true;
        state.tokens += dq.reward;
        addXp(20);
        save();
        toast(`Completed ${dq.name}! (+${dq.reward} Paw Tokens)`);
        renderDrawer();
      };
    });
    const daily = drawer.querySelector("[data-pr-daily]");
    if (daily) daily.onclick = () => {
      if (state.dailyDay === todayIso()) return;
      state.dailyDay = todayIso();
      state.tokens += 45;
      addXp(15);
      save();
      toast("Claimed your Daily Boulevard Gift Box! (+45 Paw Tokens)");
      renderDrawer();
    };
    const streakBtn = drawer.querySelector("[data-pr-streak]");
    if (streakBtn) streakBtn.onclick = () => {
      if (state.streakDay === todayIso()) return;
      const idx = Math.min(STREAK_REWARDS.length - 1, state.streakCount || 0);
      const reward = STREAK_REWARDS[idx];
      state.streakDay = todayIso();
      state.streakCount = (state.streakCount || 0) >= 14 ? 1 : (state.streakCount || 0) + 1;
      state.tokens += reward;
      addXp(15 + idx * 5);
      save();
      toast(`Day ${state.streakCount} Streak claimed! (+${reward} Paw Tokens)`);
      launchShower(state.streakCount === 7 ? "stars" : "petals");
      renderDrawer();
    };
    drawer.querySelectorAll("[data-pr-style]").forEach((b) => {
      b.onclick = () => {
        const it = WARDROBE.find((x) => x.id === b.dataset.prStyle);
        if (!it) return;
        if (!Array.isArray(state.wardrobeOwned)) state.wardrobeOwned = ["hat_none", "aura_none", "badge_none"];
        if (!state.wardrobeCfg) state.wardrobeCfg = { hat: "hat_none", aura: "aura_none", badge: "badge_none" };
        if (!state.wardrobeOwned.includes(it.id)) {
          if (state.tokens < it.cost) return toast(`Need ${it.cost} Paw Tokens for ${it.name}!`);
          state.tokens -= it.cost;
          state.wardrobeOwned.push(it.id);
          addXp(18);
          toast(`Unlocked & equipped ${it.icon} ${it.name}!`);
        } else {
          toast(`Equipped ${it.icon} ${it.name}!`);
        }
        state.wardrobeCfg[it.slot] = it.id;
        save();
        renderFloatPet();
        renderDrawer();
      };
    });
    const rushBtn = drawer.querySelector("[data-pr-rush]");
    if (rushBtn) rushBtn.onclick = startRush;
    const rollBtn = drawer.querySelector("[data-pr-roll]");
    if (rollBtn) rollBtn.onclick = rollCapsule;
    const roll3Btn = drawer.querySelector("[data-pr-roll3]");
    if (roll3Btn) roll3Btn.onclick = () => {
      if (state.tokens < 95) return toast("Need 95 Paw Tokens for a ×3 Capsule pull!");
      state.tokens -= 95;
      const got = [];
      let totalRef = 0;
      for (let i = 0; i < 3; i++) {
        state.rolls += 1;
        const u = Math.random() * 100;
        const rar = u < 5 ? "legendary" : u < 22 ? "epic" : u < 55 ? "rare" : "common";
        const pool = STICKERS.filter((x) => x.rarity === rar);
        const hit = pick(pool.length ? pool : STICKERS);
        const isDupe = !!state.stickers[hit.id];
        state.stickers[hit.id] = (state.stickers[hit.id] || 0) + 1;
        if (isDupe) totalRef += { common: 12, rare: 20, epic: 35, legendary: 65 }[rar];
        got.push(hit.icon);
        state.lastPull = { ...hit, isDupe, refund: isDupe ? { common: 12, rare: 20, epic: 35, legendary: 65 }[rar] : 0 };
        addXp(rar === "legendary" ? 35 : rar === "epic" ? 22 : 12);
      }
      state.tokens += totalRef;
      save();
      toast(`×3 Pull: ${got.join(" ")}${totalRef ? ` (+${totalRef} dupe refund)` : ""}!`);
      launchShower("stars");
      renderDrawer();
    };
    const fuseBtn = drawer.querySelector("[data-pr-fuse]");
    if (fuseBtn) fuseBtn.onclick = fuseStickers;
    drawer.querySelectorAll("[data-pr-egg-buy]").forEach((b) => {
      b.onclick = () => {
        if (state.activeEgg) return;
        const et = EGG_TIERS.find((x) => x.id === b.dataset.prEggBuy);
        if (!et || state.tokens < et.cost) return;
        state.tokens -= et.cost;
        state.activeEgg = { tierId: et.id, warmth: 10 };
        save();
        toast(`Placed ${et.icon} ${et.name} in the incubator!`);
        renderDrawer();
      };
    });
    const warmBtn = drawer.querySelector("[data-pr-egg-warm]");
    if (warmBtn) warmBtn.onclick = () => {
      const ae = state.activeEgg;
      if (!ae) return;
      const et = EGG_TIERS.find((x) => x.id === ae.tierId);
      if (!et) return;
      if (ae.warmth < 100) {
        ae.warmth = Math.min(100, ae.warmth + 35);
        save();
        renderDrawer();
        return;
      }
      const candidates = HOUSES.flatMap((h) => h.rows.filter((r) => et.tiers.includes(r.tier)).map((r) => ({ house: h.slug, ...r })));
      const hit = pick(candidates);
      const shiny = Math.random() * 100 < et.shinyPct;
      if (!Array.isArray(state.hatched)) state.hatched = [];
      state.hatched.unshift({ house: hit.house, id: hit.id, name: hit.name, tier: hit.tier, shiny });
      state.hatched = state.hatched.slice(0, 36);
      state.activeEgg = null;
      addXp(shiny ? 45 : 22);
      save();
      toast(`${shiny ? "✨ SHINY " : "🐣 "}Hatched ${hit.name} (${hit.tier.toUpperCase()})!`);
      launchShower(shiny ? "stars" : "petals");
      renderDrawer();
    };
    drawer.querySelectorAll("[data-pr-shower]").forEach((b) => { b.onclick = () => launchShower(b.dataset.prShower); });
    drawer.querySelectorAll("[data-pr-exp]").forEach((b) => {
      b.onclick = () => {
        if (state.activeExp) return;
        const e = EXPEDITIONS.find((x) => x.id === b.dataset.prExp);
        if (!e) return;
        state.activeExp = { id: e.id, endsAt: Date.now() + e.secs * 1000 };
        save();
        toast(`Started ${e.icon} ${e.name}! (${e.secs}s)`);
        clearInterval(expTick);
        expTick = window.setInterval(() => {
          if (disposed || drawer.hidden || activeTab !== "quests") return;
          renderDrawer();
          if (!state.activeExp || Date.now() >= state.activeExp.endsAt) clearInterval(expTick);
        }, 1000);
        renderDrawer();
      };
    });
    const expClaim = drawer.querySelector("[data-pr-exp-claim]");
    const expSpeed = drawer.querySelector("[data-pr-exp-speed]");
    if (expSpeed) expSpeed.onclick = () => {
      if (!state.activeExp || state.tokens < 20) return;
      state.tokens -= 20;
      state.activeExp.endsAt = Date.now() - 1;
      save();
      toast("⚡ Expedition completed instantly! Ready to claim!");
      renderDrawer();
    };
    if (expClaim) expClaim.onclick = () => {
      const act = state.activeExp;
      if (!act || Date.now() < act.endsAt) return;
      const e = EXPEDITIONS.find((x) => x.id === act.id);
      if (!e) return;
      const relId = pick(e.relics);
      const rel = RELICS.find((r) => r.id === relId);
      if (!state.relics) state.relics = {};
      state.relics[relId] = (state.relics[relId] || 0) + 1;
      state.tokens += e.tokens;
      state.expDone = (state.expDone || 0) + 1;
      state.activeExp = null;
      addXp(e.xp);
      save();
      toast(`Expedition complete! +${e.tokens} tokens & found ${rel?.icon || "💎"} ${rel?.name || "Relic"}!`);
      launchShower("stars");
      renderDrawer();
    };
    drawer.querySelectorAll("[data-pr-trade]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.prTrade;
        const spendOneRelic = () => {
          const k = Object.keys(state.relics || {}).find((x) => state.relics[x] > 0);
          if (!k) return false;
          state.relics[k] -= 1;
          if (state.relics[k] <= 0) delete state.relics[k];
          return true;
        };
        const spendDupes = (n) => {
          let left = n;
          for (const k of Object.keys(state.stickers || {})) {
            while (state.stickers[k] > 1 && left > 0) { state.stickers[k] -= 1; left -= 1; }
          }
          return left === 0;
        };
        if (id === "tr_relic_tok") {
          if (!spendOneRelic()) return;
          state.tokens += 55; addXp(20);
          toast("Traded 1 relic for +55 Paw Tokens!");
        } else if (id === "tr_relic3_tok") {
          const totalR = Object.values(state.relics || {}).reduce((a, b) => a + b, 0);
          if (totalR < 3) return;
          for (let i = 0; i < 3; i++) spendOneRelic();
          state.tokens += 190; addXp(65);
          toast("Bulk relic swap! +190 Paw Tokens & +65 XP!");
        } else if (id === "tr_dupe_tok") {
          if (!spendDupes(1)) return;
          state.tokens += 28; addXp(12);
          toast("Recycled 1 duplicate sticker for +28 Paw Tokens!");
        } else if (id === "tr_dupe3_tok") {
          if (dupeCount() < 3) return;
          spendDupes(3);
          state.tokens += 95; addXp(40);
          toast("Bulk sticker trade! +95 Paw Tokens & +40 XP!");
        } else if (id === "tr_tok_egg") {
          if (state.tokens < 75 || state.activeEgg) return;
          state.tokens -= 75;
          state.activeEgg = { tierId: "aurora", warmth: 65 };
          toast("Swapped for a warmed Aurora Egg! Check the Hatch tab!");
        } else if (id === "tr_tok_prism") {
          if (state.tokens < 200 || state.activeEgg) return;
          state.tokens -= 200;
          state.activeEgg = { tierId: "prism", warmth: 70 };
          toast("Swapped for a warmed Royal Prism Egg! Check the Hatch tab!");
        } else if (id === "tr_relic_boost") {
          if (!state.companion || !spendOneRelic()) return;
          state.companion.mood = 100;
          state.companion.energy = 100;
          state.companion.bond = clamp(state.companion.bond + 15, 0, 100);
          addXp(35);
          toast(`${state.companion.name} is energized & beaming!`);
          renderFloatPet();
        } else if (id === "tr_dupe_boost") {
          if (!state.companion || dupeCount() < 1) return;
          spendDupes(1);
          state.companion.mood = 100;
          state.companion.energy = 100;
          state.companion.bond = clamp(state.companion.bond + 10, 0, 100);
          addXp(22);
          toast(`${state.companion.name} loved the Starlight Snack Pack!`);
          renderFloatPet();
        }
        save();
        launchShower("petals");
        renderDrawer();
      };
    });
    drawer.querySelectorAll("[data-pr-parade]").forEach((b) => { b.onclick = launchParade; });
    const stamp5Btn = drawer.querySelector("[data-pr-stamp5]");
    if (stamp5Btn) stamp5Btn.onclick = () => {
      ensureDaily(state);
      const todo = filteredHouses().filter((h) => !state.stamps[h.slug]).slice(0, 5);
      if (!todo.length) return toast("All filtered shops are already stamped!");
      todo.forEach((h) => { state.stamps[h.slug] = todayIso(); state.daily.stamps += 1; });
      state.tokens += todo.length * 12;
      addXp(todo.length * 10);
      save();
      toast(`Stamped ${todo.length} shops! (+${todo.length * 12} Paw Tokens)`);
      renderDrawer();
    };
    const instantEggBtn = drawer.querySelector("[data-pr-egg-instant]");
    if (instantEggBtn) instantEggBtn.onclick = () => {
      const ae = state.activeEgg;
      if (!ae || state.tokens < 30) return;
      state.tokens -= 30;
      ae.warmth = 100;
      save();
      toast("⚡ Egg warmed to 100%! Ready to hatch!");
      renderDrawer();
    };
    const shuffleBtn = drawer.querySelector("[data-pr-shuffle]");
    if (shuffleBtn) shuffleBtn.onclick = () => renderDrawer();
    const megaBtn = drawer.querySelector("[data-pr-mega]");
    if (megaBtn) megaBtn.onclick = () => {
      launchParade();
      launchShower("stars");
      setTimeout(() => launchShower("petals"), 700);
      toast("🎉 Mega Festival launched across all 112 Pet Row shops!");
    };
    drawer.querySelectorAll("[data-pr-guild-join]").forEach((b) => {
      b.onclick = () => {
        const g = GUILDS.find((x) => x.id === b.dataset.prGuildJoin);
        if (!g) return;
        state.guildId = g.id;
        if (!state.guildLvl) state.guildLvl = 1;
        if (!state.guildXp) state.guildXp = 0;
        addXp(25);
        save();
        toast(`Joined ${g.icon} ${g.name}!`);
        launchShower("petals");
        renderDrawer();
      };
    });
    const gDonate = drawer.querySelector("[data-pr-guild-donate]");
    if (gDonate) gDonate.onclick = () => {
      if (!state.guildId || state.tokens < 40) return;
      state.tokens -= 40;
      state.guildXp = (state.guildXp || 0) + 50;
      const need = (state.guildLvl || 1) * 100;
      if (state.guildXp >= need) {
        state.guildXp -= need;
        state.guildLvl = (state.guildLvl || 1) + 1;
        state.tokens += 30;
        toast(`🏰 Guild leveled up to Lv.${state.guildLvl}! (+30 bonus tokens)`);
        launchShower("stars");
      } else {
        toast("Donated to your Guild Hall! (+50 Guild XP)");
      }
      addXp(25);
      save();
      renderDrawer();
    };
    const gStipend = drawer.querySelector("[data-pr-guild-stipend]");
    if (gStipend) gStipend.onclick = () => {
      if (!state.guildId || state.guildDay === todayIso()) return;
      state.guildDay = todayIso();
      const amt = 30 + (state.guildLvl || 1) * 10;
      state.tokens += amt;
      addXp(20);
      save();
      toast(`Claimed Daily Guild Stipend! (+${amt} Paw Tokens)`);
      renderDrawer();
    };
    const gift4k = drawer.querySelector("[data-pr-gift4k]");
    if (gift4k) gift4k.onclick = () => {
      if (state.gift4k) return;
      state.gift4k = true;
      state.tokens += 150;
      addXp(60);
      save();
      toast("🎉 Claimed the 4,000+ Unique Pets Milestone Gift (+150 Tokens)!");
      launchShower("stars");
      renderDrawer();
    };
    drawer.querySelectorAll("[data-pr-quiz]").forEach((b) => {
      b.onclick = () => {
        if (!quizCur || quizCur.answered) return;
        quizCur.answered = true;
        quizCur.ok = b.dataset.prQuiz === quizCur.slug;
        if (quizCur.ok) {
          quizStreak += 1;
          state.tokens += 35;
          addXp(18);
          save();
          toast(`✅ Correct! +35 Paw Tokens (Streak ${quizStreak})`);
          launchShower("petals");
        } else {
          quizStreak = 0;
          toast(`Not quite! That resident lives at ${HOUSE_BY_SLUG[quizCur.slug]?.name}.`);
        }
        renderDrawer();
      };
    });
    const quizNext = drawer.querySelector("[data-pr-quiz-next]");
    if (quizNext) quizNext.onclick = () => { makeQuiz(); renderDrawer(); };
    const matchReset = drawer.querySelector("[data-pr-match-reset]");
    if (matchReset) matchReset.onclick = () => { initMatchBoard(); renderDrawer(); };
    drawer.querySelectorAll("[data-pr-match]").forEach((b) => {
      b.onclick = () => {
        const idx = +b.dataset.prMatch;
        if (!matchBoard || matchLock || matchBoard[idx].done || matchOpen.includes(idx)) return;
        matchOpen.push(idx);
        renderDrawer();
        if (matchOpen.length === 2) {
          matchMoves += 1;
          const [i1, i2] = matchOpen;
          if (matchBoard[i1].key === matchBoard[i2].key) {
            matchBoard[i1].done = true;
            matchBoard[i2].done = true;
            matchOpen = [];
            if (matchBoard.every((c) => c.done)) {
              const bonus = matchMoves <= 6 ? 30 : 0;
              state.tokens += 75 + bonus;
              addXp(30);
              save();
              toast(`🃏 Memory Match won in ${matchMoves} moves! +${75 + bonus} tokens!`);
              launchShower("stars");
            }
            renderDrawer();
          } else {
            matchLock = true;
            setTimeout(() => { matchOpen = []; matchLock = false; if (!disposed && !drawer.hidden) renderDrawer(); }, 650);
          }
        }
      };
    });
    const spinBtn = drawer.querySelector("[data-pr-spin]");
    if (spinBtn) spinBtn.onclick = () => {
      const free = state.spinDay !== todayIso();
      if (!free && state.tokens < 25) return;
      if (free) state.spinDay = todayIso();
      else state.tokens -= 25;
      const wp = pick(WHEEL_PRIZES);
      state.lastSpin = wp;
      if (wp.id === "tok30") state.tokens += 30;
      else if (wp.id === "tok60") state.tokens += 60;
      else if (wp.id === "tok90") state.tokens += 90;
      else if (wp.id === "jackpot") { state.tokens += 120; launchShower("stars"); }
      else if (wp.id === "mega") { state.tokens += 200; launchShower("confetti"); }
      else if (wp.id === "xp40") addXp(40);
      else if (wp.id === "xp80") addXp(80);
      else if (wp.id === "egg") {
        if (!state.activeEgg) state.activeEgg = { tierId: "meadow", warmth: 50 };
        else state.tokens += 40;
      } else if (wp.id === "egg_aurora") {
        if (!state.activeEgg) state.activeEgg = { tierId: "aurora", warmth: 50 };
        else state.tokens += 85;
      } else if (wp.id === "egg_prism") {
        if (!state.activeEgg) state.activeEgg = { tierId: "prism", warmth: 50 };
        else state.tokens += 140;
      } else if (wp.id === "boost") {
        if (state.companion) { state.companion.mood = 100; state.companion.energy = 100; state.companion.bond = clamp(state.companion.bond + 12, 0, 100); renderFloatPet(); }
        else state.tokens += 40;
      } else if (wp.id === "relic") {
        const rel = pick(RELICS);
        if (!state.relics) state.relics = {};
        state.relics[rel.id] = (state.relics[rel.id] || 0) + 1;
      } else if (wp.id === "relic2") {
        if (!state.relics) state.relics = {};
        for (let k = 0; k < 2; k++) { const rel = pick(RELICS); state.relics[rel.id] = (state.relics[rel.id] || 0) + 1; }
      } else if (wp.id === "sticker") {
        const st = pick(STICKERS);
        state.stickers[st.id] = (state.stickers[st.id] || 0) + 1;
      }
      save();
      toast(`🎡 Wheel landed on ${wp.icon} ${wp.label}!`);
      if (wp.id !== "jackpot" && wp.id !== "mega") launchShower("petals");
      renderDrawer();
    };
    const bingoNew = drawer.querySelector("[data-pr-bingo-new]");
    if (bingoNew) bingoNew.onclick = () => { newBingoCard(); save(); renderDrawer(); };
    const bingoDraw = drawer.querySelector("[data-pr-bingo-draw]");
    if (bingoDraw) bingoDraw.onclick = () => {
      if (!state.bingo?.cells || state.bingo.blackout || state.tokens < 15) return;
      const open = state.bingo.cells.filter((c) => !c.marked);
      if (!open.length) return;
      state.tokens -= 15;
      const hit = pick(open);
      hit.marked = true;
      const lines = bingoLinesCount(state.bingo.cells);
      const gainedLines = Math.max(0, lines - (state.bingo.lines || 0));
      state.bingo.lines = lines;
      let msg = `Stamped ${hit.name}!`;
      if (gainedLines > 0) {
        state.tokens += gainedLines * 65;
        addXp(gainedLines * 30);
        msg += ` BINGO ×${gainedLines}! +${gainedLines * 65} tokens!`;
        launchShower("petals");
      }
      if (state.bingo.cells.every((c) => c.marked)) {
        state.bingo.blackout = true;
        state.tokens += 220;
        addXp(60);
        msg += " 🎉 BLACKOUT +220 tokens!";
        launchShower("stars");
      }
      save();
      toast(msg);
      renderDrawer();
    };
    drawer.querySelectorAll("[data-pr-claim]").forEach((b) => {
      b.onclick = () => {
        const m = MILESTONES.find((x) => x.id === b.dataset.prClaim);
        if (!m || state.claimed[m.id] || !m.check(state)) return;
        state.claimed[m.id] = true;
        state.tokens += m.reward;
        addXp(25);
        save();
        toast(`Claimed ${m.name}! (+${m.reward} Paw Tokens)`);
        renderDrawer();
      };
    });
  }

  dock.onclick = () => {
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) renderDrawer();
  };
  floatPet.onclick = () => care("play");

  load();

  return () => {
    disposed = true;
    rushRunning = false;
    clearInterval(rushTimer);
    clearInterval(expTick);
    dock.remove();
    drawer.remove();
    floatPet.remove();
    paradeLayer.remove();
  };
}
