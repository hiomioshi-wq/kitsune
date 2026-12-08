// The Sunken Deep: walkable underwater realm data, map builder, pearl-diving, vent-trial and abyssal goods.
export const DW = 116, DH = 74, DT = 32;
export const DTILE = { abyss: 0, sand: 1, kelp: 2, ruin: 3, bridge: 4, coral: 5, vent: 6, rock: 7 };

export const DEEP_ZONES = [
  { id: "trench", name: "The Kelp Trench", cx: 22, cy: 32, rx: 13, ry: 10, base: DTILE.sand, accent: DTILE.kelp },
  { id: "annex", name: "Sunken Library Annex", cx: 48, cy: 15, rx: 12, ry: 9, base: DTILE.ruin, accent: DTILE.coral },
  { id: "garden", name: "Bioluminescent Garden", cx: 74, cy: 24, rx: 13, ry: 10, base: DTILE.kelp, accent: DTILE.vent },
  { id: "gate", name: "The Leviathan's Gate", cx: 62, cy: 48, rx: 13, ry: 10, base: DTILE.ruin, accent: DTILE.sand },
  { id: "thermal", name: "The Hydrothermal Spire", cx: 24, cy: 52, rx: 12, ry: 9, base: DTILE.vent, accent: DTILE.coral },
  { id: "observatory", name: "The Abyssal Observatory", cx: 48, cy: 52, rx: 10, ry: 8, base: DTILE.ruin, accent: DTILE.vent },
  { id: "moonwell", name: "The Moonwell Cavern", cx: 85, cy: 50, rx: 9, ry: 9, base: DTILE.ruin, accent: DTILE.kelp },
  { id: "sunkenquad", name: "The Flooded Cloister", cx: 12, cy: 11, rx: 9, ry: 7, base: DTILE.ruin, accent: DTILE.kelp },
  { id: "coralvault", name: "The Abyssal Bell-Vault", cx: 83, cy: 10, rx: 9, ry: 7, base: DTILE.coral, accent: DTILE.vent },
  { id: "moonvault", name: "The Midnight Reef Shelf", cx: 102, cy: 24, rx: 10, ry: 7, base: DTILE.coral, accent: DTILE.sand },
  { id: "paperwreck", name: "The Origami Shipwreck", cx: 102, cy: 46, rx: 10, ry: 7, base: DTILE.kelp, accent: DTILE.ruin },
  { id: "lanternabyss", name: "Cabinet Zero Trench", cx: 48, cy: 66, rx: 10, ry: 6, base: DTILE.vent, accent: DTILE.coral },
  { id: "saltwindreef", name: "Saltwind Tide-Shelf", cx: 102, cy: 62, rx: 9, ry: 6, base: DTILE.coral, accent: DTILE.sand },
  { id: "moonwellvault", name: "Moonlit Sunken Vault", cx: 21, cy: 64, rx: 9, ry: 6, base: DTILE.ruin, accent: DTILE.coral },
  { id: "rainabyss", name: "Sub-Sea Rain Cistern", cx: 96, cy: 10, rx: 9, ry: 6, base: DTILE.kelp, accent: DTILE.vent },
  { id: "foxglovethermal", name: "Foxglove Trench Bank", cx: 66, cy: 65, rx: 9, ry: 6, base: DTILE.kelp, accent: DTILE.coral },
  { id: "hollowchimebasin", name: "Sunken Chime Basin", cx: 81, cy: 65, rx: 9, ry: 6, base: DTILE.ruin, accent: DTILE.sand },
  { id: "papermoonatoll", name: "Paper Moon Coral Atoll", cx: 65, cy: 9, rx: 9, ry: 6, base: DTILE.coral, accent: DTILE.kelp },
  { id: "saltlantern_deep", name: "Submerged Encore Pit", cx: 30, cy: 14, rx: 8, ry: 6, base: DTILE.ruin, accent: DTILE.coral },
  { id: "tealine_deep", name: "Sunken Kettle Spring", cx: 60, cy: 24, rx: 8, ry: 6, base: DTILE.kelp, accent: DTILE.vent },
  { id: "moonrepair_deep", name: "Crater Tide Basin", cx: 32, cy: 38, rx: 8, ry: 6, base: DTILE.coral, accent: DTILE.ruin },
  { id: "waiting_lake_trench", name: "Waiting-List Lake Trench", cx: 88, cy: 26, rx: 7, ry: 5, base: DTILE.sand, accent: DTILE.kelp },
  { id: "smalldoors_kelp_vault", name: "Peony Key Kelp Vault", cx: 44, cy: 30, rx: 7, ry: 5, base: DTILE.kelp, accent: DTILE.coral },
  { id: "postcat_sunken_pier", name: "Postcat Harbor Trench", cx: 72, cy: 38, rx: 7, ry: 5, base: DTILE.ruin, accent: DTILE.sand },
  { id: "calypso_drowned_trench", name: "Calypso Drowned Trench", cx: 10, cy: 44, rx: 7, ry: 5, base: DTILE.ruin, accent: DTILE.coral },
  { id: "sleeping_boats_abyss", name: "Sleeping Boats Deep Basin", cx: 10, cy: 26, rx: 7, ry: 5, base: DTILE.sand, accent: DTILE.kelp },
  { id: "stationery_whale_deep", name: "Postcard Whale Hollow", cx: 36, cy: 58, rx: 7, ry: 5, base: DTILE.kelp, accent: DTILE.vent },
  { id: "sevenwindow_deep", name: "Seven-Window Trench", cx: 36, cy: 22, rx: 6, ry: 4, base: DTILE.kelp, accent: DTILE.vent },
  { id: "inkembers_deep", name: "Ink-Embers Grotto", cx: 106, cy: 36, rx: 6, ry: 5, base: DTILE.vent, accent: DTILE.kelp },
  { id: "sirenarchive_deep", name: "Siren Archive Vault", cx: 60, cy: 36, rx: 6, ry: 4, base: DTILE.kelp, accent: DTILE.sand },
  { id: "nightintake_deep", name: "Night-Intake Basin", cx: 74, cy: 12, rx: 6, ry: 4, base: DTILE.sand, accent: DTILE.vent },
  { id: "amberclub_deep", name: "Amber Teacup Reef", cx: 48, cy: 40, rx: 6, ry: 4, base: DTILE.kelp, accent: DTILE.vent },
];

export const DEEP_SPAWN = [22, 34];
export const DEEP_BELL = [13, 32];

export const DEEP_BUILDINGS = [
  { id: "divepost", x: 19, y: 24, w: 6, h: 4, roof: "#2f6f7a", name: "Trench Outpost" },
  { id: "sunkenannex", x: 45, y: 8, w: 6, h: 4, roof: "#4a3f7a", name: "Flooded Stacks" },
  { id: "gardendome", x: 71, y: 15, w: 6, h: 5, roof: "#2f8a6e", name: "Anemone Conservatory" },
  { id: "gatearch", x: 59, y: 40, w: 6, h: 4, roof: "#8a4a3a", name: "Leviathan's Arch" },
  { id: "thermalspire", x: 21, y: 45, w: 6, h: 4, roof: "#b84a2a", name: "Thermal Spire" },
  { id: "abyssdome", x: 45, y: 45, w: 6, h: 4, roof: "#2a4a7a", name: "Abyssal Dome" },
  { id: "moonshrine", x: 82, y: 43, w: 6, h: 4, roof: "#5a5a8e", name: "Moonwell Shrine" },
  { id: "cloisterhall", x: 9, y: 6, w: 6, h: 4, roof: "#3a4a6e", name: "Flooded Cloister" },
  { id: "bellvault", x: 80, y: 5, w: 6, h: 4, roof: "#8a4a6a", name: "Abyssal Bell-Vault" },
  { id: "reefshelf", x: 99, y: 18, w: 6, h: 4, roof: "#2f7fa8", name: "Midnight Reef Shelf" },
  { id: "wreckgalley", x: 99, y: 40, w: 6, h: 4, roof: "#4fa868", name: "Origami Wreck Galley" },
  { id: "cabinetvent", x: 45, y: 61, w: 6, h: 4, roof: "#5a2468", name: "Phosphor Trench Dome" },
  { id: "deepbistro", x: 98, y: 57, w: 6, h: 4, roof: "#2f6874", name: "Sunken Saltwind Galley" },
  { id: "deepmarketvault", x: 18, y: 59, w: 6, h: 4, roof: "#522866", name: "Sunken Bazaar Archive" },
  { id: "deepraincistern", x: 93, y: 5, w: 6, h: 4, roof: "#2b4560", name: "Sub-Sea Cistern Dome" },
  { id: "deepfoxglove", x: 63, y: 60, w: 6, h: 4, roof: "#4b305c", name: "Submerged Ferry House" },
  { id: "deepchimehall", x: 78, y: 60, w: 6, h: 4, roof: "#664d24", name: "Abyssal Bell Foundry" },
  { id: "deeppapermoon", x: 62, y: 4, w: 6, h: 4, roof: "#2c5070", name: "Sunken Moon Dive Lock" },
  { id: "deepsaltstage", x: 27, y: 9, w: 6, h: 4, roof: "#5a2838", name: "Flooded Orchestra Pit" },
  { id: "deepteahouse", x: 57, y: 19, w: 6, h: 4, roof: "#345646", name: "Thermal Kettle Cavern" },
  { id: "deepmoonloft", x: 29, y: 33, w: 6, h: 4, roof: "#2f406a", name: "Sunken Crescent Vat" },
  { id: "deepwaitlake", x: 85, y: 21, w: 6, h: 4, roof: "#263c52", name: "Waiting Lake Dive Hall" },
  { id: "deepsmalldoors", x: 41, y: 25, w: 6, h: 4, roof: "#2f5a3e", name: "Sunken Peony Lock" },
  { id: "deeppostcats", x: 69, y: 33, w: 6, h: 4, roof: "#4c324a", name: "Postcat Harbor Lock" },
  { id: "deepcalypso", x: 7, y: 39, w: 6, h: 4, roof: "#1c4a6e", name: "Calypso Drowned Door" },
  { id: "deepsleepingboats", x: 7, y: 21, w: 6, h: 4, roof: "#244c64", name: "Quiet Buoy Deep Lock" },
  { id: "deepstationery", x: 33, y: 53, w: 6, h: 4, roof: "#264e74", name: "Postcard Whale Vault" },
  { id: "deepsevenwindow", x: 33, y: 17, w: 6, h: 4, roof: "#2d4b5e", name: "Seven-Window Bellhouse" },
  { id: "deepinkembers", x: 103, y: 31, w: 6, h: 4, roof: "#4a2736", name: "Ink-Embers Kiln" },
  { id: "deepsirenarchive", x: 57, y: 31, w: 6, h: 4, roof: "#2a4e5a", name: "Siren Archive Rotunda" },
  { id: "deepnightintake", x: 71, y: 7, w: 6, h: 4, roof: "#1f2e4d", name: "Night-Intake Desk" },
  { id: "deepamberclub", x: 45, y: 35, w: 6, h: 4, roof: "#7c5228", name: "Amber Teacup Parlor" },
];

const L = (c, a, st, sk, h, f) => ({ c, a, st, sk, h, e: "#222", f });
export const DEEP_NPCS = [
  {
    id: "barnabyjr", key: "Barnaby Jr", name: "Diver Barnaby Jr.", x: 22, y: 30,
    look: L("#2a5f6f", "#ffe8b0", 3, 2, "#5a3a22", "coat"),
    lines: [
      "Welcome to the Sunken Deep. Mind the trench—the current pulls sideways at dusk.",
      "Four Sunken Lanterns kept the seabed lit before the water went cold.",
      "Relight all four and the Phosphor Tide will wake up.",
    ],
  },
  {
    id: "coralia", key: "Coralia", name: "Coralia the Archivist", x: 48, y: 14,
    look: L("#6a3f7a", "#ffd8e8", 5, 1, "#2a1830", "robe"),
    lines: [
      "The Librarian upstairs thinks they're the only underwater library. We have better shelving.",
      "Bring me Sea Pearls and mon—I trade abyssal hats and sunken furniture.",
      "The Annex Lantern only lights for someone who's caught 3 Abyssal Fish.",
    ],
  },
  {
    id: "lumen", key: "Lumen", name: "Lumen", x: 74, y: 22,
    look: L("#2f8a6e", "#b8fff0", 4, 0, "#1c3a32", "casual"),
    lines: [
      "Every anemone down here glows in its own key.",
      "Align the 3 pressure valves in the Conservatory to clear the Garden vents.",
    ],
  },
  {
    id: "nautilus", key: "Nautilus", name: "Warden Nautilus", x: 62, y: 46,
    look: L("#8a4a3a", "#fff1d0", 6, 3, "#c9b89a", "uniform"),
    lines: [
      "This gate has held back the deep current for six hundred years.",
      "Pass the Sonar Echo Trial at the Arch to awaken the Gate Lantern.",
    ],
  },
  {
    id: "cinderfin", key: "Cinderfin", name: "Cinderfin the Diver", x: 24, y: 50,
    look: L("#b84a2a", "#ffd27a", 5, 2, "#2a1814", "coat"),
    lines: [
      "The vents keep this whole corner of the seabed warm as bathwater.",
      "Gather twelve Sea Pearls and relight the Spire Lantern before the phosphor tide rolls in.",
    ],
  },
  {
    id: "orla_deep", key: "Orla", name: "Diver Orla", x: 48, y: 50,
    look: L("#2a4a7a", "#b8e4ff", 5, 2, "#3a2218", "coat"),
    lines: [
      "From the Abyssal Dome you can see the whole Phosphor Tide curling up from the trench.",
      "Bring twenty Sea Pearls to light the Observatory Lantern.",
    ],
  },
  {
    id: "selune_deep", key: "Selene", name: "Selene the Moonkeeper", x: 85, y: 48,
    look: L("#3a4a7e", "#e8f4ff", 2, 0, "#c9d8ff", "robe"),
    lines: [
      "The surface moon writes to us through this well—Sea Pearls are her replies.",
      "Past the Leviathan's Gate the dark gets honest. Moonlight keeps it polite.",
      "Bring thirty Sea Pearls and the Moonwell Lantern will wake for you.",
    ],
  },
  {
    id: "cloister_diver", key: "Cloister Diver", name: "Sister Marlowe (Cloister)", x: 12, y: 12,
    look: L("#3a4a6e", "#b8ffcb", 5, 1, "#2a1820", "robe"),
    lines: [
      "Every drowned library book from Blackwood's pond drifts down here sooner or later.",
      "Catch 5 Abyssal Fish to relight the Cloister Lantern above the arch.",
    ],
  },
  {
    id: "vault_keeper", key: "Vault Keeper", name: "Bell-Keeper Cal", x: 83, y: 11,
    look: L("#8a4a6a", "#ffe8b0", 6, 2, "#8a867c", "uniform"),
    lines: [
      "The Seventh Bell echoes louder underwater than on dry roofs.",
      "Gather 35 Sea Pearls across the seabed to awaken the Bell-Vault Lantern.",
    ],
  },
  {
    id: "reef_siren", key: "Reef Keeper", name: "Keeper Nerine", x: 102, y: 25,
    look: L("#2f7fa8", "#ffd8e8", 4, 1, "#2a1820", "robe"),
    lines: [
      "Silver tide-pearls roll off the eastern reef shelf whenever Thimble Moon shifts orbit upstairs.",
      "Catch 7 Abyssal Fish to awaken the Reef Shelf Lantern!",
    ],
  },
  {
    id: "wreck_diver", key: "Wreck Diver", name: "Diver Soren", x: 102, y: 47,
    look: L("#4fa868", "#fff0d0", 5, 2, "#8a6a42", "coat"),
    lines: [
      "A ship folded out of waxed vellum drifted all the way down from Paper Dragon Post.",
      "Gather 40 Sea Pearls to relight the Origami Wreck Lantern!",
    ],
  },
  {
    id: "phosphor_tech", key: "Phosphor Diver", name: "Phosphor Diver Lin", x: 48, y: 66,
    look: L("#5a2468", "#5ee6ff", 3, 1, "#1c1828", "uniform"),
    lines: [
      "Southern geothermal vents flicker neon violet whenever Last Light Arcade hits 999,999 upstairs.",
      "Catch 9 Abyssal Fish to relight the Phosphor Trench Lantern!",
    ],
  },
  {
    id: "deep_linnet", key: "Linnet-Deep", name: "Reef-Chef Linnet", x: 101, y: 63,
    look: L("#2f6874", "#7fe8d0", 4, 2, "#2a1e18", "apron"),
    lines: [
      "Low-tide broth tastes brightest down where thermal vents warm the reef shelf.",
      "Collect 45 Sea Pearls to relight the Saltwind Tide-Shelf Lantern!",
    ],
  },
  {
    id: "deep_yael", key: "Yael-Deep", name: "Vault-Peddler Yael", x: 21, y: 65,
    look: L("#522866", "#d8b4ff", 5, 2, "#1d1824", "robe"),
    lines: [
      "Even sunken ship-bells get catalogued on midnight ledger scales down here.",
      "Catch 11 Abyssal Fish to awaken the Moonlit Sunken Vault Lantern!",
    ],
  },
  {
    id: "deep_vera_rain", key: "Vera-Deep", name: "Abyss-Curator Vera", x: 96, y: 11,
    look: L("#284a68", "#92c8ff", 4, 1, "#1f2a38", "coat"),
    lines: [
      "Some forgotten storms sink clear down to the Kelp Cistern before evaporating back into clouds.",
      "Collect 55 Sea Pearls across the Sunken Deep to light the Cistern Lantern!",
    ],
  },
  {
    id: "deep_soren_fox", key: "Soren-Deep", name: "Reef-Ferryman Soren", x: 66, y: 66,
    look: L("#4a2d5e", "#f4b8ff", 4, 2, "#262030", "coat"),
    lines: [
      "Channel foxgloves glow faintly beneath kelp fronds along Foxglove Trench Bank.",
      "Collect 65 Sea Pearls to light the Submerged Ferry Lantern!",
    ],
  },
  {
    id: "deep_orin_chime", key: "Orin-Deep", name: "Basin-Tuner Orin", x: 81, y: 66,
    look: L("#6b4e22", "#ffe59c", 5, 2, "#2a241e", "robe"),
    lines: [
      "Water carries bronze resonance three times farther than clear mountain air.",
      "Catch 13 Abyssal Fish to awaken the Sunken Chime Basin Lantern!",
    ],
  },
  {
    id: "deep_lio_moon", key: "Lio-Deep", name: "Atoll-Diver Lio", x: 65, y: 10,
    look: L("#285074", "#bfe8ff", 4, 2, "#182436", "coat"),
    lines: [
      "Every beeswax suit helmet down here came straight from Paper Moon Crescent Quay.",
      "Collect 75 Sea Pearls across the deep trenches to light the Moon Atoll Lantern!",
    ],
  },
  {
    id: "deep_mae_slt", key: "Mae-Deep", name: "Pit Usher Mae", x: 30, y: 15,
    look: L("#364666", "#ffe8b0", 4, 2, "#1d2638", "coat"),
    lines: [
      "Our velvet orchestra stalls sit quietly beneath ten fathoms of salt tide.",
      "Catch 15 Abyssal Fish to light the Submerged Encore Pit Lantern!",
    ],
  },
  {
    id: "deep_hana_mtl", key: "Hana-Deep", name: "Spring Tender Hana", x: 60, y: 25,
    look: L("#385446", "#f4ffe8", 4, 2, "#2a2016", "coat"),
    lines: [
      "Warm volcanic vents keep oolong spring kettles simmering along the reef.",
      "Collect 85 Sea Pearls to light the Sunken Kettle Spring Lantern!",
    ],
  },
  {
    id: "deep_maren_mrc", key: "Maren-Deep", name: "Basin Seamster Maren", x: 32, y: 39,
    look: L("#2f3e66", "#dfefff", 4, 2, "#1d2238", "robe"),
    lines: [
      "Every borrowed tide returned from the Moon Repair Club settles gently here.",
      "Collect 95 Sea Pearls to light the Crater Tide Basin Lantern!",
    ],
  },
  {
    id: "deep_bw_yuki", key: "Yuki-Deep", name: "Queue Diver Yuki (Deep)", x: 88, y: 27,
    look: L("#263c52", "#bfe8ff", 4, 2, "#221828", "coat"),
    lines: [
      "Half of Blackwood's numbered Waiting-List pond slips sank clear through to the eastern kelp shelf.",
      "Catch 17 Abyssal Fish to awaken the Waiting-List Trench Lantern!",
    ],
  },
  {
    id: "deep_gsd_fern", key: "Fern-Deep", name: "Lock-Keeper Fern (Deep)", x: 44, y: 31,
    look: L("#2f5a3e", "#d8ffe8", 4, 2, "#2a4024", "apron"),
    lines: [
      "Three-inch brass fountain doors open straight down here along the sunken peony beds.",
      "Gather 105 Sea Pearls to light the Peony Key Kelp Lantern!",
    ],
  },
  {
    id: "deep_lpc_bramble", key: "Bramble-Deep", name: "Courier Bramble (Dive)", x: 72, y: 39,
    look: L("#4c324a", "#ffd27a", 4, 2, "#281c28", "coat"),
    lines: [
      "Waterproof bronze collar-bells ring clearly between sunk chimneys and pearl beds.",
      "Gather 115 Sea Pearls to awaken the Postcat Harbor Trench Lantern!",
    ],
  },
  {
    id: "deep_cal_cantor", key: "Cantor-Deep", name: "Diver Sena (Drowned Choir)", x: 10, y: 45,
    look: L("#1c4a6e", "#5ce1e6", 4, 2, "#1d3852", "coat"),
    lines: [
      "The third beacon bell rings right below this basalt arch at flood tide.",
      "Gather 125 Sea Pearls to awaken the Calypso Drowned Trench Lantern!",
    ],
  },
  {
    id: "deep_sb_nessa", key: "Nessa-Deep", name: "Watch Nessa (Deep Basin)", x: 10, y: 27,
    look: L("#244c64", "#92e8ff", 4, 2, "#142434", "coat"),
    lines: [
      "Even sunken buoys settle calmly once someone returns Quiet Buoy's bronze clapper.",
      "Catch 19 Abyssal Fish to light the Sleeping Boats Deep Basin Lantern!",
    ],
  },
  {
    id: "deep_ss_pip", key: "Pip-Deep", name: "Post-Diver Pip (Whale Hollow)", x: 36, y: 59,
    look: L("#264e74", "#7fd8ff", 4, 2, "#142034", "coat"),
    lines: [
      "Every waterproof blue envelope sunk beneath yesterday's tide rings here for reply.",
      "Gather 135 Sea Pearls to awaken the Postcard Whale Hollow Lantern!",
    ],
  },
  {
    id: "deep_sw_jonas", key: "Jonas-Deep", name: "Sextant Diver Jonas (Seven-Window)", x: 36, y: 23,
    look: L("#2d4b5e", "#9ce6ff", 2, 1, "#182430", "coat"),
    lines: [
      "Seven portholes open onto seven different tides at midnight.",
      "Gather 145 Sea Pearls to light the Seven-Window Trench Lantern!",
    ],
  },
  {
    id: "deep_ie_mara", key: "Mara-Deep", name: "Kiln Diver Mara (Ink-Embers)", x: 106, y: 37,
    look: L("#4a2736", "#ff9e7d", 3, 2, "#24141c", "apron"),
    lines: [
      "Thermal vents here glaze sumi ink into fireproof slate.",
      "Gather 155 Sea Pearls to ignite the Ink-Embers Grotto Lantern!",
    ],
  },
  {
    id: "deep_sa_sera", key: "Sera-Deep", name: "Archivist Sera (Siren Vault)", x: 60, y: 37,
    look: L("#2a4e5a", "#8fe8d8", 1, 3, "#14262c", "robe"),
    lines: [
      "Every sea-shanty ever hummed to a compass needle is filed by depth.",
      "Gather 165 Sea Pearls to chime the Siren Archive Vault Lantern!",
    ],
  },
  {
    id: "deep_ni_orlov", key: "Orlov-Deep", name: "Night Clerk Orlov (Night-Intake)", x: 74, y: 13,
    look: L("#1f2e4d", "#b5c8ff", 4, 1, "#10182a", "vest"),
    lines: [
      "Lost drift-bottles clock in here before the abyssal currents sort them.",
      "Gather 175 Sea Pearls to brighten the Night-Intake Basin Lantern!",
    ],
  },
  {
    id: "deep_ac_lin", key: "Lin-Deep", name: "Steeper Lin (Amber Teacup Reef)", x: 48, y: 41,
    look: L("#7c5228", "#ffd68a", 2, 3, "#362210", "apron"),
    lines: [
      "We steep kelp-amber oolong inside pressurized porcelain bells.",
      "Gather 185 Sea Pearls to warm the Amber Teacup Reef Lantern!",
    ],
  },
];

export const DEEP_LANTERNS = [
  { id: "trench", name: "Trench Lantern", x: 27, y: 29, need: "5 Sea Pearls", check: (d) => (d.pearls || 0) >= 5, desc: "Collect 5 Sea Pearls drifting along the seabed." },
  { id: "annex", name: "Annex Lantern", x: 54, y: 14, need: "3 Abyssal Fish", check: (d) => (d.caught || 0) >= 3, desc: "Catch 3 Abyssal Fish from any trench edge." },
  { id: "garden", name: "Garden Lantern", x: 80, y: 22, need: "3 Pressure Valves", check: (d) => Object.keys(d.valves || {}).length >= 3, desc: "Balance 3 Pressure Valves at Lumen's Conservatory." },
  { id: "gate", name: "Gate Lantern", x: 68, y: 46, need: "Sonar Echo Trial", check: (d) => !!d.sonarWon, desc: "Complete Warden Nautilus's Sonar Echo Trial." },
  { id: "thermal", name: "Spire Lantern", x: 29, y: 50, need: "12 Sea Pearls", check: (d) => (d.pearls || 0) >= 12, desc: "Collect 12 Sea Pearls across the Sunken Deep." },
  { id: "observatory", name: "Observatory Lantern", x: 53, y: 50, need: "20 Sea Pearls", check: (d) => (d.pearls || 0) >= 20, desc: "Collect 20 Sea Pearls across the Sunken Deep." },
  { id: "moonwell", name: "Moonwell Lantern", x: 90, y: 48, need: "30 Sea Pearls", check: (d) => (d.pearls || 0) >= 30, desc: "Collect 30 Sea Pearls across the Sunken Deep." },
  { id: "sunkenquad", name: "Cloister Lantern", x: 16, y: 11, need: "5 Abyssal Fish", check: (d) => (d.caught || 0) >= 5, desc: "Catch 5 Abyssal Fish from any deep-sea trench." },
  { id: "coralvault", name: "Bell-Vault Lantern", x: 87, y: 10, need: "35 Sea Pearls", check: (d) => (d.pearls || 0) >= 35, desc: "Collect 35 Sea Pearls across the Sunken Deep." },
  { id: "moonvault", name: "Reef Shelf Lantern", x: 106, y: 24, need: "7 Abyssal Fish", check: (d) => (d.caught || 0) >= 7, desc: "Catch 7 Abyssal Fish from any deep-sea trench." },
  { id: "paperwreck", name: "Origami Wreck Lantern", x: 106, y: 46, need: "40 Sea Pearls", check: (d) => (d.pearls || 0) >= 40, desc: "Collect 40 Sea Pearls across the Sunken Deep." },
  { id: "lanternabyss", name: "Phosphor Trench Lantern", x: 52, y: 66, need: "9 Abyssal Fish", check: (d) => (d.caught || 0) >= 9, desc: "Catch 9 Abyssal Fish from any deep-sea trench." },
  { id: "saltwindreef", name: "Saltwind Shelf Lantern", x: 107, y: 62, need: "45 Sea Pearls", check: (d) => (d.pearls || 0) >= 45, desc: "Collect 45 Sea Pearls across the Sunken Deep." },
  { id: "moonwellvault", name: "Sunken Bazaar Lantern", x: 26, y: 64, need: "11 Abyssal Fish", check: (d) => (d.caught || 0) >= 11, desc: "Catch 11 Abyssal Fish from any deep-sea trench." },
  { id: "rainabyss", name: "Sub-Sea Cistern Lantern", x: 101, y: 10, need: "55 Sea Pearls", check: (d) => (d.pearls || 0) >= 55, desc: "Collect 55 Sea Pearls across the Sunken Deep." },
  { id: "foxglovethermal", name: "Submerged Ferry Lantern", x: 61, y: 65, need: "65 Sea Pearls", check: (d) => (d.pearls || 0) >= 65, desc: "Collect 65 Sea Pearls across the Sunken Deep." },
  { id: "hollowchimebasin", name: "Sunken Chime Lantern", x: 86, y: 65, need: "13 Abyssal Fish", check: (d) => (d.caught || 0) >= 13, desc: "Catch 13 Abyssal Fish from any deep-sea trench." },
  { id: "papermoonatoll", name: "Paper Moon Atoll Lantern", x: 60, y: 9, need: "75 Sea Pearls", check: (d) => (d.pearls || 0) >= 75, desc: "Collect 75 Sea Pearls across the Sunken Deep." },
  { id: "saltlantern_deep", name: "Submerged Encore Lantern", x: 34, y: 14, need: "15 Abyssal Fish", check: (d) => (d.caught || 0) >= 15, desc: "Catch 15 Abyssal Fish from any deep-sea trench." },
  { id: "tealine_deep", name: "Kettle Spring Lantern", x: 64, y: 24, need: "85 Sea Pearls", check: (d) => (d.pearls || 0) >= 85, desc: "Collect 85 Sea Pearls across the Sunken Deep." },
  { id: "moonrepair_deep", name: "Crater Basin Lantern", x: 36, y: 38, need: "95 Sea Pearls", check: (d) => (d.pearls || 0) >= 95, desc: "Collect 95 Sea Pearls across the Sunken Deep." },
  { id: "waiting_lake_trench", name: "Waiting-List Trench Lantern", x: 92, y: 26, need: "17 Abyssal Fish", check: (d) => (d.caught || 0) >= 17, desc: "Catch 17 Abyssal Fish from any deep-sea trench." },
  { id: "smalldoors_kelp_vault", name: "Peony Key Kelp Lantern", x: 48, y: 30, need: "105 Sea Pearls", check: (d) => (d.pearls || 0) >= 105, desc: "Collect 105 Sea Pearls across the Sunken Deep." },
  { id: "postcat_sunken_pier", name: "Postcat Harbor Lantern", x: 76, y: 38, need: "115 Sea Pearls", check: (d) => (d.pearls || 0) >= 115, desc: "Collect 115 Sea Pearls across the Sunken Deep." },
  { id: "calypso_drowned_trench", name: "Calypso Drowned Trench Lantern", x: 14, y: 44, need: "125 Sea Pearls", check: (d) => (d.pearls || 0) >= 125, desc: "Collect 125 Sea Pearls across the Sunken Deep." },
  { id: "sleeping_boats_abyss", name: "Sleeping Boats Deep Lantern", x: 14, y: 26, need: "19 Abyssal Fish", check: (d) => (d.caught || 0) >= 19, desc: "Catch 19 Abyssal Fish from any deep-sea trench." },
  { id: "stationery_whale_deep", name: "Postcard Whale Hollow Lantern", x: 40, y: 58, need: "135 Sea Pearls", check: (d) => (d.pearls || 0) >= 135, desc: "Collect 135 Sea Pearls across the Sunken Deep." },
  { id: "sevenwindow_deep", name: "Seven-Window Trench Lantern", x: 40, y: 22, need: "145 Sea Pearls", check: (d) => (d.pearls || 0) >= 145, desc: "Collect 145 Sea Pearls across the Sunken Deep." },
  { id: "inkembers_deep", name: "Ink-Embers Grotto Lantern", x: 110, y: 36, need: "155 Sea Pearls", check: (d) => (d.pearls || 0) >= 155, desc: "Collect 155 Sea Pearls across the Sunken Deep." },
  { id: "sirenarchive_deep", name: "Siren Archive Vault Lantern", x: 64, y: 36, need: "165 Sea Pearls", check: (d) => (d.pearls || 0) >= 165, desc: "Collect 165 Sea Pearls across the Sunken Deep." },
  { id: "nightintake_deep", name: "Night-Intake Basin Lantern", x: 78, y: 12, need: "175 Sea Pearls", check: (d) => (d.pearls || 0) >= 175, desc: "Collect 175 Sea Pearls across the Sunken Deep." },
  { id: "amberclub_deep", name: "Amber Teacup Reef Lantern", x: 52, y: 40, need: "185 Sea Pearls", check: (d) => (d.pearls || 0) >= 185, desc: "Collect 185 Sea Pearls across the Sunken Deep." },
];

export const DEEP_FISH = [
  ["glasssquid", "Glass Squid", 8, 0.42],
  ["lanternangler", "Lantern Angler", 16, 0.28],
  ["abyssalseahorse", "Abyssal Seahorse", 22, 0.22],
  ["pearlray", "Pearl Ray", 28, 0.16],
  ["leviathaneel", "Leviathan Eel", 38, 0.11],
  ["chromenautilus", "Chrome Nautilus", 52, 0.08],
  ["ventcrab", "Vent Crab", 32, 0.15],
  ["abyssalwhale", "Lantern Leviathan", 58, 0.06],
  ["starfish_g", "Astral Starfish", 40, 0.12],
  ["obsidian_crab", "Obsidian King Crab", 48, 0.09],
  ["void_jelly", "Phosphor Jelly", 65, 0.05],
  ["trench_dragon", "Trench Sea-Dragon", 80, 0.04],
  ["moon_koi", "Moonwell Koi", 72, 0.05],
  ["well_wraith", "Moonwell Wraith", 92, 0.03],
  ["tideglass_ray", "Tide-Glass Ray", 64, 0.06],
  ["chimera_eel", "Chimera Ribbon-Eel", 78, 0.04],
  ["bell_jelly", "Seventh-Bell Jelly", 88, 0.03],
  ["abyssal_crown", "Crowned Coelacanth", 105, 0.02],
  ["cloister_carp", "Cloister Library Carp", 76, 0.05],
  ["bell_nautilus", "Bell-Vault Nautilus", 96, 0.03],
  ["thimble_jelly", "Thimble-Moon Jelly", 70, 0.06],
  ["moss_angler", "Moss-Lit Angler", 84, 0.04],
  ["oven_crab", "2 A.M. Thermal Crab", 74, 0.05],
  ["vellum_squid", "Vellum Origami Squid", 82, 0.04],
  ["crt_angler", "Scanline Anglerfish", 94, 0.03],
  ["curtain_manta", "Velvet-Stage Manta", 102, 0.03],
  ["nomad_nautilus", "County-Line Nautilus", 110, 0.02],
  ["hoa_urchin", "Cul-de-Sac Crown Urchin", 86, 0.04],
  ["saltwind_crab", "Thermal Kettle Crab", 64, 0.07],
  ["moonlit_angler", "Bazaar Brass Angler", 78, 0.05],
  ["cistern_coelacanth", "Rain-Archive Coelacanth", 94, 0.03],
  ["hinge_ray", "Second-Hinge Trench Ray", 108, 0.02],
  ["undertide_eel", "Floodglass Ribbon-Eel", 98, 0.03],
  ["brassbird_nautilus", "Gear-Shell Nautilus", 115, 0.02],
  ["foxglove_seadragon", "Lavender-Fin Seadragon", 82, 0.04],
  ["chime_trenchcarp", "Bronze-Scale Trench Carp", 92, 0.03],
  ["papermoon_jelly", "Beeswax Crescent Jelly", 105, 0.03],
  ["thalasso_whale_pup", "Level 7 Abyssal Skate", 122, 0.02],
  ["poolroom_koi", "Warm-Tile Pool Koi", 76, 0.05],
  ["corbenic_eelfish", "Three-Moons Ribbon Eel", 130, 0.02],
  ["saltstage_skates", "Velvet Stage Skate", 88, 0.04],
  ["teaspring_loach", "Thermal Kettle Loach", 96, 0.03],
  ["moonstitch_nautilus", "Silver Seam Nautilus", 112, 0.03],
  ["velvette_ribbonfish", "Curfew Portrait Eel", 118, 0.02],
  ["twelvebell_seadragon", "Twelve-Bell Trench Dragon", 126, 0.02],
  ["solstice_leviathan", "Midnight Solstice Whale", 145, 0.02],
  ["waitlist_eel", "Queue-Ticket Abyssal Eel", 116, 0.03],
  ["vow_pearl_ray", "Two-Margin Pearl Ray", 122, 0.02],
  ["weather_barometer_fish", "Barometer Mercury Skate", 128, 0.02],
  ["bluehour_gnomon_crab", "Twilight Gnomon Crab", 134, 0.02],
  ["smalldoors_acorn_pike", "Acorn-Hinge Kelp Pike", 140, 0.02],
  ["postcat_bell_whale", "Sunken Collar-Bell Whale", 160, 0.02],
  ["calypso_trench_serpent", "Drowned Choir Ribbon-Ray", 170, 0.03],
  ["calypso_first_silence_eel", "First Silence Trench Eel", 185, 0.02],
  ["sleeping_buoy_crab", "Quiet Buoy Pearl Crab", 165, 0.03],
  ["lostmaps_cobalt_squid", "Escaped Cobalt Ink-Squid", 175, 0.02],
  ["stationery_postcard_ray", "Postcard Whale Calf", 190, 0.02],
  ["smalllights_lantern_gar", "River-Lantern Abyssal Gar", 180, 0.02],
  ["sevenwindow_octant_eel", "Seven-Window Octant Eel", 145, 0.04],
  ["inkembers_slate_ray", "Ink-Embers Slate Ray", 160, 0.03],
  ["sirenarchive_chorus_nautilus", "Siren Chorus Nautilus", 175, 0.025],
  ["nightintake_bottle_pike", "Night-Intake Bottle Pike", 150, 0.035],
  ["amberclub_teacup_jelly", "Amber Teacup Moon Jelly", 165, 0.03],
  ["abyssal_crown_leviathan", "Abyssal Crown Coelacanth", 210, 0.015],
];

export const DEEP_GOODS = [
  { id: "hat:divehelm", kind: "hat", key: "divehelm", name: "Abyssal Diver's Helm", desc: "Brass and thick glass.", pearls: 5, mon: 80 },
  { id: "hat:coralcrown", kind: "hat", key: "coralcrown", name: "Coral Crown", desc: "Grown in the Bioluminescent Garden.", pearls: 4, mon: 60 },
  { id: "furn:coralthrone", kind: "furn", key: "coralthrone", name: "Coral Throne", desc: "For your house upstairs.", pearls: 6, mon: 110 },
  { id: "furn:abysslamp", kind: "furn", key: "abysslamp", name: "Angler Lamp", desc: "Glows blue in the dark.", pearls: 4, mon: 70 },
  { id: "furn:glassfountain", kind: "furn", key: "glassfountain", name: "Tide-Glass Fountain", desc: "Carved from abyssal sea-glass.", pearls: 7, mon: 130 },
  { id: "furn:kelprug", kind: "furn", key: "kelprug", name: "Woven Kelp Rug", desc: "Soft bioluminescent weave.", pearls: 5, mon: 90 },
  { id: "furn:mothlantern", kind: "furn", key: "mothlantern", name: "Moon Moth Lantern", desc: "Moths that sip from the Moonwell.", pearls: 8, mon: 140 },
  { id: "furn:saltmirror", kind: "furn", key: "saltmirror", name: "Salt-Prism Mirror", desc: "Reflects deep trench starlight.", pearls: 6, mon: 120 },
  { id: "furn:stormglobe", kind: "furn", key: "stormglobe", name: "Maelstrom Stormglobe", desc: "Bottled abyssal current.", pearls: 9, mon: 160 },
  { id: "tonic:fins", kind: "tonic", key: "fins", name: "Current-Fin Tonic", desc: "+15% swim speed in the Sunken Deep.", pearls: 3, mon: 35 },
];

export function ensureDeep(s) {
  const d = (s.deep ||= {});
  d.pearls ??= 0;
  d.picked ??= {};
  d.lit ??= {};
  d.valves ??= {};
  d.fish ??= {};
  d.caught ??= 0;
  d.sonarWon ??= 0;
  d.phosphor ??= 0;
  d.tonic ??= 0;
  d.day ??= "";
  const today = new Date().toDateString();
  if (d.day !== today) {
    d.day = today;
    d.picked = {};
  }
  return d;
}

export function buildDeepMap() {
  const g = new Uint8Array(DW * DH).fill(DTILE.abyss);
  const solid = new Uint8Array(DW * DH).fill(1);
  const put = (x, y, v) => {
    if (x >= 0 && y >= 0 && x < DW && y < DH) {
      g[y * DW + x] = v;
      solid[y * DW + x] = v === DTILE.abyss || v === DTILE.rock ? 1 : 0;
    }
  };

  for (const z of DEEP_ZONES) {
    for (let y = z.cy - z.ry - 2; y <= z.cy + z.ry + 2; y++) {
      for (let x = z.cx - z.rx - 2; x <= z.cx + z.rx + 2; x++) {
        const a = Math.atan2(y - z.cy, x - z.cx);
        const w = 1 + Math.sin(a * 4 + z.cx) * 0.08 + Math.cos(a * 3 + z.cy) * 0.06;
        const d = ((x - z.cx) / z.rx) ** 2 + ((y - z.cy) / z.ry) ** 2;
        if (d <= w) {
          const isHub = ((x - z.cx) / (z.rx * 0.45)) ** 2 + ((y - z.cy) / (z.ry * 0.45)) ** 2 <= 1;
          const isAcc = !isHub && ((x * 11 + y * 7) % 10 === 0);
          put(x, y, isHub ? DTILE.ruin : isAcc ? z.accent : z.base);
        }
      }
    }
  }

  const bridge = ([ax, ay], [bx, by]) => {
    let x = ax, y = ay;
    const stamp = (px, py) => {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const tx = px + dx, ty = py + dy;
        if (tx >= 0 && ty >= 0 && tx < DW && ty < DH && g[ty * DW + tx] === DTILE.abyss) put(tx, ty, DTILE.bridge);
      }
    };
    while (x !== bx) { stamp(x, y); x += Math.sign(bx - x); }
    while (y !== by) { stamp(x, y); y += Math.sign(by - y); }
    stamp(x, y);
  };

  bridge([28, 25], [40, 18]);
  bridge([57, 15], [64, 21]);
  bridge([72, 31], [66, 40]);
  bridge([32, 36], [51, 46]);
  bridge([22, 40], [24, 45]);
  bridge([34, 52], [50, 50]);
  bridge([72, 48], [85, 50]);
  bridge([16, 23], [13, 17]);
  bridge([74, 16], [76, 13]);
  bridge([85, 24], [94, 24]);
  bridge([92, 48], [94, 46]);
  bridge([41, 56], [41, 65]);
  bridge([105, 48], [105, 62]);
  bridge([22, 52], [22, 58]);
  bridge([29, 65], [39, 65]);
  bridge([85, 10], [90, 10]);
  bridge([98, 15], [98, 18]);
  bridge([55, 65], [60, 65]);
  bridge([72, 65], [76, 65]);
  bridge([81, 55], [81, 59]);
  bridge([72, 9], [77, 9]);
  bridge([54, 13], [59, 11]);
  bridge([26, 24], [28, 17]);
  bridge([54, 17], [58, 22]);
  bridge([28, 34], [32, 36]);
  bridge([94, 24], [88, 26]);
  bridge([48, 20], [44, 30]);
  bridge([66, 44], [72, 38]);
  bridge([24, 52], [10, 44]);
  bridge([22, 32], [10, 26]);
  bridge([24, 52], [36, 58]);
  bridge([22, 32], [36, 22]);
  bridge([102, 46], [106, 36]);
  bridge([62, 48], [60, 36]);
  bridge([83, 10], [74, 12]);
  bridge([48, 52], [48, 40]);

  for (let x = DEEP_BELL[0] - 2; x <= DEEP_BELL[0] + 4; x++) {
    for (let y = DEEP_BELL[1] - 1; y <= DEEP_BELL[1] + 1; y++) put(x, y, DTILE.bridge);
  }

  const keep = new Uint8Array(DW * DH);
  const reserve = (cx, cy, r = 2) => {
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (x >= 0 && y >= 0 && x < DW && y < DH) keep[y * DW + x] = 1;
  };
  reserve(DEEP_SPAWN[0], DEEP_SPAWN[1], 3);
  reserve(DEEP_BELL[0], DEEP_BELL[1], 3);
  for (const n of DEEP_NPCS) reserve(n.x, n.y, 2);
  for (const l of DEEP_LANTERNS) reserve(l.x, l.y, 2);
  for (const b of DEEP_BUILDINGS) {
    for (let y = b.y - 1; y <= b.y + b.h + 1; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if (x >= 0 && y >= 0 && x < DW && y < DH) keep[y * DW + x] = 1;
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid[y * DW + x] = 1;
  }

  let seed = 8821;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const pearls = [];
  for (let y = 2; y < DH - 2; y++) {
    for (let x = 2; x < DW - 2; x++) {
      const i = y * DW + x, v = g[i];
      if (v === DTILE.abyss || v === DTILE.bridge || v === DTILE.ruin || keep[i] || solid[i]) continue;
      const q = rnd();
      if (q < 0.07) put(x, y, DTILE.rock);
      else if (q > 0.91 && pearls.length < 30 && !pearls.some((p) => Math.hypot(p.x - x, p.y - y) < 5)) pearls.push({ id: pearls.length, x, y });
    }
  }
  return { g, solid, pearls };
}
