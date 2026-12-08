// The Skyward Isles: floating archipelago data, map builder, constellations, chimes and sky goods.
export const SW = 116, SH = 74, ST = 32;
export const STILE = { sky: 0, cloud: 1, meadow: 2, plaza: 3, bridge: 4, ruin: 5, flower: 6, tree: 7 };

export const SKY_ISLANDS = [
  { id: "harbor", name: "Galeharbor", cx: 22, cy: 32, rx: 13, ry: 10, base: STILE.cloud, accent: STILE.plaza, c: "#c9e6ff" },
  { id: "loom", name: "Loom-in-the-Clouds", cx: 48, cy: 15, rx: 12, ry: 9, base: STILE.meadow, accent: STILE.flower, c: "#9be3b4" },
  { id: "conservatory", name: "Starlight Conservatory", cx: 74, cy: 24, rx: 13, ry: 10, base: STILE.plaza, accent: STILE.meadow, c: "#d8c9ff" },
  { id: "spire", name: "The Amber Spire", cx: 62, cy: 48, rx: 13, ry: 10, base: STILE.ruin, accent: STILE.plaza, c: "#ffd89a" },
  { id: "aerolith", name: "The Windmill Sanctum", cx: 24, cy: 52, rx: 12, ry: 9, base: STILE.meadow, accent: STILE.cloud, c: "#b8e4ff" },
  { id: "terrace", name: "The Aurora Terrace", cx: 48, cy: 52, rx: 10, ry: 8, base: STILE.plaza, accent: STILE.flower, c: "#a8ffd8" },
  { id: "kiteyard", name: "The Kite Yard", cx: 16, cy: 9, rx: 12, ry: 7, base: STILE.meadow, accent: STILE.flower, c: "#f4c8dd" },
  { id: "lanternloft", name: "The Lantern Loft", cx: 80, cy: 6, rx: 11, ry: 6, base: STILE.plaza, accent: STILE.flower, c: "#ffd9a0" },
  { id: "clockcloud", name: "The Cloud-Clock Terrace", cx: 85, cy: 48, rx: 9, ry: 8, base: STILE.plaza, accent: STILE.flower, c: "#ffe0b0" },
  { id: "blackwoodspire", name: "The Floating Belfry", cx: 41, cy: 33, rx: 7, ry: 6, base: STILE.ruin, accent: STILE.cloud, c: "#d4b8ff" },
  { id: "cloudbakery", name: "The 2:00 A.M. Cloud Oven", cx: 102, cy: 24, rx: 10, ry: 7, base: STILE.meadow, accent: STILE.flower, c: "#ffc470" },
  { id: "paperairway", name: "Origami Crane Roost", cx: 102, cy: 46, rx: 10, ry: 7, base: STILE.plaza, accent: STILE.cloud, c: "#ffe8b0" },
  { id: "arcadecloud", name: "Last Light Nimbus", cx: 48, cy: 66, rx: 10, ry: 6, base: STILE.ruin, accent: STILE.plaza, c: "#5ee6ff" },
  { id: "saltwindnest", name: "Saltwind Sky-Galley", cx: 102, cy: 62, rx: 9, ry: 6, base: STILE.meadow, accent: STILE.flower, c: "#7fd0ea" },
  { id: "moonlitledge", name: "Moonlit Bazaar Terrace", cx: 21, cy: 64, rx: 9, ry: 6, base: STILE.plaza, accent: STILE.ruin, c: "#d68fff" },
  { id: "raincistern", name: "Upper Cloud-Cistern", cx: 96, cy: 10, rx: 9, ry: 6, base: STILE.cloud, accent: STILE.plaza, c: "#92c8ff" },
  { id: "foxgloveshoal", name: "Foxglove Channel Isle", cx: 66, cy: 65, rx: 9, ry: 6, base: STILE.meadow, accent: STILE.flower, c: "#d992ff" },
  { id: "hollowchimereef", name: "Hollow Chime Spire", cx: 81, cy: 65, rx: 9, ry: 6, base: STILE.plaza, accent: STILE.cloud, c: "#ffd878" },
  { id: "papermoonroost", name: "Paper Moon Sanctuary", cx: 65, cy: 9, rx: 9, ry: 6, base: STILE.cloud, accent: STILE.plaza, c: "#92d8ff" },
  { id: "saltlantern_sky", name: "Salt Lantern Cloud-Stage", cx: 32, cy: 22, rx: 8, ry: 6, base: STILE.plaza, accent: STILE.flower, c: "#ffe8b0" },
  { id: "tealine_sky", name: "Mountain Tea Cloud-Siding", cx: 88, cy: 24, rx: 8, ry: 6, base: STILE.meadow, accent: STILE.cloud, c: "#b8ffd4" },
  { id: "moonrepair_sky", name: "Moon Repair Cloud-Loft", cx: 56, cy: 30, rx: 8, ry: 6, base: STILE.cloud, accent: STILE.plaza, c: "#dfefff" },
  { id: "blackwood_bell_spire", name: "Blackwood Cloud Belfry", cx: 72, cy: 38, rx: 7, ry: 5, base: STILE.plaza, accent: STILE.ruin, c: "#d8b4ff" },
  { id: "bluehour_sky_dome", name: "Blue Hour Cloud Observatory", cx: 12, cy: 42, rx: 7, ry: 5, base: STILE.cloud, accent: STILE.plaza, c: "#7fb8ff" },
  { id: "calypso_sky_bell", name: "Calypso Cloud Spire", cx: 10, cy: 24, rx: 7, ry: 5, base: STILE.plaza, accent: STILE.cloud, c: "#5ce1e6" },
  { id: "afterlight_sky_root", name: "Afterlight Canopy Root", cx: 10, cy: 56, rx: 7, ry: 5, base: STILE.meadow, accent: STILE.flower, c: "#ff9e5e" },
  { id: "kitsu_sky_market", name: "Kitsu Nine-Lantern Loft", cx: 36, cy: 46, rx: 7, ry: 5, base: STILE.plaza, accent: STILE.flower, c: "#ffae5c" },
  { id: "sevenwindow_sky", name: "Seven-Window Sky Suite", cx: 36, cy: 62, rx: 7, ry: 5, base: STILE.plaza, accent: STILE.cloud, c: "#ffe8b0" },
  { id: "clockorchard_sky", name: "Clockwork Orchard Cloud", cx: 106, cy: 36, rx: 6, ry: 5, base: STILE.meadow, accent: STILE.flower, c: "#ffd86b" },
  { id: "inkembers_sky", name: "Ink & Embers Loft", cx: 36, cy: 12, rx: 6, ry: 4, base: STILE.ruin, accent: STILE.plaza, c: "#ffcf70" },
  { id: "orbittea_sky", name: "Orbiting Teashop Cirrus", cx: 60, cy: 18, rx: 6, ry: 4, base: STILE.cloud, accent: STILE.flower, c: "#bfe8ff" },
  { id: "sirenarchive_sky", name: "Siren Archive Sky-Dome", cx: 88, cy: 36, rx: 6, ry: 5, base: STILE.plaza, accent: STILE.cloud, c: "#5ce1e6" },
];

export const SKY_SPAWN = [22, 34];
export const SKY_DOCK = [13, 32];

export const SKY_BUILDINGS = [
  { id: "harborhall", x: 19, y: 24, w: 6, h: 4, roof: "#3a6ea5", name: "Harbor Post" },
  { id: "loomhouse", x: 45, y: 8, w: 6, h: 4, roof: "#4fa876", name: "The Cloud Loom" },
  { id: "dome", x: 71, y: 15, w: 6, h: 5, roof: "#5b4894", name: "Starlight Dome" },
  { id: "spirearch", x: 59, y: 40, w: 6, h: 4, roof: "#c97a2c", name: "Amber Shrine" },
  { id: "sanctum", x: 21, y: 45, w: 6, h: 4, roof: "#2f7fa8", name: "Windmill Sanctum" },
  { id: "aurorapavilion", x: 45, y: 45, w: 6, h: 4, roof: "#3a7a6a", name: "Aurora Pavilion" },
  { id: "kiteworks", x: 10, y: 4, w: 6, h: 4, roof: "#b8586e", name: "The Kite Works" },
  { id: "windwatch", x: 17, y: 4, w: 6, h: 4, roof: "#4a7a9a", name: "Wind-Reader's Watch" },
  { id: "lanternarchive", x: 78, y: 2, w: 6, h: 4, roof: "#b8863a", name: "The Lantern Archive" },
  { id: "cloudclockhall", x: 82, y: 42, w: 6, h: 4, roof: "#c9963a", name: "Cloud-Clock Hall" },
  { id: "floatingbelfry", x: 38, y: 28, w: 6, h: 4, roof: "#5b4894", name: "The Floating Belfry" },
  { id: "skyoven", x: 99, y: 18, w: 6, h: 4, roof: "#c97a2c", name: "Cloud Bakery Loft" },
  { id: "skyroost", x: 99, y: 40, w: 6, h: 4, roof: "#3a6ea5", name: "Paper Crane Rookery" },
  { id: "skyarcade", x: 45, y: 61, w: 6, h: 4, roof: "#5a2468", name: "Nimbus Cabinet Hall" },
  { id: "skybistro", x: 98, y: 57, w: 6, h: 4, roof: "#2f6874", name: "Saltwind Sky-Bistro" },
  { id: "moonstall", x: 18, y: 59, w: 6, h: 4, roof: "#522866", name: "Moonlit Terrace Stall" },
  { id: "raindome", x: 93, y: 5, w: 6, h: 4, roof: "#2b4560", name: "Upper Cloud-Cistern" },
  { id: "foxglovedock", x: 63, y: 60, w: 6, h: 4, roof: "#4b305c", name: "Foxglove Sky-Pier" },
  { id: "chimespire", x: 78, y: 60, w: 6, h: 4, roof: "#664d24", name: "Cloud Chime Belfry" },
  { id: "papermoonloft", x: 62, y: 4, w: 6, h: 4, roof: "#2c5070", name: "Origami Moon Loft" },
  { id: "saltlanternloft", x: 29, y: 17, w: 6, h: 4, roof: "#5a2838", name: "Salt Lantern Sky-Stage" },
  { id: "tealinelost", x: 85, y: 19, w: 6, h: 4, roof: "#345646", name: "Kettle Cloud Station" },
  { id: "moonrepairloft", x: 53, y: 25, w: 6, h: 4, roof: "#2f406a", name: "Moon Repair Cloud-Loft" },
  { id: "bwbellloft", x: 69, y: 33, w: 6, h: 4, roof: "#3a2844", name: "Sub-Snow Sky Belfry" },
  { id: "bluehoursky", x: 9, y: 37, w: 6, h: 4, roof: "#243462", name: "Blue Hour Cloud Dome" },
  { id: "calypsoskydome", x: 7, y: 19, w: 6, h: 4, roof: "#1c4a6e", name: "Calypso Cloud Spire" },
  { id: "afterlightskyhall", x: 7, y: 51, w: 6, h: 4, roof: "#4a2e46", name: "Afterlight Sky-Root" },
  { id: "kitsuskyloft", x: 33, y: 41, w: 6, h: 4, roof: "#7a2c24", name: "Kitsu Sky-Market" },
  { id: "sevenwindowsky", x: 33, y: 57, w: 6, h: 4, roof: "#344468", name: "Seven-Window Loft" },
  { id: "clockorchardsky", x: 103, y: 31, w: 6, h: 4, roof: "#664828", name: "Brass-Pear Arbor" },
  { id: "inkemberssky", x: 33, y: 7, w: 6, h: 4, roof: "#64281e", name: "Matchbook Cloud Press" },
  { id: "orbitteasky", x: 57, y: 13, w: 6, h: 4, roof: "#26486e", name: "Cirrus Tea Deck" },
  { id: "sirenarchivesky", x: 85, y: 31, w: 6, h: 4, roof: "#183c58", name: "Siren Sky Catalog" },
];

const L = (c, a, st, sk, h, f) => ({ c, a, st, sk, h, e: "#222", f });
export const SKY_NPCS = [
  {
    id: "kestrel", key: "Kestrel", name: "Captain Kestrel", x: 22, y: 30,
    look: L("#2c4a70", "#fff1d0", 4, 2, "#3a2218", "uniform"),
    lines: [
      "Welcome aboard the Skyward Isles. Mind the drop—it's a long way back to Platform Zero.",
      "Four Wind-Bells keep the high currents calm. Every one of them went silent last winter.",
      "Ring all four bells and the Aurora returns to the upper sky.",
    ],
  },
  {
    id: "loomis", key: "Loomis", name: "Loomis the Weaver", x: 48, y: 14,
    look: L("#488a68", "#f6f0e4", 5, 1, "#d9b88a", "apron"),
    lines: [
      "We spin cumulus fluff at dawn before it dries into rain.",
      "Bring me Star-Shards and mon—I'll weave hats and cloud-down furniture you won't find downstairs.",
      "The Loom Bell only rings for someone who's fished the open cloud-sea.",
    ],
  },
  {
    id: "astrid", key: "Astrid", name: "Astrid", x: 74, y: 22,
    look: L("#4a3678", "#e8e4ff", 6, 0, "#1c1828", "robe"),
    lines: [
      "The sky remembers every story told below. You just need the right lens to read it.",
      "Six constellations have drifted out of alignment. Step up to the Telescope whenever you're ready.",
      "Chart three of them and the Conservatory Bell will hear you.",
    ],
  },
  {
    id: "zephyr", key: "Zephyr", name: "Zephyr", x: 62, y: 46,
    look: L("#b86b2c", "#fff0d0", 3, 3, "#5a3218", "coat"),
    lines: [
      "The Amber Spire is older than the Old Capital. Its chimes still answer a steady ear.",
      "Try Cloud-Fishing off any island's cliff edge—the sky-fish bite best where the wind curls.",
      "Match the chime sequence in the Spire Trial to wake the final Wind-Bell.",
    ],
  },
  {
    id: "gale", key: "Gale", name: "Gale the Windwright", x: 24, y: 50,
    look: L("#2f7fa8", "#e8f4ff", 5, 1, "#1c3a54", "coat"),
    lines: [
      "The Windmill Sanctum catches the southern trade-gusts before they ever touch Hollow Pine.",
      "Bring twelve Star-Shards across the islands and the Sanctum Bell will sing all the way to Galeharbor.",
    ],
  },
  {
    id: "lyra_sky", key: "Lyra", name: "Terrace Keeper Lyra", x: 48, y: 50,
    look: L("#3a7a6a", "#a8ffd8", 5, 2, "#d9c89a", "robe"),
    lines: [
      "Every aurora ribbon begins right here at the Aurora Pavilion.",
      "Chart five constellations at Astrid's Telescope to ring the Aurora Bell.",
    ],
  },
  {
    id: "sela", key: "Sela", name: "Sela the Kitemaker", x: 13, y: 11,
    look: L("#b8586e", "#ffe8f0", 6, 1, "#5a2c3a", "apron"),
    lines: [
      "Every kite leaving this yard is paper, ribbon, and a promise the wind keeps—until it doesn't.",
      "The Paper Kitefish schools off our east edge, riding the same gusts as my kites. Catch one and the yard bell will finally sing.",
      "Vane reads the wind before I ever cut the paper. Ask her what today's sky is holding.",
    ],
  },
  {
    id: "vane", key: "Vane", name: "Vane the Wind-Reader", x: 23, y: 13,
    look: L("#4a7a9a", "#e8f0ff", 3, 4, "#d8d4c8", "coat"),
    lines: [
      "The wind writes in three scripts—gust, gap, and grudge. This morning it is all gap.",
      "Every bell in the isles went silent in a single winter. Whatever hushed them came from above the chart, not below it.",
      "Fish where the kites dip. The shy ones only show themselves under paper wings.",
    ],
  },
  {
    id: "mirabel", key: "Mirabel", name: "Mirabel the Moth-Keeper", x: 77, y: 7,
    look: L("#7a5aa8", "#ffe9c8", 6, 2, "#d8cbe8", "robe"),
    lines: [
      "Every moth on this loft is a filed constellation—wing-dust and starlight, catalogued and released.",
      "The loft lanterns run on moth-light. When the bells went silent, the moths drifted off-chart.",
      "Chart The Paper Lantern at Astrid's Telescope and our Loft Bell will finally have something to sing about.",
    ],
  },
  {
    id: "rooke", key: "Rooke", name: "Rooke the Cloud-Shepherd", x: 84, y: 8,
    look: L("#c99a4a", "#f4ecd8", 5, 1, "#8a6a3a", "coat"),
    lines: [
      "A cloud flock grazes best on thin high mist—too rich and they sour into rain by supper.",
      "I herd them with a whistle and a promise. Same as anyone keeps anything, up here.",
      "Fish off the east rail where the lantern glow pools. The Ember Mothfish bites only under its own light.",
    ],
  },
  {
    id: "clocksmith_sky", key: "Clocksmith", name: "Clocksmith Taro", x: 85, y: 48,
    look: L("#c79a2e", "#fff1c8", 5, 2, "#8a867c", "coat"),
    lines: [
      "Every Brass Clock-Wheel up here runs three seconds slow—just like Brask down in the valley.",
      "Collect 20 Star-Shards across the islands to ring the Cloud-Clock Bell.",
    ],
  },
  {
    id: "belfry_ringer", key: "Belfry Ringer", name: "Belfry Ringer Sol", x: 41, y: 34,
    look: L("#4a3678", "#d8b4ff", 4, 1, "#2a2020", "robe"),
    lines: [
      "A stray wing of Blackwood's Bell Tower floated right out above Galeharbor during finals week.",
      "Chart The Blackwood Belfry constellation to awaken our Floating Belfry Bell.",
    ],
  },
  {
    id: "sky_baker", key: "Sky Baker", name: "Cloud-Baker Pippa", x: 102, y: 25,
    look: L("#c97a2c", "#fff0d0", 4, 1, "#e8e8e8", "apron"),
    lines: [
      "At this altitude, midnight sourdough rises faster than rainclouds.",
      "Catch 6 Sky Fish to ring the Cloud Oven Bell!",
    ],
  },
  {
    id: "crane_post", key: "Crane Master", name: "Crane-Keeper Haru", x: 102, y: 47,
    look: L("#3a6ea5", "#ffe8b0", 5, 2, "#2a1820", "uniform"),
    lines: [
      "Every paper dragon escaping Paper Dragon Post circles our eastern thermals.",
      "Chart 7 Constellations at Astrid's Telescope to ring the Crane Roost Bell!",
    ],
  },
  {
    id: "nimbus_tech", key: "Nimbus Tech", name: "Nimbus Operator Kay", x: 48, y: 66,
    look: L("#5a2468", "#5ee6ff", 3, 1, "#1a1820", "coat"),
    lines: [
      "Cabinet Zero bounced one stray phosphor wave straight onto the southern rim.",
      "Bring 25 Star-Shards to chime the Nimbus Bell!",
    ],
  },
  {
    id: "sky_linnet", key: "Linnet", name: "Sky-Chef Linnet", x: 101, y: 63,
    look: L("#2f6874", "#ffefc4", 4, 2, "#2a1e18", "apron"),
    lines: [
      "Warm kelp broth boils at half atmospheric pressure up here on Saltwind Galley.",
      "Chart The Saltwind Buoy constellation to chime the Sky-Galley Bell!",
    ],
  },
  {
    id: "moon_yael", key: "Yael", name: "Bazaar-Master Yael", x: 21, y: 65,
    look: L("#522866", "#ffe39a", 5, 2, "#1d1824", "robe"),
    lines: [
      "Lost mittens and borrowed shooting stars trade briskly at midnight across Moonlit Terrace.",
      "Collect 28 Star-Shards to chime the Moonlit Bazaar Bell!",
    ],
  },
  {
    id: "rain_verasky", key: "Vera-Rain", name: "Cloud-Curator Vera", x: 96, y: 11,
    look: L("#284a68", "#dff4ff", 4, 1, "#1f2a38", "coat"),
    lines: [
      "Every unfiled April shower condenses neatly into cisterns above Paper Dragon Post.",
      "Catch 8 Sky Fish to awaken the Upper Cistern Bell!",
    ],
  },
  {
    id: "sky_soren_fox", key: "Soren-Sky", name: "Sky-Ferryman Soren", x: 66, y: 66,
    look: L("#4a2d5e", "#f6d8ff", 4, 2, "#262030", "coat"),
    lines: [
      "Purple foxgloves drift across these high cloud-channels whenever evening rain nears Hollow Pine.",
      "Chart The Foxglove Oar constellation to chime the Foxglove Isle Bell!",
    ],
  },
  {
    id: "sky_orin_chime", key: "Orin-Sky", name: "Cloud-Tuner Orin", x: 81, y: 66,
    look: L("#6b4e22", "#ffe6a6", 5, 2, "#2a241e", "robe"),
    lines: [
      "Seven tuned cedar bells answer cleanly across the southern thermals.",
      "Collect 32 Star-Shards to awaken the Hollow Chime Spire Bell!",
    ],
  },
  {
    id: "sky_lio_moon", key: "Lio-Sky", name: "Sky-Diver Lio", x: 65, y: 10,
    look: L("#285074", "#d8f4ff", 4, 2, "#182436", "coat"),
    lines: [
      "Waxed paper lanterns drift peacefully between our northern reefs.",
      "Catch 10 Sky Fish to wake the Paper Moon Sanctuary Bell!",
    ],
  },
  {
    id: "sky_mae_slt", key: "Mae-Sky", name: "Sky-Usher Mae", x: 32, y: 23,
    look: L("#364666", "#ffe8b0", 4, 2, "#1d2638", "coat"),
    lines: [
      "Salt lanterns glow gold whenever cloud-tides wash below our balcony.",
      "Chart The Salt Stage constellation to ring the Salt Lantern Cloud-Stage Bell!",
    ],
  },
  {
    id: "sky_hana_mtl", key: "Hana-Sky", name: "Sky-Stationmistress Hana", x: 88, y: 25,
    look: L("#385446", "#f4ffe8", 4, 2, "#2a2016", "coat"),
    lines: [
      "Hot oolong steam marks flag stops between cirrus ridges.",
      "Collect 36 Star-Shards to chime the Mountain Tea Cloud-Siding Bell!",
    ],
  },
  {
    id: "sky_maren_mrc", key: "Maren-Sky", name: "Cloud-Seamster Maren", x: 56, y: 31,
    look: L("#2f3e66", "#dfefff", 4, 2, "#1d2238", "robe"),
    lines: [
      "Every frayed crescent rim mends neatest high above the frost line.",
      "Catch 12 Sky Fish to awaken the Moon Repair Cloud-Loft Bell!",
    ],
  },
  {
    id: "sky_bw_yuki", key: "Yuki-Sky", name: "Bell-Keeper Yuki (Sky)", x: 72, y: 39,
    look: L("#3a2844", "#d8b4ff", 4, 2, "#221828", "coat"),
    lines: [
      "Blackwood's buried sub-snow bell rings clearest when frost drifts down through cirrus clouds.",
      "Gather 40 Star-Shards to awaken the Blackwood Cloud Belfry Bell!",
    ],
  },
  {
    id: "sky_bho_orin", key: "Orin-Sky", name: "Observer Orin (Cloud Dome)", x: 12, y: 43,
    look: L("#243462", "#7fb8ff", 5, 2, "#162040", "robe"),
    lines: [
      "Twenty minutes of deep twilight outlast any storm bank from West Terrace.",
      "Chart The Unnamed Star constellation to awaken the Blue Hour Sky Bell!",
    ],
  },
  {
    id: "sky_cal_mara", key: "Mara-Sky", name: "Bell-Keeper Mara (Cloud Spire)", x: 10, y: 25,
    look: L("#1c4a6e", "#5ce1e6", 4, 2, "#1d3852", "coat"),
    lines: [
      "Three high island chords echo down here whenever gale winds lull above Saltwick.",
      "Gather 44 Star-Shards across the upper sky to wake Calypso's Spire Bell!",
    ],
  },
  {
    id: "sky_conv_anya", key: "Anya-Sky", name: "Gardener Anya (Canopy Root)", x: 10, y: 57,
    look: L("#2f5c3e", "#ff9e5e", 5, 1, "#1e3828", "apron"),
    lines: [
      "Brass seed-vines knit right across the lower cloudbank when fed sunlight.",
      "Catch 14 Sky Fish to ring the Afterlight Canopy Bell!",
    ],
  },
  {
    id: "sky_kd_kitsu", key: "Kitsu-Sky", name: "Courier Kitsu (Sky Market)", x: 36, y: 47,
    look: L("#7a2c24", "#ffae5c", 4, 2, "#3a1814", "coat"),
    lines: [
      "Nine floating lanterns drift straight through this loft every October gale.",
      "Chart The Calypso Chord constellation to awaken Kitsu's Nine-Lantern Bell!",
    ],
  },
  {
    id: "sky_sw_jonas", key: "Jonas-Sky", name: "Clerk Jonas (Suite 7 Cloud)", x: 36, y: 63,
    look: L("#344468", "#ffe8b0", 4, 2, "#1f2a3e", "coat"),
    lines: [
      "Suite 7's upper shutter overlooks every drifting nimbus west of Galeharbor.",
      "Gather 48 Star-Shards to chime the Seven-Window Sky Bell!",
    ],
  },
  {
    id: "sky_co_tamsin", key: "Tamsin-Sky", name: "Orchardist Tamsin (Cloud Arbor)", x: 106, y: 37,
    look: L("#664828", "#ffd86b", 5, 1, "#3a2810", "apron"),
    lines: [
      "Ticking brass pears ripen cleanly whenever high trade-winds turn three seconds late.",
      "Catch 16 Sky Fish to ring the Clockwork Orchard Cloud Bell!",
    ],
  },
  {
    id: "sky_ie_mara", key: "Mara-Press", name: "Proof-Runner Mara (Press Loft)", x: 36, y: 13,
    look: L("#64281e", "#ffcf70", 4, 2, "#281a14", "coat"),
    lines: [
      "Our high-altitude matchbook press strikes phosphor maps before dusk settles.",
      "Chart The Matchbook Wren constellation to wake the Ink & Embers Bell!",
    ],
  },
  {
    id: "sky_ot_hana", key: "Hana-Orbit", name: "Hostess Hana (Cirrus Deck)", x: 60, y: 19,
    look: L("#26486e", "#bfe8ff", 5, 2, "#18243a", "coat"),
    lines: [
      "Every unanswered jasmine cup stays steaming nicely at cirrus altitude.",
      "Gather 52 Star-Shards to ring the Orbiting Teashop Bell!",
    ],
  },
  {
    id: "sky_sa_sera", key: "Sera-Archive", name: "Index Clerk Sera (Sky Dome)", x: 88, y: 37,
    look: L("#183c58", "#5ce1e6", 4, 2, "#122638", "coat"),
    lines: [
      "Even Calypso's footnotes drift up to shelf clouds when the tide drops low.",
      "Chart The Siren Index constellation to ring the Siren Archive Bell!",
    ],
  },
];

export const SKY_BELLS = [
  { id: "harbor", name: "Galeharbor Bell", island: "harbor", x: 27, y: 29, who: "kestrel", need: "5 Star-Shards", check: (st) => (st.shards || 0) >= 5, desc: "Bring 5 Star-Shards found drifting across the islands." },
  { id: "loom", name: "Cloud Loom Bell", island: "loom", x: 54, y: 14, who: "loomis", need: "3 Sky Fish", check: (st) => (st.caught || 0) >= 3, desc: "Catch 3 Sky Fish from any island's cloud-edge." },
  { id: "conservatory", name: "Conservatory Bell", island: "conservatory", x: 80, y: 22, who: "astrid", need: "3 Constellations", check: (st) => Object.keys(st.stars || {}).length >= 3, desc: "Chart 3 constellations at Astrid's Telescope." },
  { id: "spire", name: "Amber Spire Bell", island: "spire", x: 68, y: 46, who: "zephyr", need: "Spire Chime Trial", check: (st) => !!st.chimeWon, desc: "Complete Zephyr's Wind-Chime Trial at the Amber Spire." },
  { id: "sanctum", name: "Sanctum Bell", island: "aerolith", x: 29, y: 50, who: "gale", need: "12 Star-Shards", check: (st) => (st.shards || 0) >= 12, desc: "Gather 12 Star-Shards across the archipelago." },
  { id: "aurora_bell", name: "Aurora Bell", island: "terrace", x: 53, y: 50, who: "lyra_sky", need: "5 Constellations", check: (st) => Object.keys(st.stars || {}).length >= 5, desc: "Chart 5 constellations at Astrid's Telescope." },
  { id: "kiteyard", name: "Kite Yard Bell", island: "kiteyard", x: 26, y: 11, who: "sela", need: "Paper Kitefish", check: (st) => !!st.fish?.paperkite, desc: "Catch the Paper Kitefish where the kites dip, off the yard's east edge." },
  { id: "lanternloft", name: "Lantern Loft Bell", island: "lanternloft", x: 87, y: 7, who: "mirabel", need: "The Paper Lantern Charted", check: (st) => !!st.stars?.lantern, desc: "Chart The Paper Lantern constellation at Astrid's Telescope." },
  { id: "clockcloud", name: "Cloud-Clock Bell", island: "clockcloud", x: 89, y: 46, who: "clocksmith_sky", need: "20 Star-Shards", check: (st) => (st.shards || 0) >= 20, desc: "Gather 20 Star-Shards across the Skyward Isles." },
  { id: "blackwoodspire", name: "Floating Belfry Bell", island: "blackwoodspire", x: 44, y: 33, who: "belfry_ringer", need: "The Blackwood Belfry Charted", check: (st) => !!st.stars?.belfry, desc: "Chart The Blackwood Belfry constellation at Astrid's Telescope." },
  { id: "cloudbakery", name: "Cloud Oven Bell", island: "cloudbakery", x: 106, y: 24, who: "sky_baker", need: "6 Sky Fish", check: (st) => (st.caught || 0) >= 6, desc: "Catch 6 Sky Fish from any cloud edge." },
  { id: "paperairway", name: "Crane Roost Bell", island: "paperairway", x: 106, y: 46, who: "crane_post", need: "7 Constellations", check: (st) => Object.keys(st.stars || {}).length >= 7, desc: "Chart 7 constellations at Astrid's Telescope." },
  { id: "arcadecloud", name: "Nimbus Bell", island: "arcadecloud", x: 52, y: 66, who: "nimbus_tech", need: "25 Star-Shards", check: (st) => (st.shards || 0) >= 25, desc: "Gather 25 Star-Shards across the Skyward Isles." },
  { id: "saltwindnest", name: "Sky-Galley Bell", island: "saltwindnest", x: 107, y: 62, who: "sky_linnet", need: "The Saltwind Buoy Charted", check: (st) => !!st.stars?.saltwindbuoy, desc: "Chart The Saltwind Buoy constellation at Astrid's Telescope." },
  { id: "moonlitledge", name: "Moonlit Terrace Bell", island: "moonlitledge", x: 26, y: 64, who: "moon_yael", need: "28 Star-Shards", check: (st) => (st.shards || 0) >= 28, desc: "Gather 28 Star-Shards across the Skyward Isles." },
  { id: "raincistern", name: "Upper Cistern Bell", island: "raincistern", x: 101, y: 10, who: "rain_verasky", need: "8 Sky Fish", check: (st) => (st.caught || 0) >= 8, desc: "Catch 8 Sky Fish from any cloud bank." },
  { id: "foxgloveshoal", name: "Foxglove Isle Bell", island: "foxgloveshoal", x: 61, y: 65, who: "sky_soren_fox", need: "The Foxglove Oar Charted", check: (st) => !!st.stars?.foxgloveoar, desc: "Chart The Foxglove Oar constellation at Astrid's Telescope." },
  { id: "hollowchimereef", name: "Hollow Chime Cloud Bell", island: "hollowchimereef", x: 86, y: 65, who: "sky_orin_chime", need: "32 Star-Shards", check: (st) => (st.shards || 0) >= 32, desc: "Gather 32 Star-Shards across the Skyward Isles." },
  { id: "papermoonroost", name: "Paper Moon Sanctuary Bell", island: "papermoonroost", x: 60, y: 9, who: "sky_lio_moon", need: "10 Sky Fish", check: (st) => (st.caught || 0) >= 10, desc: "Catch 10 Sky Fish from any cloud ledge." },
  { id: "saltlantern_sky", name: "Salt Lantern Sky Bell", island: "saltlantern_sky", x: 36, y: 22, who: "sky_mae_slt", need: "The Salt Stage Charted", check: (st) => !!st.stars?.saltstage, desc: "Chart The Salt Stage constellation at Astrid's Telescope." },
  { id: "tealine_sky", name: "Mountain Tea Cloud Bell", island: "tealine_sky", x: 92, y: 24, who: "sky_hana_mtl", need: "36 Star-Shards", check: (st) => (st.shards || 0) >= 36, desc: "Gather 36 Star-Shards across the Skyward Isles." },
  { id: "moonrepair_sky", name: "Moon Repair Sky Bell", island: "moonrepair_sky", x: 60, y: 30, who: "sky_maren_mrc", need: "12 Sky Fish", check: (st) => (st.caught || 0) >= 12, desc: "Catch 12 Sky Fish from any cloud ledge." },
  { id: "blackwood_bell_spire", name: "Blackwood Cloud Belfry Bell", island: "blackwood_bell_spire", x: 76, y: 38, who: "sky_bw_yuki", need: "40 Star-Shards", check: (st) => (st.shards || 0) >= 40, desc: "Gather 40 Star-Shards across the Skyward Isles." },
  { id: "bluehour_sky_dome", name: "Blue Hour Cloud Bell", island: "bluehour_sky_dome", x: 16, y: 42, who: "sky_bho_orin", need: "The Unnamed Star Charted", check: (st) => !!st.stars?.unnamedstar, desc: "Chart The Unnamed Star constellation at Astrid's Telescope." },
  { id: "calypso_sky_bell", name: "Calypso Spire Cloud Bell", island: "calypso_sky_bell", x: 14, y: 24, who: "sky_cal_mara", need: "44 Star-Shards", check: (st) => (st.shards || 0) >= 44, desc: "Gather 44 Star-Shards across the Skyward Isles." },
  { id: "afterlight_sky_root", name: "Afterlight Canopy Bell", island: "afterlight_sky_root", x: 14, y: 56, who: "sky_conv_anya", need: "14 Sky Fish", check: (st) => (st.caught || 0) >= 14, desc: "Catch 14 Sky Fish from any cloud ledge." },
  { id: "kitsu_sky_market", name: "Kitsu Nine-Lantern Bell", island: "kitsu_sky_market", x: 40, y: 46, who: "sky_kd_kitsu", need: "The Calypso Chord Charted", check: (st) => !!st.stars?.calypsochord, desc: "Chart The Calypso Chord constellation at Astrid's Telescope." },
  { id: "sevenwindow_sky", name: "Seven-Window Sky Bell", island: "sevenwindow_sky", x: 40, y: 62, who: "sky_sw_jonas", need: "48 Star-Shards", check: (st) => (st.shards || 0) >= 48, desc: "Gather 48 Star-Shards across the Skyward Isles." },
  { id: "clockorchard_sky", name: "Clockwork Orchard Bell", island: "clockorchard_sky", x: 110, y: 36, who: "sky_co_tamsin", need: "16 Sky Fish", check: (st) => (st.caught || 0) >= 16, desc: "Catch 16 Sky Fish from any cloud ledge." },
  { id: "inkembers_sky", name: "Ink & Embers Bell", island: "inkembers_sky", x: 40, y: 12, who: "sky_ie_mara", need: "The Matchbook Wren Charted", check: (st) => !!st.stars?.matchbookwren, desc: "Chart The Matchbook Wren constellation at Astrid's Telescope." },
  { id: "orbittea_sky", name: "Orbiting Teashop Bell", island: "orbittea_sky", x: 64, y: 18, who: "sky_ot_hana", need: "52 Star-Shards", check: (st) => (st.shards || 0) >= 52, desc: "Gather 52 Star-Shards across the Skyward Isles." },
  { id: "sirenarchive_sky", name: "Siren Archive Sky Bell", island: "sirenarchive_sky", x: 92, y: 36, who: "sky_sa_sera", need: "The Siren Index Charted", check: (st) => !!st.stars?.sirenindex, desc: "Chart The Siren Index constellation at Astrid's Telescope." },
];

export const SKY_FISH = [
  ["cloudminnow", "Cloud Minnow", 6, 0.44],
  ["cumulusray", "Cumulus Ray", 14, 0.30],
  ["starlighteel", "Starlight Eel", 18, 0.24],
  ["thundercarp", "Thunder Carp", 24, 0.18],
  ["cometkoi", "Comet Koi", 34, 0.12],
  ["auroradragonet", "Aurora Dragonet", 48, 0.08],
  ["windgull", "Nimbus Gullfish", 28, 0.16],
  ["zephyrmanta", "Zephyr Manta", 54, 0.06],
  ["gale_swallow", "Gale Swallowfish", 36, 0.14],
  ["nimbus_pike", "Nimbus Pike", 44, 0.10],
  ["astral_ray", "Astral Ray", 62, 0.06],
  ["celestial_whale", "Cloud Leviathan", 76, 0.04],
  ["paperkite", "Paper Kitefish", 40, 0.10],
  ["embermoth", "Ember Mothfish", 46, 0.08],
  ["biscuit_cloud", "Eight-Legged Cloud-Hound", 68, 0.05],
  ["galefox", "Gale-Tail Foxfish", 74, 0.04],
  ["solar_moth", "Solaris Mothfish", 84, 0.03],
  ["horizon_marlin", "Horizon Star-Marlin", 98, 0.02],
  ["clockfish", "Brass-Gear Cloud-Fish", 52, 0.08],
  ["belfry_moth", "Belfry Gargoyle Moth", 66, 0.05],
  ["velvet_cometfish", "Velvet Comet-Trout", 78, 0.04],
  ["thimble_minnow", "Silver Thimble Minnow", 44, 0.11],
  ["yeast_minnow", "2 A.M. Cloud Minnow", 48, 0.10],
  ["vellum_ray", "Origami Vellum-Ray", 64, 0.06],
  ["neon_darter", "Phosphor Sky-Darter", 72, 0.05],
  ["curtain_eel", "Stage-Silk Cloud-Eel", 86, 0.03],
  ["nomad_kitefish", "Freeway Cloud-Glider", 92, 0.03],
  ["hoa_swallow", "Cul-de-Sac Sky-Swallow", 60, 0.07],
  ["saltwind_gull", "Saltwind Broth-Gull", 58, 0.07],
  ["moonlit_mothray", "Bazaar Moon-Moth Ray", 70, 0.05],
  ["cistern_minnow", "Silver Drizzle Minnow", 46, 0.11],
  ["brasswing_dart", "Clockwork Brasswing Darter", 80, 0.04],
  ["siren_cloudray", "Boardwalk Siren-Ray", 88, 0.03],
  ["hinge_pike", "Second-Hinge Storm Pike", 96, 0.02],
  ["foxglove_skyfish", "Foxglove Lavender Glider", 66, 0.06],
  ["chime_cloudtrout", "Bronze-Bell Cloud Trout", 74, 0.05],
  ["papermoon_darter", "Crescent Vellum Darter", 84, 0.04],
  ["garden89_moth", "89.3 FM Sphinx-Mothfish", 90, 0.03],
  ["smiler_sky_eel", "Floor 4.B Cloud-Eel", 98, 0.02],
  ["corbenic_skyray", "Three-Moons Sky Manta", 112, 0.02],
  ["saltstage_minnow", "Salt-Footlight Minnow", 62, 0.07],
  ["tealine_glider", "Oolong Cloud-Glider", 74, 0.05],
  ["moonneedle_ray", "Silver Thimble Ray", 86, 0.04],
  ["sashavelvette_koi", "Velvet Annex Sky-Koi", 94, 0.03],
  ["twelvebell_skychar", "Twelve-Bell Cirrus Char", 106, 0.02],
  ["solstice_skywhale", "Solstice Crown Whale", 128, 0.02],
  ["waitinglake_cloudswallow", "Waiting-Pond Sky Swallow", 92, 0.04],
  ["bluehour_meteorchar", "Blue-Hour Meteor Char", 108, 0.03],
  ["smalldoors_cloudbeetle", "Peony-Wing Cloud Darter", 114, 0.03],
  ["postcat_nimbustrout", "Chimney-Bell Nimbus Trout", 124, 0.02],
  ["calypso_chordray", "Tidal-Chord Sky Ray", 132, 0.03],
  ["drownedchoir_skyminnow", "Blue-Glass Cloud Minnow", 118, 0.04],
  ["afterlight_brasseel", "Brass-Seed Cirrus Eel", 140, 0.02],
  ["kitsu_ninetail_koi", "Nine-Lantern Cloud Koi", 150, 0.02],
  ["sleepingboat_gullfish", "Dawn-Sail Sky Swallow", 126, 0.03],
  ["stationery_paperkite", "Cobalt-Envelope Kitefish", 136, 0.02],
  ["sevenwindow_cloud_eel", "Suite 7 Cloud Eel", 132, 0.03],
  ["orchard_brass_moth", "Brass-Pear Cloud Mothfish", 138, 0.03],
  ["matchbook_ember_darter", "Matchbook Ember Darter", 144, 0.02],
  ["cirrus_jasmine_ray", "Cirrus Jasmine Ray", 150, 0.02],
  ["siren_index_pike", "Sea-Glass Index Pike", 158, 0.02],
  ["amber_teacup_swallow", "Teacup Fox Swallowfish", 142, 0.03],
];

export const CONSTELLATIONS = [
  { id: "ninetail", name: "The Nine-Tail", pts: [[0, -56], [-18, -28], [16, -24], [-30, 8], [0, 12], [32, 6], [-20, 44], [20, 46]] },
  { id: "lantern", name: "The Paper Lantern", pts: [[0, -54], [-22, -26], [22, -26], [-26, 12], [26, 12], [0, 46]] },
  { id: "train", name: "The Sleeper Train", pts: [[-54, 10], [-28, 10], [-28, -16], [0, -16], [0, 10], [28, 10], [52, -10]] },
  { id: "glasscat", name: "The Glass Cat", pts: [[-24, -44], [-10, -22], [10, -22], [24, -44], [20, 10], [0, 38], [-20, 10]] },
  { id: "kettle", name: "The Tea Kettle", pts: [[-34, -8], [-16, -28], [16, -28], [34, -6], [22, 26], [-22, 26]] },
  { id: "compass", name: "The Sky Compass", pts: [[0, -56], [14, -14], [56, 0], [14, 14], [0, 56], [-14, 14], [-56, 0], [-14, -14]] },
  { id: "windmills", name: "The Cloud Mill", pts: [[0, -48], [14, -14], [48, 0], [14, 14], [0, 48], [-14, 14], [-48, 0], [-14, -14]] },
  { id: "foxcrown", name: "The Nine-Tail Crown", pts: [[-42, 20], [-28, -28], [0, -10], [28, -28], [42, 20]] },
  { id: "meridian", name: "The Meridian", pts: [[0, -54], [0, 54], [-36, 0], [36, 0], [-24, -24], [24, 24]] },
  { id: "hourglass", name: "The Hourglass", pts: [[-32, -44], [32, -44], [0, 0], [-32, 44], [32, 44]] },
  { id: "biscuit", name: "The Eight-Legged Hound", pts: [[-36, 12], [-20, -16], [18, -16], [36, 12], [-28, 38], [-12, 38], [12, 38], [28, 38]] },
  { id: "sovereign", name: "The Elysian Schooner", pts: [[0, -52], [24, -18], [-24, -18], [-38, 18], [38, 18], [0, 34]] },
  { id: "belfry", name: "The Blackwood Belfry", pts: [[0, -56], [-20, -18], [20, -18], [-24, 28], [24, 28], [0, 12]] },
  { id: "velvetcomet", name: "The Velvet Comet", pts: [[-48, -22], [-18, -10], [12, 0], [42, 18], [16, -24], [38, -6]] },
  { id: "bakeryloaf", name: "The 2:00 A.M. Crescent", pts: [[-36, 12], [-18, -24], [18, -24], [36, 12], [0, 32]] },
  { id: "origamidragon", name: "The Paper Dragon", pts: [[-52, 0], [-18, -28], [0, -6], [24, -32], [52, 0], [0, 34]] },
  { id: "cabinetzero", name: "Cabinet Zero", pts: [[-22, -44], [22, -44], [22, 44], [-22, 44], [0, -10]] },
  { id: "saltwindbuoy", name: "The Saltwind Buoy", pts: [[0, -52], [-20, -14], [20, -14], [0, 18], [-32, 36], [32, 36]] },
  { id: "moonlitscales", name: "Moonlit Scales", pts: [[0, -44], [0, 28], [-38, -16], [38, -16], [-38, 12], [38, 12]] },
  { id: "brasswingbird", name: "The Brasswing", pts: [[-54, -18], [-22, -4], [0, -34], [22, -4], [54, -18], [0, 36]] },
  { id: "foxgloveoar", name: "The Foxglove Oar", pts: [[-48, -14], [-18, 0], [18, 0], [48, 14], [12, -28], [-12, 28]] },
  { id: "hollowbell_star", name: "The Ridge Chime", pts: [[0, -54], [-22, -16], [22, -16], [-30, 22], [30, 22], [0, 42]] },
  { id: "spiralcrown", name: "The Infinite Spiral", pts: [[0, -50], [26, -30], [20, 6], [-18, 22], [-34, -12], [0, 46]] },
  { id: "saltstage", name: "The Salt Stage", pts: [[-44, 18], [-22, -24], [0, -8], [22, -24], [44, 18], [0, 34]] },
  { id: "kettlepass", name: "The Kettle Switchback", pts: [[-50, -14], [-20, 12], [10, -14], [40, 12], [16, 34]] },
  { id: "moonthimble", name: "The Silver Thimble", pts: [[-18, -42], [18, -42], [26, 22], [-26, 22], [0, 44]] },
  { id: "unnamedstar", name: "The Unnamed Star", pts: [[0, -52], [18, -16], [50, 0], [18, 16], [0, 52], [-18, 16], [-50, 0], [-18, -16]] },
  { id: "snowbell_star", name: "The Sub-Snow Bell", pts: [[-22, 22], [-12, -26], [12, -26], [22, 22], [0, 42]] },
  { id: "calypsochord", name: "The Calypso Chord", pts: [[0, -50], [-28, -12], [0, 6], [28, -12], [0, 48]] },
  { id: "afterlighttree", name: "The Afterlight Root-Tree", pts: [[0, 50], [0, 0], [-36, -24], [36, -24], [0, -52]] },
  { id: "ninecouriers", name: "The Nine Lanterns", pts: [[-44, -20], [-22, 10], [0, -28], [22, 10], [44, -20], [0, 42]] },
  { id: "matchbookwren", name: "The Matchbook Wren", pts: [[-42, 12], [-18, -24], [0, -6], [22, -28], [44, 10], [0, 32]] },
  { id: "sirenindex", name: "The Siren Index", pts: [[-24, -44], [24, -44], [24, 44], [-24, 44], [0, 0]] },
  { id: "cirruspot", name: "The Cirrus Teapot", pts: [[-36, 0], [-14, -30], [16, -30], [36, 0], [18, 28], [-18, 28]] },
  { id: "amberparasol_star", name: "The Amber Parasol", pts: [[0, -52], [-40, -14], [40, -14], [0, -14], [0, 46]] },
];

export const SKY_GOODS = [
  { id: "hat:stargazer", kind: "hat", key: "stargazer", name: "Stargazer's veil", desc: "Woven from midnight silk and star-thread.", shards: 4, mon: 60 },
  { id: "hat:cloudwalker", kind: "hat", key: "cloudwalker", name: "Cloudwalker's plume", desc: "Light as updrafts.", shards: 6, mon: 90 },
  { id: "hat:skycaptain", kind: "hat", key: "skycaptain", name: "Sky Captain's cap", desc: "Tailored for high-altitude helmsmen.", shards: 7, mon: 110 },
  { id: "furn:cloudbed", kind: "furn", key: "cloudbed", name: "Cloud-down Futon", desc: "For your house downstairs.", shards: 3, mon: 45 },
  { id: "furn:starlamp", kind: "furn", key: "starlamp", name: "Starlight Lantern", desc: "Hums softly at night.", shards: 4, mon: 65 },
  { id: "furn:orrery", kind: "furn", key: "orrery", name: "Brass Orrery", desc: "Miniature spinning sky-chart.", shards: 8, mon: 120 },
  { id: "furn:starorrery", kind: "furn", key: "starorrery", name: "Star-Heart Orrery", desc: "Tracks all ten constellations.", shards: 10, mon: 150 },
  { id: "furn:celestialglobe", kind: "furn", key: "celestialglobe", name: "Celestial Orrery Globe", desc: "Maps every skyward archipelago.", shards: 9, mon: 140 },
  { id: "furn:handrail", kind: "furn", key: "handrail", name: "Brass Handrail", desc: "Polished gale-deck rail.", shards: 5, mon: 75 },
  { id: "tonic:updraft", kind: "tonic", key: "updraft", name: "Updraft Tonic", desc: "+15% speed in the Skyward Isles.", shards: 3, mon: 30 },
];

export function ensureSky(s) {
  const sk = (s.sky ||= {});
  sk.shards ??= 0;
  sk.totalShards ??= 0;
  sk.picked ??= {};
  sk.bells ??= {};
  sk.stars ??= {};
  sk.fish ??= {};
  sk.caught ??= 0;
  sk.chimeWon ??= 0;
  sk.aurora ??= 0;
  sk.tonic ??= 0;
  sk.day ??= "";
  const today = new Date().toDateString();
  if (sk.day !== today) {
    sk.day = today;
    sk.picked = {};
  }
  return sk;
}

export function buildSkyMap() {
  const g = new Uint8Array(SW * SH).fill(STILE.sky);
  const solid = new Uint8Array(SW * SH).fill(1);
  const put = (x, y, v) => {
    if (x >= 0 && y >= 0 && x < SW && y < SH) {
      g[y * SW + x] = v;
      solid[y * SW + x] = v === STILE.sky || v === STILE.tree ? 1 : 0;
    }
  };

  for (const isl of SKY_ISLANDS) {
    for (let y = isl.cy - isl.ry - 2; y <= isl.cy + isl.ry + 2; y++) {
      for (let x = isl.cx - isl.rx - 2; x <= isl.cx + isl.rx + 2; x++) {
        const a = Math.atan2(y - isl.cy, x - isl.cx);
        const wobble = 1 + Math.sin(a * 4 + isl.cx) * 0.08 + Math.cos(a * 3 + isl.cy) * 0.06;
        const d = ((x - isl.cx) / isl.rx) ** 2 + ((y - isl.cy) / isl.ry) ** 2;
        if (d <= wobble) {
          const isPlaza = ((x - isl.cx) / (isl.rx * 0.45)) ** 2 + ((y - isl.cy) / (isl.ry * 0.45)) ** 2 <= 1;
          const isAccent = !isPlaza && ((x * 7 + y * 13) % 11 === 0);
          put(x, y, isPlaza ? STILE.plaza : isAccent ? isl.accent : isl.base);
        }
      }
    }
  }

  const bridge = ([ax, ay], [bx, by]) => {
    let x = ax, y = ay;
    const stamp = (px, py) => {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const tx = px + dx, ty = py + dy;
        if (tx >= 0 && ty >= 0 && tx < SW && ty < SH && g[ty * SW + tx] === STILE.sky) {
          put(tx, ty, STILE.bridge);
        }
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
  bridge([17, 23], [14, 14]);
  bridge([74, 16], [78, 10]);
  bridge([74, 48], [78, 48]);
  bridge([34, 32], [36, 33]);
  bridge([85, 24], [94, 24]);
  bridge([92, 48], [94, 46]);
  bridge([41, 56], [41, 65]);
  bridge([105, 48], [105, 62]);
  bridge([22, 52], [22, 58]);
  bridge([29, 65], [39, 65]);
  bridge([85, 8], [89, 10]);
  bridge([98, 15], [98, 18]);
  bridge([55, 65], [60, 65]);
  bridge([72, 65], [76, 65]);
  bridge([81, 53], [81, 59]);
  bridge([71, 8], [75, 8]);
  bridge([54, 13], [59, 11]);
  bridge([26, 26], [30, 23]);
  bridge([80, 24], [84, 24]);
  bridge([50, 19], [54, 27]);
  bridge([66, 42], [72, 38]);
  bridge([18, 35], [12, 42]);
  bridge([22, 32], [10, 24]);
  bridge([21, 64], [10, 56]);
  bridge([24, 52], [36, 46]);
  bridge([21, 64], [36, 62]);
  bridge([102, 46], [106, 36]);
  bridge([48, 15], [36, 12]);
  bridge([74, 24], [60, 18]);
  bridge([85, 48], [88, 36]);

  // Dock pier on west edge of Galeharbor
  for (let x = SKY_DOCK[0] - 2; x <= SKY_DOCK[0] + 4; x++) {
    for (let y = SKY_DOCK[1] - 1; y <= SKY_DOCK[1] + 1; y++) {
      put(x, y, STILE.bridge);
    }
  }

  // Reserve buildings, NPCs, bells, dock, spawn
  const keep = new Uint8Array(SW * SH);
  const reserve = (cx, cy, r = 2) => {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (x >= 0 && y >= 0 && x < SW && y < SH) keep[y * SW + x] = 1;
      }
    }
  };
  reserve(SKY_SPAWN[0], SKY_SPAWN[1], 3);
  reserve(SKY_DOCK[0], SKY_DOCK[1], 3);
  for (const n of SKY_NPCS) reserve(n.x, n.y, 2);
  for (const bell of SKY_BELLS) reserve(bell.x, bell.y, 2);
  for (const b of SKY_BUILDINGS) {
    for (let y = b.y - 1; y <= b.y + b.h + 1; y++) {
      for (let x = b.x - 1; x <= b.x + b.w; x++) {
        if (x >= 0 && y >= 0 && x < SW && y < SH) keep[y * SW + x] = 1;
      }
    }
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        solid[y * SW + x] = 1;
      }
    }
  }

  // Scatter decorative cloud-trees on island rims
  let seed = 4219;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const shards = [];
  for (let y = 2; y < SH - 2; y++) {
    for (let x = 2; x < SW - 2; x++) {
      const i = y * SW + x;
      const v = g[i];
      if (v === STILE.sky || v === STILE.bridge || v === STILE.plaza || keep[i] || solid[i]) continue;
      const q = rnd();
      if (q < 0.08 && !keep[i]) {
        put(x, y, STILE.tree);
      } else if (q > 0.91 && shards.length < 32 && !shards.some((s) => Math.hypot(s.x - x, s.y - y) < 5)) {
        shards.push({ id: shards.length, x, y });
      }
    }
  }

  return { g, solid, shards };
}
