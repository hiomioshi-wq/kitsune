// Kitsune World 2B (The Neon Undergrid): 960x720 subterranean synthwave megacity,
// 24 sectors, 24 Grid Relays, 26 NPCs, 20 buildings, 12 Cyber-Fish, 12 Relics,
// 10 Glitch-Critters, 4 Cyber-Implants, 6 Rogue AI Bounties, 12 Hats & 12 Furniture.
export const W2B = 960, H2B = 720, T2B = 32;
export const W2B_SPAWN = [480, 362];

export const W2B_TILES = {
  asphalt: 0,
  neonpath: 1,
  canal: 2,
  grate: 3,
  server: 4,
  holo: 5,
  chrome: 6,
  cryo: 7,
  skybridge: 8,
  plaza: 9,
  bio: 10,
  catwalk: 11,
  rust: 12,
  copper: 13,
  coral: 14,
  slag: 15,
  plasma: 16,
  neonsakura: 17,
  petal: 18,
  prism: 19,
  monolith: 20,
  bamboo: 21,
  ruin: 22,
};

// id: [Name, hubX, hubY, centerX, centerY, rx, ry]
export const W2B_REGIONS = {
  nexus0:       ["Sector Zero: Neon Nexus",    480, 360, 480, 360, 42, 34],
  ramenalley:   ["Midnight Ramen Alley",       404, 300, 404, 300, 36, 28],
  servercore:   ["The Cryo-Server Vault",      480, 276, 480, 276, 40, 26],
  synthpark:    ["Synthwave Blossom Park",     556, 300, 556, 300, 36, 28],
  lasercanal:   ["Electric Laser Canals",      382, 360, 382, 360, 38, 32],
  plazacircuit: ["Circuit-Grid Plaza",         578, 360, 578, 360, 38, 32],
  rustyard:     ["Scrap-Mech Rustyard",        404, 424, 404, 424, 38, 28],
  plasmacore:   ["Reactor Plasma Trench",      480, 444, 480, 444, 42, 26],
  biopond:      ["Bioluminescent Spore Dome",  556, 424, 556, 424, 38, 28],

  chromedeck:   ["Orbital Chrome Deck",        310, 224, 310, 224, 44, 32],
  fiberforest:  ["Fiber-Optic Bamboo",         480, 186, 480, 186, 48, 30],
  arcadeward:   ["Holo-Arcade Ward",           650, 224, 650, 224, 44, 32],
  cryodock:     ["Cryo-Coolant Docks",         268, 360, 268, 360, 42, 40],
  substation:   ["Maglev Substation 9",        692, 360, 692, 360, 42, 40],
  neonreef:     ["Cable-Coral Reef",           310, 496, 310, 496, 44, 32],
  scrapridge:   ["Copper-Coil Ridge",          480, 534, 480, 534, 48, 30],
  prismdeck:    ["Hologram Prism Pier",        650, 496, 650, 496, 44, 32],

  voidvault:    ["The Dark-Web Vault",         168, 148, 168, 148, 52, 40],
  rooftop:      ["Helipad Skyline",            480, 100, 480, 100, 56, 34],
  cybertemple:  ["Digital Fox Shrine",         792, 148, 792, 148, 52, 40],
  glitchfen:    ["Glitch-Mist Fen",            142, 360, 142, 360, 46, 52],
  solararray:   ["Midnight Solar Array",       818, 360, 818, 360, 46, 52],
  undercrypt:   ["Old-Net Subway Ruins",       168, 572, 168, 572, 52, 40],
  edgegrid:     ["The Outer Firewall",         792, 572, 792, 572, 52, 40],
};

export const w2bRegionAt = (x, y) => {
  let best = "nexus0", d = 1e9;
  for (const [k, r] of Object.entries(W2B_REGIONS)) {
    const q = ((x - r[3]) / r[5]) ** 2 + ((y - r[4]) / r[6]) ** 2;
    if (q < d) { d = q; best = k; }
  }
  return best;
};

// [id, tx, ty, w, h, style, name]
export const W2B_BUILDINGS = [
  // Sector Zero: Neon Nexus Hub
  ["w2b_hub",       472, 348, 7, 5, "palace",  "Undergrid Control Hub"],
  ["w2b_ripper",    484, 350, 5, 4, "shop",    "Chrome-Fox Outfitter"],
  ["w2b_maglev",    472, 366, 6, 4, "station", "Maglev Express Depot"],
  ["w2b_shrine",    486, 365, 6, 4, "shrine",  "Digital Fox Shrine"],
  ["w2b_synth",     479, 343, 5, 4, "court",   "Synth-Wheel Club"],
  ["w2b_lab",       464, 357, 5, 4, "glass",   "Bio-Hackers Lab"],
  ["w2b_archive",   492, 356, 6, 4, "bank",    "Holo-Museum & Vault"],
  ["w2b_bounty",    466, 345, 5, 4, "post",    "Net-Runner Bounty Board"],
  ["w2b_labyrinth", 464, 366, 5, 4, "gate",    "The Firewall Maze"],
  ["w2b_arena",     494, 345, 5, 4, "arena",   "Neon Duel Arena"],
  ["w2b_villa",     494, 366, 5, 4, "house",   "Penthouse Pod"],

  // Inner Ring Sectors
  ["w2b_ramen",     401, 296, 5, 4, "tea",     "Midnight Ramen Bar"],
  ["w2b_server",    477, 272, 6, 4, "tower",   "Cryo-Server Mainframe"],
  ["w2b_sakura",    553, 296, 5, 4, "house",   "Neon Blossom Tea-Pod"],
  ["w2b_dock",      379, 356, 5, 4, "dock",    "Sub-Canal Dive Pier"],
  ["w2b_deck",      575, 356, 5, 4, "archive", "Cyber-Card Lounge"],
  ["w2b_forge",     401, 420, 5, 4, "forge",   "Plasma Weld-Shop"],
  ["w2b_reactor",   477, 440, 6, 4, "smith",   "Fusion Core Regulator"],
  ["w2b_bio",       553, 420, 5, 4, "apo",     "Spore-Dome Conservatory"],
  ["w2b_arcade",    647, 220, 6, 4, "court",   "Pixel-Fox Arcade"],
];

export const w2bDoor = (b) => [b[1] + Math.floor(b[3] / 2), b[2] + b[4]];

const L = (coat, hair, hs, skin, eye, outfit) => ({ coat, hair, hs, skin, eye, outfit });

// [id, shortName, fullName, buildingId, dx, dy, lines, look]
export const W2B_NPCS = [
  ["zero",     "Zero",     "Operator Zero",       "w2b_hub",       0, 1, ["Welcome to Sector Zero—the Neon Undergrid.", "24 Grid Relays have gone dark. Restore them to light the city."], L("#0c1c2c", "#38f6ff", 2, 0, "#38f6ff", "coat")],
  ["chrome",   "Chrome",   "Chrome-Fox Kiki",     "w2b_ripper",    0, 1, ["Visors, cyber-ears, and neon trim—step inside the Outfitter!"], L("#261238", "#ff3ea5", 3, 1, "#38f6ff", "smart")],
  ["rail",     "Rail",     "Conductor Maglev",    "w2b_maglev",    0, 1, ["Board the Maglev Express to warp to any of the 24 sectors."], L("#162844", "#7bff5f", 6, 2, "#ffe066", "coat")],
  ["miko2b",   "Miko2b",   "Cyber-Miko Reina",    "w2b_shrine",    0, 1, ["Pray at the Digital Fox Shrine for a daily overclock fortune."], L("#4a0e2e", "#ffffff", 4, 0, "#ff3ea5", "robe")],
  ["dj",       "DJ",       "DJ Synth-Kitsune",    "w2b_synth",     0, 1, ["Spin the Synth-Wheel! Neon jackpots every night."], L("#1f1042", "#ff77e9", 5, 1, "#38f6ff", "smart")],
  ["splice",   "Splice",   "Bio-Hacker Splice",   "w2b_lab",       0, 1, ["Bring me Cyber-Fish and Shards—I'll wire you Cyber-Implants."], L("#0d2c26", "#7bff5f", 4, 2, "#7bff5f", "apron")],
  ["holo",     "Holo",     "Curator Holo",        "w2b_archive",   0, 1, ["Every Cyber-Relic you unearth is archived in the Holo-Museum."], L("#1a223c", "#a8d8ff", 6, 0, "#38f6ff", "smart")],
  ["bounty2b", "Bounty2b", "Broker Viper",        "w2b_bounty",    0, 1, ["Six rogue AIs are loose in the Undergrid. Check the Bounty Board."], L("#2b121e", "#ff4d6d", 7, 3, "#ffbe0b", "coat")],
  ["cipher",   "Cipher",   "Runner Cipher",       "w2b_labyrinth", 0, 1, ["The Firewall Maze shifts its packets every run. Watch your step."], L("#141c2e", "#38f6ff", 2, 1, "#ff3ea5", "coat")],
  ["blaze2b",  "Blaze2b",  "Champion Volt",       "w2b_arena",     0, 1, ["Step into the Neon Duel Arena and test your cyber-reflexes!"], L("#3a1220", "#ffe066", 5, 2, "#ff3ea5", "smart")],
  ["noodle",   "Noodle",   "Chef Yoru",           "w2b_ramen",     0, 1, ["Hot synth-broth ramen—gives you a turbo dash for 3 minutes!"], L("#2c1810", "#ff9e44", 3, 2, "#fff0d0", "apron")],
  ["cryo",     "Cryo",     "Sysadmin Cryo",       "w2b_server",    0, 1, ["Keep the Cryo-Server Vault below zero, or the city lags."], L("#102c44", "#b8f4ff", 4, 0, "#38f6ff", "smart")],
  ["blossom",  "Blossom",  "Synth-Poet Hana",     "w2b_sakura",    0, 1, ["Our cherry blossoms are pure neon—and they bloom at midnight."], L("#361238", "#ff77c8", 3, 1, "#ff3ea5", "robe")],
  ["diver",    "Diver",    "Salvager Pike",       "w2b_dock",      0, 1, ["Dive the Laser Canals for lost Data-Cores and Neon Pearls."], L("#0a2c38", "#38f6ff", 6, 2, "#7bff5f", "coat")],
  ["ace",      "Ace",      "Card-Shark Ace",      "w2b_deck",      0, 1, ["Fancy a round of Data-Card Clash? Step inside the Lounge."], L("#1c1836", "#ffd27a", 5, 1, "#ff3ea5", "smart")],
  ["weld",     "Weld",     "Welder Spark",        "w2b_forge",     0, 1, ["Plasma welding takes steady timing. Wanna try the torch?"], L("#381e10", "#ff9a3a", 7, 3, "#ffe066", "apron")],
  ["core",     "Core",     "Engineer Tesla",      "w2b_reactor",   0, 1, ["The Fusion Core hums at 900 gigawatts. Don't drop your wrench."], L("#380e16", "#ff4d6d", 6, 2, "#38f6ff", "apron")],
  ["spore",    "Spore",    "Botanist Moss",       "w2b_bio",       0, 1, ["Bioluminescent spores keep the Undergrid's air crisp."], L("#0e2e20", "#7bff5f", 3, 1, "#a8ff78", "robe")],
  ["pixel",    "Pixel",    "Arcade Master Pixel", "w2b_arcade",    0, 1, ["Beat my high score in the Pixel-Fox Arcade!"], L("#241242", "#38f6ff", 2, 1, "#ff3ea5", "casual")],

  // Outer Sector Wardens (positioned at sector hubs)
  ["chrome_w", "ChromeW",  "Warden Cobalt",       null, 310, 224, ["Orbital Chrome Deck overlooks the whole subterranean skyline."], L("#1e2c44", "#a8d8ff", 5, 0, "#38f6ff", "coat")],
  ["fiber_w",  "FiberW",   "Monk Optic",          null, 480, 186, ["Each bamboo stalk here carries ten terabits a second."], L("#0c2e28", "#7bff5f", 4, 1, "#38f6ff", "robe")],
  ["cryo_w",   "CryoW",    "Dockmaster Frost",    null, 268, 360, ["Liquid nitrogen barges dock here every hour."], L("#103048", "#d8f8ff", 6, 2, "#38f6ff", "coat")],
  ["sub_w",    "SubW",     "Signal-Chief Vega",   null, 692, 360, ["Substation 9 routes power to the Outer Firewall."], L("#261a3e", "#ff77e9", 5, 1, "#ffe066", "smart")],
  ["reef_w",   "ReefW",    "Diver Lumina",        null, 310, 496, ["Fiber-optic cables grew into glowing reefs down here."], L("#2c1032", "#ff3ea5", 3, 1, "#38f6ff", "robe")],
  ["ridge_w",  "RidgeW",   "Tinker Copper",       null, 480, 534, ["Copper-Coil Ridge crackles with static lightning."], L("#3a2010", "#ffaa44", 7, 3, "#ffe066", "apron")],
  ["prism_w",  "PrismW",   "Illusionist Lux",     null, 650, 496, ["Everything on Prism Pier is half-light, half-hologram."], L("#16284a", "#38f6ff", 4, 0, "#ff3ea5", "robe")],
];

export const w2bNpcPos = (n) => {
  if (!n[3]) return [n[4], n[5]];
  const b = W2B_BUILDINGS.find((x) => x[0] === n[3]);
  if (!b) return [480, 360];
  const d = w2bDoor(b);
  return [d[0] + n[4], d[1] + n[5]];
};

// 24 Grid Relays Main Quest
export const W2B_RELAYS = [
  { id: "nexus0",       who: "zero",     x: 480, y: 358, name: "Sector Zero Relay",     need: { shards: 5 },     ask: "The Neon Undergrid lost power. Collect 5 Data Shards around Sector Zero to boot the first Relay!", wait: "Data Shards glow cyan in the streets around Sector Zero.", thanks: "Sector Zero Relay online! 23 more across the city." },
  { id: "ramenalley",   who: "noodle",   x: 404, y: 300, name: "Ramen Alley Relay",     need: { shards: 15 },    ask: "Gather 15 Data Shards total to light up Midnight Ramen Alley.", wait: "Collect 15 Data Shards.", thanks: "Neon signs are sizzling! Ramen Alley is live!" },
  { id: "servercore",   who: "cryo",     x: 480, y: 276, name: "Cryo-Server Relay",     need: { fish: 2 },       ask: "Catch 2 Cyber-Fish in the neon canals to cool the Server Relay.", wait: "Stand by any glowing cyan canal and press E to fish.", thanks: "Temps nominal! Cryo-Server Relay humming!" },
  { id: "synthpark",    who: "blossom",  x: 556, y: 300, name: "Synth-Park Relay",      need: { critters: 2 },   ask: "Catch 2 Glitch-Critters anywhere in the Undergrid.", wait: "Walk up to glowing critters and press E.", thanks: "The neon sakura trees are pulsing in sync!" },
  { id: "lasercanal",   who: "diver",    x: 382, y: 360, name: "Laser Canal Relay",     need: { fish: 5 },       ask: "Bring your Cyber-Fish catch to 5 to power the Laser Canals.", wait: "Catch 5 Cyber-Fish total.", thanks: "Canal beacons locked and glowing!" },
  { id: "plazacircuit", who: "ace",      x: 578, y: 360, name: "Circuit Plaza Relay",   need: { shards: 35 },    ask: "We need 35 Data Shards to bridge Circuit-Grid Plaza.", wait: "Collect 35 Data Shards.", thanks: "Circuit-Grid Plaza is lit like a motherboard!" },
  { id: "rustyard",     who: "weld",     x: 404, y: 424, name: "Rustyard Relay",        need: { digs: 2 },       ask: "Use your radar (G) to dig up 2 buried Data-Caches.", wait: "Press G anywhere to scan and dig Data-Caches.", thanks: "Scrap-Mech cranes are back online!" },
  { id: "plasmacore",   who: "core",     x: 480, y: 444, name: "Plasma Trench Relay",   need: { pay: 150 },      ask: "Donate 150 mon to stabilize the Fusion Core Regulator.", wait: "Bring 150 mon.", thanks: "900 gigawatts steady! Plasma Trench online!" },
  { id: "biopond",      who: "spore",    x: 556, y: 424, name: "Spore Dome Relay",      need: { critters: 5 },   ask: "Catch 5 Glitch-Critters to pollinate the Spore Dome.", wait: "Catch 5 Glitch-Critters total.", thanks: "The Spore Dome glows electric emerald!" },
  { id: "chromedeck",   who: "chrome_w", x: 310, y: 224, name: "Chrome Deck Relay",     need: { shards: 60 },    ask: "Bring 60 Data Shards to energize the Orbital Chrome Deck.", wait: "Collect 60 Data Shards.", thanks: "Chrome Deck floodlights are blazing!" },
  { id: "fiberforest",  who: "fiber_w",  x: 480, y: 186, name: "Fiber Bamboo Relay",    need: { fish: 8 },       ask: "Catch 8 Cyber-Fish to clear the optic lines.", wait: "Catch 8 Cyber-Fish total.", thanks: "Terabits flowing through the bamboo!" },
  { id: "arcadeward",   who: "pixel",    x: 650, y: 224, name: "Holo-Arcade Relay",     need: { pay: 250 },      ask: "Insert 250 mon to reboot the Holo-Arcade Ward.", wait: "Bring 250 mon.", thanks: "INSERT COIN! Holo-Arcade Ward is blinking!" },
  { id: "cryodock",     who: "cryo_w",   x: 268, y: 360, name: "Cryo-Docks Relay",      need: { digs: 4 },       ask: "Dig 4 Data-Caches to recover the Cryo-Dock valves.", wait: "Dig 4 Data-Caches with G.", thanks: "Cryo-barges are docking smoothly!" },
  { id: "substation",   who: "sub_w",    x: 692, y: 360, name: "Substation 9 Relay",    need: { shards: 90 },    ask: "Collect 90 Data Shards to charge Substation 9.", wait: "Collect 90 Data Shards.", thanks: "Maglev rails are humming at full voltage!" },
  { id: "neonreef",     who: "reef_w",   x: 310, y: 496, name: "Cable-Coral Relay",     need: { fish: 12 },      ask: "Catch 12 Cyber-Fish to restore the Cable-Coral Reef.", wait: "Catch 12 Cyber-Fish total.", thanks: "The neon reef shimmers beneath the waves!" },
  { id: "scrapridge",   who: "ridge_w",  x: 480, y: 534, name: "Copper-Coil Relay",     need: { critters: 8 },   ask: "Catch 8 Glitch-Critters to clear static from the coils.", wait: "Catch 8 Glitch-Critters total.", thanks: "Tesla arcs are singing across the ridge!" },
  { id: "prismdeck",    who: "prism_w",  x: 650, y: 496, name: "Prism Pier Relay",      need: { shards: 120 },   ask: "Bring 120 Data Shards to align the Hologram Prism Pier.", wait: "Collect 120 Data Shards.", thanks: "Hologram rainbows arc across the bay!" },
  { id: "voidvault",    who: "cipher",   x: 168, y: 148, name: "Dark-Web Vault Relay",  need: { digs: 6 },       ask: "Uncover 6 Data-Caches to decrypt the Dark-Web Vault.", wait: "Dig 6 Data-Caches with G.", thanks: "Vault decrypted! Secret sector online!" },
  { id: "rooftop",      who: "rail",     x: 480, y: 100, name: "Helipad Skyline Relay", need: { shards: 160 },   ask: "Collect 160 Data Shards to light the Skyline Beacons.", wait: "Collect 160 Data Shards.", thanks: "Skyline helipads are cleared for landing!" },
  { id: "cybertemple",  who: "miko2b",   x: 792, y: 148, name: "Digital Shrine Relay",  need: { pay: 400 },      ask: "Offer 400 mon at the Digital Fox Shrine.", wait: "Bring 400 mon.", thanks: "Nine digital tails shimmer above the shrine!" },
  { id: "glitchfen",    who: "splice",   x: 142, y: 360, name: "Glitch-Mist Relay",     need: { critters: 12 },  ask: "Catch 12 Glitch-Critters to stabilize the Glitch-Mist Fen.", wait: "Catch 12 Glitch-Critters total.", thanks: "The glitch-fog clears into crisp neon!" },
  { id: "solararray",   who: "blaze2b",  x: 818, y: 360, name: "Solar Array Relay",     need: { shards: 200 },   ask: "Collect 200 Data Shards to sync the Midnight Solar Array.", wait: "Collect 200 Data Shards.", thanks: "Midnight collectors at 100% capacity!" },
  { id: "undercrypt",   who: "holo",     x: 168, y: 572, name: "Subway Ruins Relay",    need: { fish: 16 },      ask: "Catch 16 Cyber-Fish from the flooded Old-Net Ruins.", wait: "Catch 16 Cyber-Fish total.", thanks: "Old-Net turnstiles chime back to life!" },
  { id: "edgegrid",     who: "zero",     x: 792, y: 572, name: "Outer Firewall Relay",  need: { shards: 250 },   ask: "Bring 250 Data Shards to ignite the Outer Firewall!", wait: "Collect 250 Data Shards.", thanks: "ALL 24 RELAYS ONLINE! The Neon Undergrid shines at full power!" },
];

export const W2B_FISH = [
  ["neonkoi",    "Neon Koi",        "common",    16],
  ["circuiteel", "Circuit Eel",     "common",    18],
  ["chromecarp", "Chrome Carp",     "common",    22],
  ["voltperch",  "Volt Perch",      "uncommon",  30],
  ["lasertrout", "Laser Trout",     "uncommon",  34],
  ["holojelly",  "Holo-Jellyfish",  "uncommon",  38],
  ["glitchpuf",  "Glitch Puffer",   "rare",      55],
  ["cryosalmon", "Cryo Salmon",     "rare",      62],
  ["plasmaray",  "Plasma Stingray", "rare",      70],
  ["cybershark", "Cyber Shark",     "epic",      110],
  ["quantumorca","Quantum Orca",    "legendary", 180],
  ["kitsunedat", "Data-Fox Leviathan","legendary",240],
];

export const W2B_CRITTERS = [
  ["sparkmoth",  "Spark-Moth",      "#38f6ff", 16],
  ["nanobeetle", "Nano-Beetle",     "#7bff5f", 18],
  ["laserfly",   "Laser-Firefly",   "#ff3ea5", 22],
  ["holofrog",   "Holo-Frog",       "#5cffd6", 26],
  ["voltsquirrel","Volt-Squirrel",  "#ffe066", 30],
  ["glitchbat",  "Glitch-Bat",      "#b967ff", 36],
  ["chromecrab", "Chrome-Crab",     "#a8d8ff", 40],
  ["plasmabee",  "Plasma-Bee",      "#ff6b35", 45],
  ["cyberowl",   "Cyber-Owl",       "#70e1ff", 65],
  ["synthfox",   "Synth-Kit",       "#ff3ea5", 95],
];

export const W2B_RELICS = [
  ["floppykatana", "Floppy-Disk Katana",    "A ceremonial blade forged from 3.5-inch steel shutters."],
  ["crtmask",      "CRT Fox-Mask",          "A glowing cathode-ray mask worn by Sector Zero couriers."],
  ["quantumcore",  "Quantum Fox-Core",      "Hums at nine frequencies simultaneously."],
  ["synthcass",    "Golden Synth-Cassette", "Plays an endless midnight bassline when held to the ear."],
  ["neontorii",    "Neon Torii Key",        "Unlocks forgotten fiber-optic shrines."],
  ["ramenbowl",    "Infinite Ramen Bowl",   "Self-heating titanium bowl from Midnight Alley."],
  ["maglevpass",   "First-Class Maglev Pass","Brass-and-neon ticket from the city's founding."],
  ["laserorb",     "Prism Laser Orb",       "Refracts a single beam into nine fox-tails."],
  ["glitchchip",   "Zero-Day Glitch Chip",  "Warm to the touch; makes nearby screens flicker."],
  ["cyberbell",    "Digital Temple Bell",   "Chimes in pure square-wave harmony."],
  ["coppercoil",   "Tesla Fox-Coil",        "Sparks harmlessly in violet arcs."],
  ["firewallseal", "Sovereign Firewall Seal","The master key of the Neon Undergrid."],
];

export const W2B_CHARMS = [
  ["boots2b",  "Overclock Thrusters", "+30% movement speed across the Undergrid",   { shards: 25, fish: 3 }, 140],
  ["magnet2b", "Shard Magnet Array",  "Double Data Shard pickup radius",            { shards: 35, critters: 3 }, 180],
  ["shield2b", "Firewall Capacitor",  "+25% bonus mon from Relays, Bounties & Maze",{ shards: 50, fish: 5 }, 240],
  ["lucky2b",  "Quantum Lucky Chip",  "Boosts XP & double-catch chance",            { shards: 75, critters: 5 }, 300],
];

export const W2B_BOUNTIES = [
  ["rogue_drone",  "Swarm Drone MK-IV",     1, 140, "Patrols the Scrap-Mech Rustyard."],
  ["glitch_hydra", "Glitch-Hydra.exe",      2, 210, "Corrupts packets in the Laser Canals."],
  ["cryo_golem",   "Cryo-Mainframe Golem",  3, 290, "Over-cooled guardian of the Server Vault."],
  ["plasma_wyrm",  "Plasma Trench Wyrm",    4, 380, "Swims through molten reactor conduits."],
  ["cyber_oni",    "Neon Oni Overlord",     5, 500, "Rules the Dark-Web Vault from the shadows."],
  ["omega_ai",     "OMEGA-9 Firewall AI",   6, 750, "The rogue core guarding the Outer Firewall."],
];

export const W2B_HATS = [
  ["visor_cyan",   "Cyan Cyber-Visor",    80],
  ["visor_pink",   "Synthwave Shades",    90],
  ["headphones",   "Neon Cat-Phones",     110],
  ["antenna",      "Holo-Fox Antenna",    120],
  ["ramen_band",   "Ramen Chef Bandana",  100],
  ["helmet_moto",  "Maglev Racer Helmet", 150],
  ["crown_holo",   "Hologram Crown",      220],
  ["mask_oni",     "Neon Oni Half-Mask",  200],
  ["halo_circuit", "Circuit Halo",        260],
  ["hood_runner",  "Net-Runner Hood",     140],
  ["cap_arcade",   "Pixel-Fox Cap",       95],
  ["wings_cyber",  "Laser Wing Crest",    320],
];

export const W2B_FURNITURE = [
  ["neon_bed",      "Synthwave Pod-Bed",     120],
  ["holo_desk",     "Triple-Monitor Rig",    160],
  ["arcade_cab",    "Pixel-Fox Cabinet",     200],
  ["ramen_stall",   "Mini Ramen Counter",    180],
  ["neon_bonsai",   "Fiber-Optic Bonsai",    110],
  ["lava_lamp2b",   "Plasma Tube Lamp",      90],
  ["synth_couch",   "Velvet Neon Sofa",      150],
  ["server_rack",   "Home Server Rack",      220],
  ["dj_booth",      "Holo-DJ Turntable",     260],
  ["katana_stand",  "Laser Katana Stand",    190],
  ["neon_sign",     "Kitsune Neon Sign",     130],
  ["aquarium_2b",   "Cyber-Koi Tank",        240],
];

export const W2B_ACHIEVEMENTS = [
  ["first_shard",  "First Byte",          "Collect your first Data Shard."],
  ["shards_50",    "Megabyte Runner",     "Collect 50 Data Shards."],
  ["shards_200",   "Terabyte Legend",     "Collect 200 Data Shards."],
  ["first_relay",  "Grid Spark",          "Restore your first Grid Relay."],
  ["relays_12",    "Half-Grid Lit",       "Restore 12 Grid Relays."],
  ["relays_all",   "Neon Sovereign",      "Restore all 24 Grid Relays."],
  ["fish_10",      "Canal Angler",        "Catch 10 Cyber-Fish."],
  ["critter_10",   "Glitch Hunter",       "Catch 10 Glitch-Critters."],
  ["relic_all",    "Vault Archivist",     "Discover all 12 Cyber-Relics."],
  ["bounty_all",   "Zero-Day Mercenary",  "Defeat all 6 Rogue AI Bounties."],
];

export const W2B_COURIER = [
  ["noodle",   "Midnight Ramen Alley",      45,  "Deliver cryo-broth packs to Chef Yoru."],
  ["cryo",     "The Cryo-Server Vault",     60,  "Deliver liquid-nitrogen seals to Sysadmin Cryo."],
  ["blossom",  "Synthwave Blossom Park",    75,  "Deliver neon-pollen vials to Hana."],
  ["diver",    "Electric Laser Canals",     90,  "Deliver sonar buoys to Salvager Pike."],
  ["weld",     "Scrap-Mech Rustyard",       110, "Deliver plasma rods to Welder Spark."],
  ["core",     "Reactor Plasma Trench",     135, "Deliver containment fuses to Engineer Tesla."],
  ["chrome_w", "Orbital Chrome Deck",       165, "Deliver orbital manifests to Warden Cobalt."],
  ["prism_w",  "Hologram Prism Pier",       220, "Deliver master prism keys to Illusionist Lux."],
];

export const W2B_STOCKS = [
  ["datacore",  "Data-Core",     42],
  ["neonpearl", "Neon Pearl",    68],
  ["qchip",     "Quantum Chip",  115],
  ["plasmacell","Plasma Cell",   85],
];
