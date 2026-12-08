// The Lantern Guild: Guild Ranks, Companion Expeditions, Guild Armory and World Mastery tracker.
import { esc } from "../util.js";
import { ITEMS } from "./extras.js";
import { DELVE_SITES } from "./delve.js";
import { TRIALS } from "./trials.js";
import { FAR_QUESTS } from "./far.js";

export const GUILD_RANKS = [
  [0, "Apprentice Bearer"],
  [100, "Roadwarden"],
  [260, "Wayfinder"],
  [500, "Arch-Courier"],
  [850, "Keeper of Beacons"],
  [1300, "Grand Lantern Master"],
  [1900, "Meridian Warden"],
  [2600, "Sovereign of the Nine"],
  [3500, "Chronicler of Blackwood"],
  [4600, "Eternal Star-Bearer"],
  [6000, "Keeper of the Convergence"],
  [7800, "Architect of the Nine Realms"],
  [9800, "Alderman of Under-Quad"],
  [12000, "Grand Sovereign of Nine Realms"],
  [15500, "Siren-Breaker Envoy"],
  [20000, "Archivist of Every Horizon"],
  [26000, "Pathfinder of Level Zero"],
  [34000, "Sovereign Across Infinite Thresholds"],
  [44000, "Admiral of the Twelve-Bell Harbor"],
  [56000, "Sovereign of the Midnight Solstice Crown"],
  [70000, "Chancellor of Blackwood West Quad"],
  [88000, "Grand Keeper of Thirty-Six Realms"],
  [110000, "Voice of Calypso & Afterlight"],
  [135000, "Sovereign of Forty-Three Realms"],
  [165000, "Bellkeeper of Seven Windows"],
  [200000, "Master of Ink & Cirrus"],
  [245000, "Archivist of the Siren Index"],
  [300000, "Sovereign of Fifty-Nine Realms"],
];

export const EXPEDITIONS = [
  { id: "coast", name: "Patrol Saltwick Coast", mins: 1, cost: 20, marks: 18, mon: 45, loot: ["shell", "kelp", "pearl"], desc: "Send a resident down the shore for shells and tide-finds." },
  { id: "frontier", name: "Chart the Southern Frontier", mins: 2, cost: 40, marks: 34, mon: 95, loot: ["coralbranch", "glowshroom", "starice"], desc: "Scout the Coral Causeway, Cavern, and Starfall Glacier." },
  { id: "eastern", name: "Chart the Eastern Frontier", mins: 3, cost: 55, marks: 48, mon: 130, loot: ["amberresin", "saltprism", "basaltshard"], desc: "Explore the Amber Woods, Salt Flats, and Obsidian Coast." },
  { id: "sky", name: "Survey the Skyward Isles", mins: 3, cost: 65, marks: 55, mon: 150, loot: ["cloudcotton", "quartz", "meteor"], desc: "Ride the high currents for sky-glass and starfall shards." },
  { id: "deep", name: "Dredge the Sunken Deep", mins: 4, cost: 85, marks: 75, mon: 210, loot: ["seaglass", "crystal", "pearl"], desc: "Lower the diving bell for abyssal relics and pearls." },
  { id: "southern", name: "Sail the Maelstrom Rim", mins: 4, cost: 95, marks: 88, mon: 245, loot: ["kelpribbon", "prismglass", "stormstone"], desc: "Brave the Kelp Archipelago, Prism Reefs, and Maelstrom Rim." },
  { id: "blackwood", name: "Audit Blackwood's Stairwell", mins: 5, cost: 110, marks: 100, mon: 280, loot: ["ink", "obsidian", "emerald"], desc: "Send someone brave into Tray Three with a clipboard." },
  { id: "deepbw", name: "Survey Meridian Sector 4", mins: 6, cost: 140, marks: 130, mon: 360, loot: ["starice", "meteor", "crystal"], desc: "Venture past the wall Yuki opened into Deep Blackwood." },
  { id: "incarnate", name: "Scout Halcyon & the Canyon", mins: 5, cost: 125, marks: 115, mon: 320, loot: ["obsidian", "amberresin", "crystal"], desc: "Sweep the Mini-Portal Lab and the Starving Canyon." },
  { id: "backrooms", name: "Map Level 3999 & the Hub", mins: 6, cost: 155, marks: 145, mon: 400, loot: ["quartz", "prismglass", "meteor"], desc: "Trace the neon arcade doors past Level 4." },
  { id: "citadel", name: "Patrol the Starlight Citadel", mins: 7, cost: 185, marks: 175, mon: 480, loot: ["starice", "meteor", "pearl"], desc: "Cross the Bridge of Nine Tails to the Cloud Gallery." },
  { id: "abyssal", name: "Chart the 153rd Horizon", mins: 8, cost: 220, marks: 210, mon: 580, loot: ["stormstone", "crystal", "emerald"], desc: "Sail out to the Elysian Terminus at the edge of the chart." },
  { id: "rescue", name: "The Mine Rescue", mins: 9, cost: 245, marks: 225, mon: 625, loot: ["basaltshard", "crystal", "emerald"], req: 850, desc: "Dig a trapped miner out of the Deep Mines before his lantern gutters." },
  { id: "regatta", name: "Regatta Guard", mins: 1, cost: 15, marks: 13, mon: 38, loot: ["shell", "seaglass", "pearl"], desc: "Escort the paper boats of the Lantern Regatta along the shore." },
  { id: "retrospect", name: "Ride the Retrospect Express", mins: 5, cost: 130, marks: 120, mon: 340, loot: ["ink", "gear", "quartz"], desc: "Board at Platform Null and survive the Three-Second Car." },
  { id: "deadletter", name: "Sort the Dead Letter Office", mins: 6, cost: 150, marks: 140, mon: 390, loot: ["page", "ink", "gold"], desc: "Help Inspector Yuki deliver the backlog before dawn." },
  { id: "hellspeak", name: "Inspect Hell's Peak Estates", mins: 4, cost: 90, marks: 85, mon: 230, loot: ["honey", "poppy", "silk"], desc: "Measure the grass to two and a half inches without saying please." },
  { id: "oceanislands", name: "Chart the Uncharted Atolls", mins: 7, cost: 175, marks: 165, mon: 460, loot: ["pearl", "coralbranch", "starice"], desc: "Sail past the 12 ocean islands and log every drift chest." },
  { id: "southquad", name: "Inspect Blackwood South Quad", mins: 5, cost: 135, marks: 125, mon: 350, loot: ["ink", "page", "gold"], desc: "Survey the Ceremonial Gate, Choir Loft, and Old Infirmary on South Quad." },
  { id: "undercampus", name: "Descend to Sub-Floor B", mins: 6, cost: 160, marks: 150, mon: 420, loot: ["gear", "spring", "gold"], desc: "Turn the Resident Floor brass locks toward the Last Bell Platform." },
  { id: "bargain1642", name: "Audit the 1642 Charter Choir", mins: 8, cost: 230, marks: 220, mon: 600, loot: ["emerald", "ink", "obsidian"], req: 1300, desc: "Venture below the Convergence Vestibule to inspect the 1642 Vault." },
  { id: "thimblemoon", name: "Survey Thimble Pier", mins: 4, cost: 110, marks: 105, mon: 295, loot: ["seaglass", "pearl", "quartz"], desc: "Chart the seven small silver moons orbiting above Thimble Pier." },
  { id: "velvetcomet", name: "Chase the Velvet Comet", mins: 6, cost: 165, marks: 155, mon: 430, loot: ["starice", "meteor", "silk"], desc: "Ride the Perigee Switching Yard above The High Post." },
  { id: "mosslight", name: "Patrol Mosslight Siding", mins: 5, cost: 120, marks: 112, mon: 315, loot: ["glowshroom", "lily", "ticket"], desc: "Clear Signal Box 0 on the unlisted subterranean rail line." },
  { id: "eastcampus", name: "Patrol East Campus & WBRK", mins: 5, cost: 145, marks: 135, mon: 380, loot: ["ink", "quartz", "page"], desc: "Cross the Two-Way Bridge and log late broadcasts from 13.5 FM." },
  { id: "nightmarket_bw", name: "Audit Under-Quad Night Market", mins: 7, cost: 195, marks: 185, mon: 520, loot: ["gold", "emerald", "obsidian"], req: 1300, desc: "Trade collateralized Wednesdays beneath the campus flagstones." },
  { id: "nomadhighway", name: "Drive Interstate Zero", mins: 6, cost: 170, marks: 160, mon: 450, loot: ["amberresin", "crystal", "ticket"], desc: "Patrol Rest Stop Zero past Milepost 99 and the County of the Unclaimed." },
  { id: "midnightbakery", name: "Help the 2:00 A.M. Bake", mins: 4, cost: 105, marks: 98, mon: 280, loot: ["honey", "goldwheat", "berry"], desc: "Keep the Midnight Bakery brick hearths glowing until first light." },
  { id: "paperdragon", name: "Launch Origami Cranes", mins: 5, cost: 130, marks: 122, mon: 345, loot: ["page", "silk", "ink"], desc: "Release Address Unknown gliders from the high Paper Dragon loft." },
  { id: "lastlightarcade", name: "Hold Cabinet Zero's Score", mins: 6, cost: 160, marks: 150, mon: 410, loot: ["quartz", "gear", "prismglass"], desc: "Protect 999,999 across Last Light Arcade on the final quarter." },
  { id: "everydoorstage", name: "Cue Every Stage Door", mins: 6, cost: 155, marks: 145, mon: 400, loot: ["silk", "gold", "petal"], desc: "Keep all six backstage exits aligned before Opening Night curtain call." },
  { id: "ellspeakmanor", name: "Inspect the Walking Manor", mins: 8, cost: 245, marks: 235, mon: 660, loot: ["emerald", "crystal", "starice"], req: 1900, desc: "Measure Lux and Velvette's cul-de-sac lawn before the manor walks off." },
  { id: "afterlightseam", name: "Survey the West Afterlight Seam", mins: 5, cost: 165, marks: 155, mon: 430, loot: ["starice", "moonstone", "seal"], req: 1100, desc: "Walk seven miles past Halcyon's western collar line with Surveyor Maren." },
  { id: "calypsopier", name: "Audit Pier Zero Boardwalk", mins: 6, cost: 185, marks: 175, mon: 495, loot: ["pearl", "emerald", "coral"], req: 1450, desc: "Void outstanding resort keycards and recover luggage tags on Calypso's Pier." },
  { id: "undertidevault", name: "Dive Under-Tide City", mins: 7, cost: 220, marks: 205, mon: 580, loot: ["moonstone", "crystal", "pearl"], req: 1850, desc: "Recover bottled choruses beneath the floodglass dome below Pier Zero." },
  { id: "saltwindharbor", name: "Supply Saltwind Bistro", mins: 4, cost: 130, marks: 120, mon: 330, loot: ["shell", "kelp", "pearl"], req: 750, desc: "Carry flaked harbor salt and bull kelp lanterns out to the Low-Tide Buoy." },
  { id: "moonlitbazaar", name: "Patrol the 3:00 A.M. Bazaar", mins: 5, cost: 155, marks: 145, mon: 400, loot: ["amber", "crystal", "moonstone"], req: 950, desc: "Escort lost umbrellas and exact-change silver across Moonlit Plaza." },
  { id: "rainstacks", name: "Cork the Archive of Rain", mins: 6, cost: 195, marks: 180, mon: 510, loot: ["starice", "coralbranch", "crystal"], req: 1600, desc: "Label drifting April drizzle cisterns inside Curators' Hall." },
  { id: "brassviaduct", name: "Switch Brassbird Platform 7", mins: 7, cost: 215, marks: 200, mon: 560, loot: ["amber", "emerald", "starice"], req: 1750, desc: "Oil the clockwork wing-signals along the fog-bound viaduct." },
  { id: "ninevoicesbay", name: "Chart the Nine-Name Trench", mins: 9, cost: 280, marks: 270, mon: 780, loot: ["crystal", "emerald", "starice"], req: 2400, desc: "Retrieve silent bronze clappers from every bell between Halcyon and the Seam." },
  { id: "afterhours4b", name: "Sweep Floor 4.B Night Shift", mins: 6, cost: 190, marks: 185, mon: 520, loot: ["seal", "crystal", "moonstone"], req: 1500, desc: "Retrieve misfiled toner blueprints before the Floor 4.B punch clock strikes four." },
  { id: "megalpha", name: "Supply M.E.G. Base Alpha", mins: 7, cost: 225, marks: 215, mon: 600, loot: ["amber", "starice", "emerald"], req: 1900, desc: "Escort sealed Almond Water cases past Level 52's school hall and Level 188." },
  { id: "corbenic404", name: "Relay Level 404 to Corbenic", mins: 8, cost: 260, marks: 250, mon: 710, loot: ["starice", "crystal", "moonstone"], req: 2200, desc: "Synchronize Three Moons Hume beacons along the Causeway without feeding GAT." },
  { id: "spiral922", name: "Climb the Infinite Spiral", mins: 10, cost: 310, marks: 300, mon: 860, loot: ["crystal", "emerald", "starice"], req: 2700, desc: "Carry sunrise rations past step four million toward the Promised Land Overlook." },
  { id: "foxglovebay", name: "Row Foxglove Ferry Channel", mins: 5, cost: 160, marks: 150, mon: 420, loot: ["coralbranch", "pearl", "kelp"], req: 1050, desc: "Deliver dry river beeswax and paired lanterns across evening mist piers." },
  { id: "hollowridge", name: "Tune Hollow Chime Belfry", mins: 6, cost: 180, marks: 170, mon: 480, loot: ["amber", "crystal", "seal"], req: 1350, desc: "Inspect cedar eaves and oil cast-iron clappers above Hollow Pine Ridge." },
  { id: "papermoondiv", name: "Dive Paper Moon Reef", mins: 7, cost: 210, marks: 195, mon: 550, loot: ["pearl", "coral", "moonstone"], req: 1700, desc: "Gather waterproof rice-paper floats along Crescent Quay coral trenches." },
  { id: "nightgarden89", name: "Broadcast Night Garden 89.3", mins: 8, cost: 245, marks: 235, mon: 660, loot: ["glowshroom", "amber", "emerald"], req: 2050, desc: "Replace glowing emerald valve tubes inside the Conservatory greenhouse booth." },
  { id: "saltlantern_stage", name: "Light Salt Lantern Theater", mins: 6, cost: 185, marks: 175, mon: 490, loot: ["pearl", "seal", "gold"], req: 1300, desc: "Carry waterproof salt footlights down to the flooded marble orchestra pit." },
  { id: "mountaintea_pass", name: "Steam Mountain Tea Switchback", mins: 7, cost: 215, marks: 205, mon: 575, loot: ["tea", "amber", "crystal"], req: 1650, desc: "Haul fresh oolong bricks up snowy switchbacks toward the Station of Mists." },
  { id: "moonrepair_crater", name: "Stitch the Crater Postbox", mins: 8, cost: 250, marks: 240, mon: 680, loot: ["moonstone", "starice", "silk"], req: 2000, desc: "Deliver waxed crescent silk spools to the Thursday Moon Repair Club." },
  { id: "sashavelvette_annex", name: "Audit the Velvet Missing Hour", mins: 8, cost: 270, marks: 260, mon: 740, loot: ["emerald", "obsidian", "ink"], req: 2250, desc: "Collect missing minutes past curfew beside Sasha & Velvette's portrait studio." },
  { id: "twelvebell_harbor", name: "Ring Twelve-Bell Harbor", mins: 9, cost: 295, marks: 285, mon: 820, loot: ["pearl", "starice", "crystal"], req: 2600, desc: "Thaw bronze harbor bell buoys for Winterfest Frostbound Act XIII." },
  { id: "sugarplum_express", name: "Stoke the Sugarplum Express", mins: 9, cost: 320, marks: 310, mon: 900, loot: ["gear", "amber", "gold"], req: 2900, desc: "Keep peppermint boilers steaming cleanly past Winterfest Act XIV." },
  { id: "polar_archive", name: "Unseal Polar Archive Drawer IV", mins: 10, cost: 350, marks: 340, mon: 1000, loot: ["starice", "crystal", "emerald"], req: 3200, desc: "Catalog glacier-preserved editions across Winterfest Act XV." },
  { id: "midwinter_crown", name: "Ascend the Midnight Crown Spire", mins: 11, cost: 390, marks: 380, mon: 1150, loot: ["emerald", "starice", "meteor"], req: 3500, desc: "Raise the ninth aurora lantern atop Winterfest Frostbound Act XVI." },
  { id: "westcampus_repair", name: "Sweep Blackwood West Campus", mins: 8, cost: 280, marks: 270, mon: 780, loot: ["ink", "page", "obsidian"], req: 2300, desc: "Clip runaway archive drawers and serve unburdened soup in Imani's Old Canteen." },
  { id: "vow_precinct", name: "Audit the Vow & Lease Precinct", mins: 9, cost: 315, marks: 305, mon: 890, loot: ["seal", "gold", "crystal"], req: 2750, desc: "Read both marriage margins aloud and reclaim bottled winters in Flat 9M." },
  { id: "sector_omega_bw", name: "Thaw Sector Omega Manifest", mins: 10, cost: 365, marks: 355, mon: 1040, loot: ["starice", "obsidian", "emerald"], req: 3300, desc: "Unplug the Thermal Printer Hydra and ring the Original 1642 First Bell." },
  { id: "highway99_nomad", name: "Answer Milepost 99 Payphone", mins: 9, cost: 330, marks: 320, mon: 940, loot: ["amber", "ticket", "moonstone"], req: 3000, desc: "Shut down lake-memory texts eighty miles outside Blackwood along Highway 99." },
  { id: "weather_loans", name: "Log Little Weather Office Clouds", mins: 7, cost: 240, marks: 230, mon: 660, loot: ["starice", "amber", "coralbranch"], req: 1950, desc: "Balance Thursday's unforecast rainbow above the Orchard Snow Shed." },
  { id: "bluehour_dome", name: "Align Blue Hour Lenses", mins: 8, cost: 290, marks: 280, mon: 810, loot: ["moonstone", "crystal", "meteor"], req: 2500, desc: "Chart the Unnamed Star onto Observatory Page Zero at twilight." },
  { id: "smalldoors_garden", name: "Oil Acorn Hinges in Peony Lawn", mins: 9, cost: 325, marks: 315, mon: 910, loot: ["petal", "jade", "emerald"], req: 2850, desc: "Cross Teaspoon Bridge and unlock the Rain Barrel Room beneath summer moss." },
  { id: "postcat_rooftops", name: "Ring Chimney Bell Nine at Dawn", mins: 10, cost: 380, marks: 370, mon: 1090, loot: ["silk", "gold", "starice"], req: 3450, desc: "Deliver parcels of purrs and brass collar-bells along Hollow Pine slate roofs." },
  { id: "calypso_lighthouse_run", name: "Tune Calypso's Three Beacons", mins: 8, cost: 310, marks: 300, mon: 860, loot: ["pearl", "seaglass", "coral"], req: 2650, desc: "Align Mara's Blue Glass Causeway and Triple Beacon across the Second Sea." },
  { id: "calypso_door_seal", name: "Seal the Door Beneath Calypso", mins: 10, cost: 400, marks: 390, mon: 1180, loot: ["moonstone", "crystal", "starice"], req: 3600, desc: "Descend past the Drowned Choir Steps with the Bellmaker's salt-pressed clapper." },
  { id: "convergence_station_run", name: "Clear Last Station Arrivals", mins: 8, cost: 325, marks: 315, mon: 920, loot: ["ticket", "amber", "gear"], req: 2800, desc: "Unroll Eli's folded roads and tender Anya's brass seed beside Platform One." },
  { id: "afterlight_refrain_run", name: "Hold the Blackwood Refrain", mins: 11, cost: 430, marks: 420, mon: 1280, loot: ["emerald", "starice", "meteor"], req: 3900, desc: "Join Sasha, Velvette, Mara, and Undertone in Afterlight Square against the Hush." },
  { id: "kitsu_courier_run", name: "Carry Kitsu's Nameless Letter", mins: 7, cost: 265, marks: 255, mon: 740, loot: ["page", "silk", "pearl"], req: 2150, desc: "Deliver Oren's three-second key through the Nine-Lantern Night Market to High Tide." },
  { id: "sleeping_boats_run", name: "Guide the Morning Sail Fleet", mins: 8, cost: 285, marks: 275, mon: 795, loot: ["pearl", "seaglass", "kelp"], req: 2400, desc: "Recover Quiet Buoy's bronze clapper and wake thirty resting wooden hulls." },
  { id: "lost_maps_run", name: "Blot the Escaped Inland Sea", mins: 8, cost: 295, marks: 285, mon: 825, loot: ["ink", "page", "crystal"], req: 2550, desc: "Fold escaping cobalt tidewater safely back inside Folio Twelve beside the Mapmaker." },
  { id: "small_lights_stationery", name: "Bridge Small Lights & Stationery Sea", mins: 9, cost: 345, marks: 335, mon: 980, loot: ["pearl", "gold", "moonstone"], req: 3100, desc: "Send tomorrow's blue envelopes and river lanterns safely home by dawn." },
  { id: "seven_window_checkout", name: "Clear Suite Seven at Dawn", mins: 7, cost: 270, marks: 260, mon: 760, loot: ["pearl", "quartz", "gold"], req: 2200, desc: "Help Remy and Jonas check the Second Moon cleanly out of Marble Moon Hotel." },
  { id: "clockwork_orchard_prune", name: "Prune the Brass-Pear Boughs", mins: 7, cost: 275, marks: 265, mon: 775, loot: ["gear", "spring", "honey"], req: 2300, desc: "Set Mika's tulip clocks and Ari's Memory Greenhouse to warm April chimes." },
  { id: "red_thread_audit", name: "Trace Red Thread Receipts", mins: 8, cost: 300, marks: 290, mon: 840, loot: ["silk", "ink", "honey"], req: 2500, desc: "Knot scarlet yarn from Yara's studio portrait to Jun's ringing honey booth." },
  { id: "tomorrow_vitrine_run", name: "Catalog Tomorrowglass Cases", mins: 8, cost: 315, marks: 305, mon: 890, loot: ["seaglass", "crystal", "quartz"], req: 2700, desc: "Polish future glass display cases beside Nia's forty-year goodbye platform." },
  { id: "sunken_signal_tune", name: "Tune the Silt Hydrophone", mins: 9, cost: 350, marks: 340, mon: 995, loot: ["pearl", "kelpribbon", "stormstone"], req: 3200, desc: "Clear 88.1 Silt FM relays past the Electric Eel Orchestra's sunken reeds." },
  { id: "ink_embers_proof", name: "Print Matchbook Map Proofs", mins: 9, cost: 365, marks: 355, mon: 1040, loot: ["ink", "page", "amberresin"], req: 3400, desc: "Strike return on the Typewriter Bird's hot brass galley above Pell's bindery." },
  { id: "orbit_tea_service", name: "Pour Cirrus Veranda Tea", mins: 10, cost: 390, marks: 380, mon: 1120, loot: ["cloudcotton", "starice", "pearl"], req: 3650, desc: "Serve unanswered jasmine cups above the clouds without spilling pocket storms." },
  { id: "siren_archive_seal", name: "Close the Queen's Siren Index", mins: 11, cost: 440, marks: 430, mon: 1320, loot: ["emerald", "crystal", "moonstone"], req: 4100, desc: "Strike the Undertow Guest List and bind Shelf Nine inside the Siren Archive." },
];

export const GUILD_ARMORY = [
  { id: "perk:boots", kind: "perk", key: "boots", name: "Courier's Boots", desc: "+10% walking speed across Kitsune World.", marks: 40 },
  { id: "perk:luck", kind: "perk", key: "luck", name: "Wayfinder's Satchel", desc: "+1 bonus item from every Guild Expedition.", marks: 70 },
  { id: "perk:oil", kind: "perk", key: "oil", name: "First-Lantern Oil", desc: "+20% mon from Guild Expeditions.", marks: 100 },
  { id: "perk:lantern", kind: "perk", key: "lantern", name: "Astral Wick", desc: "+15% Guild XP and Marks from Expeditions.", marks: 115 },
  { id: "perk:charm", kind: "perk", key: "charm", name: "Foxfire Compass Charm", desc: "+15% extra mon from Expeditions.", marks: 130 },
  { id: "perk:carnival", kind: "perk", key: "carnival", name: "Carnival Pass", desc: "+10% mon from Guild Expeditions.", marks: 90 },
  { id: "perk:moth", kind: "perk", key: "moth", name: "Moth Charm", desc: "Drawn to the lantern: +1 bonus item from every Guild Expedition.", marks: 150 },
  { id: "perk:blackwoodpass", kind: "perk", key: "blackwoodpass", name: "Blackwood Accredited Seal", desc: "+15% mon from Guild Expeditions.", marks: 160 },
  { id: "perk:convergence", kind: "perk", key: "convergence", name: "Convergence Master Key", desc: "+20% Guild XP and Marks from Expeditions.", marks: 200 },
  { id: "perk:nomadmap", kind: "perk", key: "nomadmap", name: "Pulse Highway Chart", desc: "+15% mon from Guild Expeditions.", marks: 175 },
  { id: "perk:bakepass", kind: "perk", key: "bakepass", name: "Midnight Bakery Token", desc: "+1 bonus item and +10% Marks from Expeditions.", marks: 185 },
  { id: "perk:saltwindpot", kind: "perk", key: "saltwindpot", name: "Saltwind Field Kettle", desc: "+20% mon & +1 bonus item from Guild Expeditions.", marks: 220 },
  { id: "perk:afterlightcompass", kind: "perk", key: "afterlightcompass", name: "Afterlight Seam Compass", desc: "+15% faster Guild Expeditions across all regions.", marks: 260 },
  { id: "perk:backroomsflask", kind: "perk", key: "backroomsflask", name: "Chilled Almond Case", desc: "+15% Marks & +1 bonus item from every Guild Expedition.", marks: 290 },
  { id: "perk:moonscompass", kind: "perk", key: "moonscompass", name: "Three-Moons Relay Token", desc: "+25% mon & +15% faster Guild Expeditions across every realm.", marks: 340 },
  { id: "perk:solsticebeacon", kind: "perk", key: "solsticebeacon", name: "Midwinter Solstice Seal", desc: "+20% mon & +15% Guild XP/Marks from every Expedition.", marks: 380 },
  { id: "perk:twelvebellkey", kind: "perk", key: "twelvebellkey", name: "Twelve-Bell Harbor Key", desc: "+1 bonus item & +15% faster Expeditions across every realm.", marks: 420 },
  { id: "perk:blackwoodcharter", kind: "perk", key: "blackwoodcharter", name: "West Campus Unredacted Charter", desc: "+25% mon & +20% Guild XP/Marks from every Expedition.", marks: 460 },
  { id: "perk:bluehourlens", kind: "perk", key: "bluehourlens", name: "Twilight Observatory Lens", desc: "+1 bonus item & +15% faster Expeditions across all 36 realms.", marks: 500 },
  { id: "perk:calypsochime", kind: "perk", key: "calypsochime", name: "Calypso Three-Shores Chime", desc: "+25% mon & +1 bonus item across every Guild Expedition.", marks: 550 },
  { id: "perk:afterlightseal", kind: "perk", key: "afterlightseal", name: "Afterlight Convergence Seal", desc: "+20% Guild XP/Marks & +15% faster Expeditions across all 43 realms.", marks: 600 },
  { id: "perk:sevenwindowkey", kind: "perk", key: "sevenwindowkey", name: "Suite Seven Brass Key", desc: "+25% mon & +1 bonus item across Seven Window & Orchard Expeditions.", marks: 650 },
  { id: "perk:matchbookstamp", kind: "perk", key: "matchbookstamp", name: "Ink & Embers Proof Stamp", desc: "+20% Marks & +15% faster Expeditions across all 59 realms.", marks: 700 },
  { id: "perk:cirrussaucer", kind: "perk", key: "cirrussaucer", name: "Orbiting Teashop Saucer", desc: "+30% mon from every Guild Expedition.", marks: 760 },
  { id: "perk:sirenindexseal", kind: "perk", key: "sirenindexseal", name: "Queen's Index Master Seal", desc: "+2 bonus items from every Guild Expedition.", marks: 820 },
  { id: "perk:intakebadge", kind: "perk", key: "intakebadge", name: "Night Intake 4B Badge", desc: "+25% Guild XP & Marks from every Expedition.", marks: 880 },
  { id: "perk:amberparasol", kind: "perk", key: "amberparasol", name: "Amber Umbrella Club Pin", desc: "+35% mon & +20% faster Expeditions across Kitsune World.", marks: 950 },
  { id: "hat:guildhat", kind: "hat", key: "guildhat", name: "Guildmaster's Hat", desc: "Worn by Keepers of the Guild.", marks: 120 },
  { id: "furn:guildbanner", kind: "furn", key: "guildbanner", name: "Guild Banner", desc: "Crimson and gold banner for your house.", marks: 55 },
  { id: "furn:compass", kind: "furn", key: "compass", name: "Golden Compass", desc: "Always points toward Hollow Pine.", marks: 80 },
];

export function createGuild(o) {
  const { s, people, extras, panel, closePanel, toast, ping, save, hud, giveHat, giveFurn } = o;
  const g = (s.guild ||= {});
  g.marks ??= 0;
  g.xp ??= 0;
  g.perks ??= {};
  g.runs ??= [];
  g.done ??= 0;

  const rankOf = () => [...GUILD_RANKS].reverse().find((r) => g.xp >= r[0]) || GUILD_RANKS[0];
  const nextRank = () => GUILD_RANKS.find((r) => r[0] > g.xp);
  const itemName = (id) => ITEMS.find((i) => i[0] === id)?.[1] || id;
  const speedMul = () => (g.perks.boots ? 1.1 : 1);

  const mastery = () => [
    ["Nine Lanterns", Object.keys(s.lit || {}).length + (s.final ? 1 : 0), 9],
    ["Far Beacons", Object.keys(s.far?.lit || {}).length, FAR_QUESTS.length],
    ["Skyward Wind-Bells", Object.keys(s.sky?.bells || {}).length, 6],
    ["Sunken Deep Lanterns", Object.keys(s.deep?.lit || {}).length, 6],
    ["Blackwood Relics", Object.keys(s.realm?.blackwood?.found || {}).length, 45],
    ["Deep Blackwood Relics", Object.keys(s.realm?.blackwood2?.found || {}).length, 16],
    ["Incarnate Relics", Object.keys(s.realm?.incarnate?.found || {}).length, 46],
    ["Backrooms Relics", Object.keys(s.realm?.backrooms?.found || {}).length, 16],
    ["Spirit Express Relics", Object.keys(s.realm?.express?.found || {}).length, 6],
    ["Starlight Citadel Relics", Object.keys(s.realm?.citadel?.found || {}).length, 5],
    ["Under-Market Relics", Object.keys(s.realm?.undermarket?.found || {}).length, 6],
    ["Clockworks Relics", Object.keys(s.realm?.clockworks?.found || {}).length, 5],
    ["Emerald Vault Relics", Object.keys(s.realm?.emeraldvault?.found || {}).length, 5],
    ["Cinderbell Relics", Object.keys(s.realm?.cinderbell?.found || {}).length, 8],
    ["Bureau Relics", Object.keys(s.realm?.bureau?.found || {}).length, 7],
    ["DreadCo Relics", Object.keys(s.realm?.dreadco?.found || {}).length, 7],
    ["Switchboard Relics", Object.keys(s.realm?.["midnight-switchboard"]?.found || {}).length, 6],
    ["Arena Champions", Object.keys(s.arena?.beat || {}).length, 4],
    ["Delves Cleared", Object.entries(s.realm || {}).filter(([k, v]) => k.startsWith("delve-") && k !== "delve-stair" && v?.beat).length, DELVE_SITES.length],
    ["Regional Trials", Object.values(s.trials || {}).filter((v) => v?.medal).length, TRIALS.length],
    ["Bounties Hunted", Object.keys(s.bounty?.done || {}).length, 149],
    ["Side Quests", Object.keys(s.sq?.done || {}).length, 164],
    ["Detective Cases", Object.keys(s.agency?.solved || {}).length, 26],
    ["Card Duels Won", Object.keys(s.cards?.wins || {}).length, 311],
    ["Critters Photographed", Object.keys(s.square?.guide || {}).length, 20],
  ];

  function board(tab = "exp") {
    const now = Date.now();
    const rank = rankOf();
    const nxt = nextRank();
    const met = people.filter((p) => s.met?.[p.id]);
    const busyIds = new Set(g.runs.map((r) => r.who));
    const freeNpc = met.filter((p) => !busyIds.has(p.id));

    const tabs = [
      ["exp", `Expeditions (${g.runs.length}/3)`],
      ["armory", `Armory (${g.marks} marks)`],
      ["mastery", "World Mastery"],
    ];

    let body = "";
    if (tab === "exp") {
      const activeHtml = g.runs.length
        ? `<h4>Active Expeditions</h4><div class="se-mkt">${g.runs.map((r, i) => {
            const ex = EXPEDITIONS.find((q) => q.id === r.id);
            const left = Math.max(0, Math.ceil((r.end - now) / 1000));
            const who = people.find((p) => p.id === r.who)?.n[2] || r.who;
            return `<div class="se-good"><span><strong>${esc(ex.name)}</strong><small>${esc(who)} · ${left ? `${left}s remaining` : "Ready to claim!"}</small></span><button class="btn btn-accent" type="button" data-claim="${i}" ${left ? "disabled" : ""}>${left ? "Away" : "Claim"}</button></div>`;
          }).join("")}</div>`
        : "";

      body = `${activeHtml}<h4>Dispatch a Resident</h4><p class="muted">Send met residents on timed expeditions for mon, rare items, and Guild Marks. (${freeNpc.length} available)</p>
        <div class="se-mkt">${EXPEDITIONS.map((ex) => {
          const can = g.runs.length < 3 && freeNpc.length > 0 && s.mon >= ex.cost && (!ex.req || g.xp >= ex.req);
          return `<div class="se-good"><span><strong>${esc(ex.name)}</strong><small>${esc(ex.desc)}</small><small>${ex.mins}m · Cost ${ex.cost} mon · Pays ~${ex.mon} mon, ${ex.marks} marks${ex.req ? ` · Needs ${esc(GUILD_RANKS.find((r) => r[0] === ex.req)?.[1] || "a higher rank")}` : ""}</small></span><button class="btn btn-accent" type="button" data-go="${ex.id}" ${can ? "" : "disabled"}>Dispatch</button></div>`;
        }).join("")}</div>`;
    } else if (tab === "armory") {
      body = `<p class="muted">Spend Guild Marks earned from expeditions.</p><div class="se-mkt">${GUILD_ARMORY.map((it) => {
        const own = it.kind === "perk" ? !!g.perks[it.key] : it.kind === "hat" ? s.hats?.includes(it.key) : it.kind === "furn" ? !!s.furn?.[it.key] : false;
        const can = g.marks >= it.marks && !own;
        return `<div class="se-good"><span><strong>${esc(it.name)}</strong><small>${esc(it.desc)} · ${it.marks} marks</small></span>${own ? "<em>Owned</em>" : `<button class="btn btn-accent" type="button" data-buy="${it.id}" ${can ? "" : "disabled"}>Claim</button>`}</div>`;
      }).join("")}</div>`;
    } else {
      const rows = mastery();
      const got = rows.reduce((a, r) => a + Math.min(r[1], r[2]), 0);
      const tot = rows.reduce((a, r) => a + r[2], 0);
      body = `<p class="muted">Overall Kitsune World Mastery: <strong>${Math.round((got / tot) * 100)}%</strong> (${got}/${tot})</p>
        <ol class="wd-list">${rows.map(([n, a, b]) => `<li class="${a >= b ? "ok" : ""}"><strong>${esc(n)}</strong><span>${Math.min(a, b)}/${b}</span></li>`).join("")}</ol>`;
    }

    panel(`Lantern Guild · ${rank[1]}`, `<p class="muted">Guild XP: <strong>${g.xp}</strong>${nxt ? ` (${nxt[0] - g.xp} to ${nxt[1]})` : " (Max Rank)"} · Marks: <strong>${g.marks}</strong> · Completed: <strong>${g.done}</strong></p>
      <div class="dy-tabs">${tabs.map(([k, l]) => `<button type="button" class="${k === tab ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>${body}`, (e) => {
      e.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => board(b.dataset.t)));
      e.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => {
        const ex = EXPEDITIONS.find((q) => q.id === b.dataset.go);
        if (!ex || g.runs.length >= 3 || !freeNpc.length || s.mon < ex.cost || (ex.req && g.xp < ex.req)) return;
        const pick = freeNpc[Math.floor(Math.random() * freeNpc.length)];
        s.mon -= ex.cost;
        g.runs.push({ id: ex.id, who: pick.id, end: Date.now() + Math.round(ex.mins * 60000 * (g.perks.afterlightcompass ? 0.85 : 1) * (g.perks.moonscompass ? 0.85 : 1) * (g.perks.twelvebellkey ? 0.85 : 1) * (g.perks.bluehourlens ? 0.85 : 1) * (g.perks.afterlightseal ? 0.85 : 1)) });
        ping("choice"); save(); hud(); toast(`${pick.n[2]} set out on ${ex.name}.`); board("exp");
      }));
      e.querySelectorAll("[data-claim]").forEach((b) => (b.onclick = () => {
        const i = +b.dataset.claim, r = g.runs[i];
        if (!r || Date.now() < r.end) return;
        const ex = EXPEDITIONS.find((q) => q.id === r.id);
        g.runs.splice(i, 1);
        const pay = Math.round(ex.mon * (g.perks.oil ? 1.2 : 1) * (g.perks.charm ? 1.15 : 1) * (g.perks.carnival ? 1.1 : 1) * (g.perks.blackwoodpass ? 1.15 : 1) * (g.perks.nomadmap ? 1.15 : 1) * (g.perks.saltwindpot ? 1.2 : 1) * (g.perks.moonscompass ? 1.25 : 1) * (g.perks.solsticebeacon ? 1.2 : 1) * (g.perks.blackwoodcharter ? 1.25 : 1) * (g.perks.calypsochime ? 1.25 : 1));
        const marks = Math.round(ex.marks * (g.perks.lantern ? 1.15 : 1) * (g.perks.convergence ? 1.2 : 1) * (g.perks.bakepass ? 1.1 : 1) * (g.perks.backroomsflask ? 1.15 : 1) * (g.perks.solsticebeacon ? 1.15 : 1) * (g.perks.blackwoodcharter ? 1.2 : 1) * (g.perks.afterlightseal ? 1.2 : 1));
        const nLoot = 1 + (g.perks.luck ? 1 : 0) + (g.perks.moth ? 1 : 0) + (g.perks.bakepass ? 1 : 0) + (g.perks.saltwindpot ? 1 : 0) + (g.perks.backroomsflask ? 1 : 0) + (g.perks.twelvebellkey ? 1 : 0) + (g.perks.bluehourlens ? 1 : 0) + (g.perks.calypsochime ? 1 : 0);
        const gotItems = [];
        for (let k = 0; k < nLoot; k++) {
          const it = ex.loot[Math.floor(Math.random() * ex.loot.length)];
          extras.state.bag[it] = (extras.state.bag[it] || 0) + 1;
          extras.state.seen[it] = 1;
          gotItems.push(itemName(it));
        }
        s.mon += pay;
        g.marks += marks;
        g.xp += marks;
        g.done++;
        ping("done"); save(); hud();
        toast(`Expedition complete! +${pay} mon, +${marks} marks, ${gotItems.join(", ")}`);
        board("exp");
      }));
      e.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => {
        const it = GUILD_ARMORY.find((q) => q.id === b.dataset.buy);
        if (!it || g.marks < it.marks) return;
        g.marks -= it.marks;
        if (it.kind === "perk") g.perks[it.key] = 1;
        else if (it.kind === "hat") giveHat(it.key);
        else if (it.kind === "furn") giveFurn(it.key);
        ping("done"); save(); hud(); toast(`Claimed ${it.name}!`); board("armory");
      }));
    });
  }

  return { board, speedMul, state: g };
}
