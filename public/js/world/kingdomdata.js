// Foxfire Kingdom: data, procedural map generator, buildings, tech tree, festivals, ranks, and vault bestiary.
export const KW = 100;
export const KH = 76;
export const KT = 32;
export const K_SPAWN = [50, 42];

export const KTILE = {
  WATER: 0,
  SAND: 1,
  GRASS: 2,
  TERRACE: 3,
  BAMBOO: 4,
  STONE: 5,
  RUIN: 6,
  PLAZA: 7,
  PATH: 8,
  BRIDGE: 9,
  FOREST: 10,
  CRYSTAL_NODE: 11,
};

export const K_DISTRICTS = [
  { id: "harbor", name: "Lantern Harbor", icon: "🏮", cx: 50, cy: 46, r: 16, desc: "The bustling waterfront plaza where your Foxfire Kingdom begins.", color: "#f6c96a" },
  { id: "terraces", name: "Saffron Terraces", icon: "🌾", cx: 26, cy: 44, r: 16, desc: "Sun-warmed golden hills ideal for tea pavilions, windmills, and harvests.", color: "#e8a84a" },
  { id: "foundry", name: "Clockwork Foundry", icon: "⚙️", cx: 74, cy: 44, r: 16, desc: "Volcanic basalt shelves rich in iron, steam vents, and rail yards.", color: "#e07a5f" },
  { id: "grove", name: "Whispering Bamboo Grove", icon: "🎋", cx: 28, cy: 20, r: 15, desc: "Misty spirit-woods where sakura shrines and hot springs flourish.", color: "#7bd389" },
  { id: "peaks", name: "Moonstone Peaks", icon: "💎", cx: 72, cy: 20, r: 15, desc: "Highland crystal ridges beneath the clearest stars in the archipelago.", color: "#8ecae6" },
  { id: "ruins", name: "The Sunken Ruins", icon: "🏛️", cx: 50, cy: 16, r: 13, desc: "Ancient monoliths guarding the entrance to the 10-floor Sunken Vaults.", color: "#c77dff" },
];

export function districtAt(tx, ty) {
  let best = K_DISTRICTS[0];
  let bestD = Infinity;
  for (const d of K_DISTRICTS) {
    const dist = Math.hypot(tx - d.cx, ty - d.cy);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  return best;
}

// Deterministic hash for procedural map generation
function hash2(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x, y, scale) {
  const sx = x / scale, sy = y / scale;
  const x0 = Math.floor(sx), y0 = Math.floor(sy);
  const fx = sx - x0, fy = sy - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0), b = hash2(x0 + 1, y0), c = hash2(x0, y0 + 1), d = hash2(x0 + 1, y0 + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function buildKingdomMap() {
  const g = new Uint8Array(KW * KH);
  const solid = new Uint8Array(KW * KH);
  const trees = [];

  for (let y = 0; y < KH; y++) {
    for (let x = 0; x < KW; x++) {
      const idx = y * KW + x;
      const nx = (x - KW / 2) / (KW * 0.44);
      const ny = (y - KH / 2) / (KH * 0.43);
      const rad = Math.hypot(nx, ny);
      const n = smoothNoise(x, y, 9) * 0.35 + smoothNoise(x + 41, y + 17, 4.5) * 0.18;
      const elev = 1.08 - rad + n - 0.22;

      if (elev < 0.16) {
        g[idx] = KTILE.WATER;
        solid[idx] = 1;
      } else if (elev < 0.24) {
        g[idx] = KTILE.SAND;
      } else {
        const d = districtAt(x, y);
        if (d.id === "terraces") g[idx] = KTILE.TERRACE;
        else if (d.id === "foundry") g[idx] = KTILE.STONE;
        else if (d.id === "grove") g[idx] = KTILE.BAMBOO;
        else if (d.id === "peaks") g[idx] = elev > 0.62 ? KTILE.CRYSTAL_NODE : KTILE.STONE;
        else if (d.id === "ruins") g[idx] = KTILE.RUIN;
        else g[idx] = KTILE.GRASS;
      }
    }
  }

  // Carve central Lantern Harbor plaza
  for (let y = 39; y <= 46; y++) {
    for (let x = 45; x <= 55; x++) {
      const i = y * KW + x;
      g[i] = KTILE.PLAZA;
      solid[i] = 0;
    }
  }

  // Carve main roads connecting all 6 districts
  const carveRoad = (x0, y0, x1, y1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      for (let dy = -1; dy <= 0; dy++) {
        for (let dx = -1; dx <= 0; dx++) {
          const rx = x + dx, ry = y + dy;
          if (rx > 2 && rx < KW - 2 && ry > 2 && ry < KH - 2) {
            const i = ry * KW + rx;
            g[i] = g[i] === KTILE.WATER ? KTILE.BRIDGE : KTILE.PATH;
            solid[i] = 0;
          }
        }
      }
    }
  };
  carveRoad(50, 42, 26, 44);
  carveRoad(50, 42, 74, 44);
  carveRoad(50, 42, 50, 16);
  carveRoad(26, 44, 28, 20);
  carveRoad(74, 44, 72, 20);
  carveRoad(28, 20, 50, 16);
  carveRoad(72, 20, 50, 16);

  // Clear Sunken Ruins portal area
  for (let y = 13; y <= 19; y++) {
    for (let x = 47; x <= 53; x++) {
      const i = y * KW + x;
      g[i] = KTILE.RUIN;
      solid[i] = 0;
    }
  }

  // Scatter decorative trees & crystal outcrops away from roads/plaza
  for (let y = 5; y < KH - 5; y++) {
    for (let x = 5; x < KW - 5; x++) {
      const i = y * KW + x;
      if (solid[i] || g[i] === KTILE.PATH || g[i] === KTILE.PLAZA || g[i] === KTILE.BRIDGE || g[i] === KTILE.SAND) continue;
      if (Math.hypot(x - 50, y - 42) < 9 || Math.hypot(x - 50, y - 16) < 6) continue;
      const r = hash2(x * 3 + 7, y * 5 + 11);
      if (r > 0.935) {
        const kind = g[i] === KTILE.BAMBOO ? "bamboo" : g[i] === KTILE.CRYSTAL_NODE || g[i] === KTILE.STONE ? "crystal" : g[i] === KTILE.TERRACE ? "sakura" : "pine";
        trees.push({ x, y, kind });
      }
    }
  }

  return {
    g,
    solid,
    trees,
    vaultPortal: { x: 50, y: 15 },
    councilHall: { x: 50, y: 40 },
    harborDock: { x: 50, y: 56 },
  };
}

export const K_BUILDINGS = [
  // Housing & Civic
  { id: "cottage", name: "Foxfire Cottage", cat: "housing", icon: "🏡", roof: "#c85a3a", wall: "#f2e2c4", cost: { timber: 15, stone: 5 }, prod: { mon: 4 }, pop: 3, synergy: ["tea_pavilion", "market"], desc: "Cozy timber home. Attracts 3 citizens and generates +4 Mon/tick." },
  { id: "lantern_inn", name: "Lantern Inn", cat: "housing", icon: "🏮", roof: "#a8324a", wall: "#f6e5c8", cost: { timber: 35, stone: 20, tea: 10 }, prod: { mon: 12, essence: 2 }, pop: 6, synergy: ["hotspring", "rail_station"], desc: "Warm inn for travelers. +6 Pop, +12 Mon, +2 Essence/tick." },
  { id: "market", name: "Night Market Stall", cat: "housing", icon: "🛍️", roof: "#d48a28", wall: "#fff0cf", cost: { timber: 25, stone: 10 }, prod: { mon: 14 }, pop: 1, synergy: ["cottage", "rail_station"], desc: "Bustling bazaar. +14 Mon/tick (+50% next to Cottages or Stations)." },
  { id: "hotspring", name: "Spirit Hot Spring", cat: "housing", icon: "♨️", roof: "#4a8b8c", wall: "#dce8e6", cost: { stone: 30, crystal: 10, timber: 20 }, prod: { essence: 6, mon: 8 }, pop: 2, synergy: ["shrine", "lantern_inn"], desc: "Steaming mineral bath. +6 Essence, +8 Mon/tick." },

  // Industry & Harvest
  { id: "lumbermill", name: "Cedar Lumbermill", cat: "industry", icon: "🪵", roof: "#7c5333", wall: "#e2cca8", cost: { timber: 10 }, prod: { timber: 6 }, pop: 0, synergy: ["windmill"], desc: "Harvests fragrant cedar. +6 Timber/tick." },
  { id: "quarry", name: "Basalt Quarry", cat: "industry", icon: "⛏️", roof: "#5b6472", wall: "#cfd5de", cost: { timber: 20 }, prod: { stone: 6 }, pop: 0, synergy: ["foundry"], desc: "Cuts volcanic stone blocks. +6 Stone/tick." },
  { id: "tea_pavilion", name: "Saffron Tea Pavilion", cat: "industry", icon: "🍵", roof: "#4e8a4e", wall: "#eef2d5", cost: { timber: 20, stone: 10 }, prod: { tea: 7, mon: 4 }, pop: 1, synergy: ["shrine", "windmill"], desc: "Brews golden hillside tea. +7 Tea, +4 Mon/tick." },
  { id: "windmill", name: "Sky-Windmill", cat: "industry", icon: "🌬️", roof: "#d9b56c", wall: "#f5efe0", cost: { timber: 30, stone: 20 }, prod: { tea: 5, timber: 4 }, pop: 1, synergy: ["tea_pavilion", "lumbermill"], desc: "Turns highland breezes into flour & timber. +5 Tea, +4 Timber/tick." },
  { id: "foundry", name: "Clockwork Foundry", cat: "industry", icon: "⚙️", roof: "#8f3d2e", wall: "#d4c3b4", cost: { timber: 30, stone: 40, crystal: 8 }, prod: { crystal: 5, stone: 5 }, pop: 0, synergy: ["quarry", "rail_station"], desc: "Refines steam-forged crystals. +5 Crystal, +5 Stone/tick." },
  { id: "crystal_mine", name: "Moonstone Extractor", cat: "industry", icon: "💎", roof: "#3a6ea5", wall: "#d8eaf8", cost: { timber: 35, stone: 35 }, prod: { crystal: 7 }, pop: 0, synergy: ["observatory", "foundry"], desc: "Extracts luminous moonstone. +7 Crystal/tick." },

  // Culture & Magic
  { id: "shrine", name: "Sakura Spirit Shrine", cat: "magic", icon: "⛩️", roof: "#c93838", wall: "#f9ecec", cost: { timber: 30, stone: 25, tea: 10 }, prod: { essence: 9 }, pop: 1, synergy: ["tea_pavilion", "hotspring", "library"], desc: "Channels foxfire harmony. +9 Essence/tick." },
  { id: "library", name: "Arcane Archive", cat: "magic", icon: "📚", roof: "#4d427a", wall: "#e6e0f2", cost: { timber: 40, stone: 30, crystal: 15 }, prod: { essence: 11, mon: 6 }, pop: 2, synergy: ["shrine", "observatory"], desc: "Stores Kitsune lore. +11 Essence, +6 Mon/tick." },
  { id: "observatory", name: "Starlight Observatory", cat: "magic", icon: "🔭", roof: "#284b7a", wall: "#dbe7f5", cost: { stone: 50, crystal: 30, essence: 20 }, prod: { essence: 14, crystal: 6 }, pop: 2, synergy: ["crystal_mine", "library"], desc: "Charts astral currents. +14 Essence, +6 Crystal/tick." },
  { id: "beacon", name: "Foxfire Beacon", cat: "magic", icon: "🔥", roof: "#e07a22", wall: "#f5dec4", cost: { stone: 35, crystal: 20, essence: 25 }, prod: { essence: 12, mon: 10 }, pop: 1, synergy: ["rail_station", "airship_dock"], desc: "Illuminates the archipelago. +12 Essence, +10 Mon/tick." },

  // Rail & Mega-Wonders
  { id: "rail_station", name: "Sky-Rail Station", cat: "rail", icon: "🚂", roof: "#2c5f6e", wall: "#e4d8c0", cost: { timber: 45, stone: 45, crystal: 20 }, prod: { mon: 16, crystal: 3 }, pop: 2, synergy: ["market", "foundry", "lantern_inn"], desc: "Connects to the Foxfire Express! Build 2+ stations to run the animated train." },
  { id: "airship_dock", name: "Starlight Airship Dock", cat: "rail", icon: "⛵", roof: "#46638a", wall: "#ece4d4", cost: { timber: 60, stone: 50, crystal: 35, essence: 25 }, prod: { mon: 28, tea: 6 }, pop: 3, synergy: ["rail_station", "beacon"], desc: "Imports exotic trade goods. +28 Mon, +6 Tea/tick." },
  { id: "wonder_spire", name: "Nine-Tailed Spire", cat: "wonder", icon: "🦊", roof: "#d49b27", wall: "#fff4d9", cost: { timber: 140, stone: 140, crystal: 90, essence: 120, shards: 3 }, prod: { mon: 60, essence: 35 }, pop: 10, wonder: true, synergy: ["shrine", "observatory"], desc: "MEGA-WONDER: Golden spire of the Nine Tails. +60 Mon, +35 Essence, +10 Pop." },
  { id: "wonder_palace", name: "Grand Clockwork Palace", cat: "wonder", icon: "🏰", roof: "#6c3fb5", wall: "#efe8ff", cost: { timber: 180, stone: 180, crystal: 120, essence: 150, shards: 5 }, prod: { mon: 95, crystal: 25, essence: 30 }, pop: 15, wonder: true, synergy: ["rail_station", "wonder_spire"], desc: "MEGA-WONDER: Crown jewel of the frontier. +95 Mon, +25 Crystal, +30 Essence, +15 Pop." },
];

export const K_BUILDING_MAP = Object.fromEntries(K_BUILDINGS.map((b) => [b.id, b]));

export const K_TECH = [
  { id: "forestry", name: "Cedar Guilds", icon: "🌲", cost: { timber: 40, essence: 15 }, desc: "+40% Timber & Stone production across all buildings.", mult: { timber: 0.4, stone: 0.4 } },
  { id: "tea_craft", name: "Imperial Tea Ceremony", icon: "🍵", cost: { tea: 45, essence: 20 }, desc: "+50% Tea & Mon from Tea Pavilions and Inns.", mult: { tea: 0.5, mon: 0.25 } },
  { id: "steam_gears", name: "Clockwork Automation", icon: "⚙️", cost: { stone: 60, crystal: 30 }, desc: "+50% Crystal production and faster Kingdom tick speed.", mult: { crystal: 0.5 }, tickBonus: 0.2 },
  { id: "spirit_ley", name: "Foxfire Leylines", icon: "✨", cost: { essence: 60, crystal: 25 }, desc: "+50% Foxfire Essence production everywhere.", mult: { essence: 0.5 } },
  { id: "rail_express", name: "Express Locomotives", icon: "🚂", cost: { timber: 80, crystal: 45, essence: 35 }, desc: "Sky-Rail Train moves 50% faster and pays 2x cargo bonus!", trainBonus: 2 },
  { id: "synergy_master", name: "Grand Urban Planning", icon: "📐", cost: { timber: 90, stone: 90, essence: 50 }, desc: "Building adjacency synergy bonus increases from +35% to +75%!", synergyBonus: 0.75 },
  { id: "vault_blades", name: "Aether-Forged Blades", icon: "⚔️", cost: { crystal: 60, essence: 60, shards: 1 }, desc: "+35% Attack & +30 Max HP inside the Sunken Vaults.", vaultAtk: 0.35, vaultHp: 30 },
  { id: "royal_charter", name: "Sovereign Charter", icon: "👑", cost: { timber: 150, stone: 150, crystal: 100, essence: 120, shards: 2 }, desc: "+60% Mon production and unlocks +25% bonus on all Festivals!", mult: { mon: 0.6 }, festBonus: 0.25 },
];

export const K_FESTIVALS = [
  { id: "lantern", name: "Lantern Night Festival", icon: "🏮", cost: { essence: 40, tea: 20 }, duration: 45, color: "#ffd166", desc: "Sky lanterns rise over the kingdom! 2x Essence & Mon for 45s.", mult: { essence: 2, mon: 2 } },
  { id: "harvest", name: "Saffron Harvest Moon", icon: "🌾", cost: { tea: 35, timber: 30 }, duration: 45, color: "#f4a261", desc: "Golden petals drift across the hills! 2.5x Timber, Stone & Tea for 45s.", mult: { timber: 2.5, stone: 2.5, tea: 2.5 } },
  { id: "starfall", name: "Starfall Grand Bazaar", icon: "🎆", cost: { crystal: 35, essence: 40 }, duration: 45, color: "#c77dff", desc: "Fireworks burst over Harbor! 2.5x Mon & Crystal for 45s.", mult: { mon: 2.5, crystal: 2.5 } },
];

export const K_RANKS = [
  { lv: 1, title: "Wandering Founder", need: { buildings: 1 }, reward: { mon: 80 }, desc: "Place your first building in the Foxfire Kingdom." },
  { lv: 2, title: "Harbor Steward", need: { buildings: 4, pop: 5 }, reward: { mon: 150 }, desc: "Reach 4 buildings and 5 citizens." },
  { lv: 3, title: "Rail Baron", need: { stations: 2 }, reward: { mon: 240, hat: "rail_conductor" }, desc: "Build 2 Sky-Rail Stations to launch the Foxfire Express!" },
  { lv: 4, title: "Vault Delver", need: { vaultFloor: 3 }, reward: { mon: 280 }, desc: "Reach Floor 3 of the Sunken Vaults." },
  { lv: 5, title: "Grand Architect", need: { buildings: 10, pop: 18 }, reward: { mon: 400, hat: "clockwork_goggles" }, desc: "Grow to 10 buildings and 18 citizens." },
  { lv: 6, title: "Master of Arts", need: { techs: 4 }, reward: { mon: 500 }, desc: "Research 4 Royal Council technologies." },
  { lv: 7, title: "Abyssal Conqueror", need: { vaultFloor: 10 }, reward: { mon: 800, furn: "kingdom_globe" }, desc: "Conquer Floor 10 of the Sunken Vaults." },
  { lv: 8, title: "Sovereign of Nine Tails", need: { wonders: 1, pop: 30 }, reward: { mon: 1500, hat: "sovereign_crown" }, desc: "Construct a Mega-Wonder and reach 30 citizens!" },
];

export const K_CITIZEN_NAMES = [
  "Koha", "Renji", "Mitsu", "Sora", "Tama", "Yuki", "Haru", "Nori",
  "Aoi", "Kiri", "Beni", "Fuyu", "Riku", "Suzu", "Momo", "Kaze",
];

export const K_CITIZEN_QUOTES = [
  "The lanterns along the harbor look brighter every evening!",
  "Did you hear the Foxfire Express whistle? Trade is booming!",
  "I just had the best saffron tea on the terraces.",
  "Rumor says ancient Aether Shards sleep deep inside the Sunken Vaults.",
  "Our kingdom is the pride of the whole Kitsune archipelago!",
  "Building shrines next to tea pavilions makes the whole street hum with magic.",
];

export const K_VAULT_ENEMIES = [
  { name: "Clockwork Beetle", icon: "🪲", hp: 28, atk: 6, def: 2, mon: 22, xp: 15 },
  { name: "Ink Wisp", icon: "👻", hp: 34, atk: 8, def: 1, mon: 28, xp: 18 },
  { name: "Basalt Sentinel", icon: "🗿", hp: 48, atk: 9, def: 4, mon: 36, xp: 24 },
  { name: "Aether Moth", icon: "🦋", hp: 42, atk: 11, def: 2, mon: 40, xp: 26 },
  { name: "Gilded Automaton", icon: "🤖", hp: 62, atk: 13, def: 5, mon: 55, xp: 35 },
];

export const K_VAULT_BOSSES = {
  3: { name: "The Brass Golem", icon: "⚙️", hp: 110, atk: 14, def: 5, mon: 160, shards: 1, relic: "Brass Heart" },
  6: { name: "The Ink Leviathan", icon: "🐙", hp: 175, atk: 18, def: 6, mon: 280, shards: 2, relic: "Abyssal Inkwell" },
  10: { name: "The Hollow Regent", icon: "👑", hp: 260, atk: 23, def: 8, mon: 500, shards: 3, relic: "Crown of Echoes" },
};
