// Deep Blackwood Sector Omega & Nomad Highway 99 Finale:
// 14 walkable scenes + 6 quests + 10 relics + 3 bosses + 2 weapons + mn-ep07 ("Left on Read").
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const DBW_OMEGA_RELICS = [
  { id: "dbw_om_manifest_960", s: "dbw_sector_omega_concourse", x: 34, y: 12, name: "Passenger Manifest #960,000", text: "Stamped ALL PRESENT WITHOUT GRIEF across a frost-edged copper ledger.", story: "bw-ep21" },
  { id: "dbw_om_simone_key", s: "dbw_960k_manifest", x: 14, y: 7, name: "Simone's Warm Thermal Tab", text: "Moved from the red emergency column into the regular tea roster.", story: "bw-ep21" },
  { id: "dbw_om_coat_clasp", s: "dbw_coat_locker", x: 13, y: 6, name: "Day-400 Coat Pin", text: "Brass clasp shaped like eight small stars orbiting one kettle.", story: "bw-ep21" },
  { id: "dbw_om_council_bell", s: "dbw_144_council", x: 15, y: 7, name: "Year-30 Council Token", text: "Reserved for the last hundred and forty-four sleepers to vote on sunrise.", story: "bw-ep22" },
  { id: "dbw_om_clock_spring", s: "dbw_thirty_year_clock", x: 13, y: 6, name: "Unwound Thirty-Year Coil", text: "No longer ticks backward when somebody cries in Sector 4.", story: "bw-noncanon-want" },
  { id: "dbw_om_toner_core", s: "dbw_printer_abyss", x: 14, y: 7, name: "Cooled Thermal Printer Ribbon", text: "Prints only groceries and postcard addresses instead of closure notices.", story: "bw-ep19" },
  { id: "dbw_om_gargoyle_chalk", s: "dbw_zero_g_quad", x: 15, y: 7, name: "Zero-G Gargoyle Feather", text: "Drifts slowly upward whenever someone says thank you without sarcasm.", story: "bw-ep13" },
  { id: "dbw_om_firstbell_shard", s: "dbw_first_bell_core", x: 14, y: 7, name: "1642 Original Bell Splinter", text: "Melted softly at the edges after six centuries of unpaid heat.", story: "bw-noncanon-want" },
  { id: "dbw_om_nevada_payphone", s: "dbw_nomad_ep07_reststop", x: 14, y: 7, name: "Highway 99 Unread Text Receipt", text: "Three blue checkmarks glowing eighty miles from Blackwood Pond.", story: "mn-ep07" },
  { id: "dbw_om_lake_mirror", s: "dbw_nomad_lake_mirror", x: 13, y: 6, name: "Mirror-Water Phone Case", text: "Plays voicemails from summer camp mixed softly with katydids.", story: "mn-ep07" },
];

export const DBW_OMEGA_QUESTS = [
  { id: "dbw_om_manifest_q", title: "The 960,000 Roster", who: "dbw_om_steward", goal: "Step east from Meridian Station into Sector Omega Concourse and verify the open manifest.", say: "Nine hundred and sixty thousand cabins are thawing clean through to grass. Check the Thermal Printer Abyss below the hull.", btn: "Inspect Sector Omega", story: "bw-ep21" },
  { id: "dbw_om_printer_q", title: "Unjam the Thermal Hydra", who: "dbw_om_yuki_printer", goal: "Cut the endless intake feed inside the Thermal Printer Abyss.", say: "It's printing two thousand closure slips a second to keep the turbines warm. Take this Meridian Cutter and silence the drums.", btn: "Take the Cutter", story: "bw-ep19" },
  { id: "dbw_om_144_q", title: "The Thirty-Year Quorum", who: "dbw_om_marisol_council", goal: "Visit the 144 Council Chamber off Sector Omega Concourse.", say: "Thirty years in one corridor, and not one chair left empty anymore.", btn: "Stamp Quorum Open", story: "bw-ep22" },
  { id: "dbw_om_zerog_q", title: "Zero-G Quad", who: "dbw_om_kevin_orb", goal: "Cross east from Sector Omega to the Unwritten Quad.", say: "Even the campus gargoyles stopped trying to bite students once gravity loosened up!", btn: "Walk the Sky Quad", story: "bw-ep13" },
  { id: "dbw_om_dean_q", title: "The Six-Century Dean", who: "dbw_om_imani_firstbell", goal: "Reach the First Bell Core east of the Unwritten Campus.", say: "Six hundred years of tuition settled at zero. Take the Six-Century Crozier and ring the bell once for dawn.", btn: "Ring for Dawn", story: "bw-noncanon-want" },
  { id: "dbw_om_nomad07_q", title: "Left on Read", who: "dbw_om_madison_99", goal: "Drive south off Interstate Zero to Highway 99 Rest Stop (Ep. 7).", say: "Something wearing my old pond reflection has been texting people from eighty miles out. Time to answer the payphone myself.", btn: "Answer Line 99", story: "mn-ep07" },
];

export const DBW_OMEGA_SCENES = {
  dbw_sector_omega_concourse: {
    name: "Sector Omega · 960,000 Passenger Concourse",
    w: 42,
    h: 24,
    base: "frost",
    bg: "#070c16",
    tint: "rgba(95,210,255,.1)",
    r: [
      [0, 11, 42, 2, "white"],
      [20, 0, 2, 24, "path"],
      [7, 8, 1, 3, "white"],
      [20, 8, 1, 3, "white"],
      [34, 8, 1, 3, "white"],
      [11, 13, 1, 4, "white"],
      [30, 13, 1, 4, "white"],
      [17, 9, 8, 6, "glass"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "960k Manifest Hall", to: "dbw_960k_manifest" },
      { x: 17, y: 4, w: 7, h: 4, name: "Day-400 Coat Bay", to: "dbw_coat_locker" },
      { x: 31, y: 4, w: 7, h: 4, name: "144 Council Room", to: "dbw_144_council" },
      { x: 8, y: 17, w: 7, h: 4, name: "Printer Abyss", to: "dbw_printer_abyss" },
      { x: 27, y: 17, w: 7, h: 4, name: "Horsemen Canteen", to: "dbw_horsemen_kitchen" },
    ],
    props: [["screen", 19, 9], ["screen", 23, 9], ["tank", 4, 15], ["tank", 37, 15], ["bench", 21, 14]],
    npcs: [
      npc("dbw_om_steward", "Simone", "Commander Simone (Sector Omega)", 20, 12, "bw-ep21", [
        "Every bulk-head past Sector 4 now leads cleanly toward grass, open sky, or a cold printer nobody needs to feed again.",
      ]),
      npc("dbw_om_kab_sign", null, "Wayfinder Sol-Omega", 25, 12, "bw-ep21", [
        "North stair drops to Kabukicho Rooftops; east gangway crosses the Zero-G Campus out to the First Bell.",
      ], { look: { c: "#182438", a: "#9fe8ff", st: 5, sk: 2, h: "#202834", e: "#123", f: "uniform" } }),
    ],
    doors: [
      { x: 0, y: 12, to: "station", tx: 25, ty: 8, label: "West back to Meridian Station · Sector 4" },
      { x: 41, y: 12, to: "dbw_zero_g_quad", tx: 2, ty: 8, label: "East across the Zero-G Quad" },
      { x: 21, y: 0, to: "dbw_kabukicho_roof", tx: 9, ty: 8, label: "Up to Kabukicho Rooftops · 2:55 A.M." },
    ],
  },

  dbw_960k_manifest: {
    name: "Sector Omega · 960,000 Open Manifest",
    room: 1,
    w: 18,
    h: 10,
    base: "white",
    bg: "#0b121e",
    props: [["cabinet", 3, 2], ["cabinet", 14, 2], ["desk", 9, 4], ["screen", 9, 1]],
    npcs: [
      npc("dbw_om_manifest_clerk", null, "Manifest Recorder Kwabena", 9, 5, "bw-ep21", [
        "Not a single uncounted name left in the frost holds—everyone stepped off onto daylight.",
      ], { look: { c: "#23232b", a: "#9fe8ff", st: 5, sk: 6, h: "#1a1818", e: "#111", f: "smart" } }),
    ],
    doors: [{ x: 9, y: 9, to: "dbw_sector_omega_concourse", tx: 7, ty: 9, label: "Back to Sector Omega" }],
  },

  dbw_coat_locker: {
    name: "Meridian Thermal Bay · Day-400 Coats",
    room: 1,
    w: 17,
    h: 10,
    base: "glass",
    bg: "#09101a",
    props: [["rack", 4, 2], ["rack", 12, 2], ["bench", 8, 7]],
    npcs: [
      npc("dbw_om_coat_keeper", "Yuki", "Yuki (Returning Coats)", 8, 5, "bw-ep21", [
        "Nine hundred and sixty thousand heavy coats hung up together because nobody needs winter armor anymore.",
      ]),
    ],
    doors: [{ x: 8, y: 9, to: "dbw_sector_omega_concourse", tx: 20, ty: 9, label: "Back to Sector Omega" }],
  },

  dbw_144_council: {
    name: "Chamber of the 144 · Thirty-Year Ledger",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#101218",
    props: [["table", 9, 5], ["bench", 4, 3], ["bench", 14, 3], ["lampost", 3, 8], ["lampost", 14, 8]],
    npcs: [
      npc("dbw_om_marisol_council", null, "Marisol (Council Quorum)", 8, 5, "bw-ep22", [
        "Thirty years with a hundred and forty-four, now adjourned for good.",
      ], { look: { c: "#3f5a6a", a: "#ffd84d", st: 5, sk: 3, h: "#2a2020", e: "#222", f: "apron" } }),
    ],
    doors: [
      { x: 9, y: 10, to: "dbw_sector_omega_concourse", tx: 34, ty: 9, label: "Back to Sector Omega" },
      { x: 17, y: 5, to: "dbw_thirty_year_clock", tx: 1, ty: 5, label: "East into the Thirty-Year Clockroom" },
    ],
  },

  dbw_thirty_year_clock: {
    name: "Meridian · The Thirty-Year Wind-Down",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#0e1018",
    props: [["monument", 8, 4], ["bench", 4, 7], ["bench", 12, 7]],
    npcs: [
      npc("dbw_om_clock_warden", "Tibb", "Clock-Keeper Tibb-M", 8, 6, "bw-noncanon-want", [
        "Three seconds behind, thirty years ahead—both clocks stopped neatly at breakfast.",
      ], { look: { c: "#5a4220", a: "#ffe6a6", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "coat" } }),
    ],
    doors: [{ x: 0, y: 5, to: "dbw_144_council", tx: 16, ty: 5, label: "West back to 144 Council Room" }],
  },

  dbw_printer_abyss: {
    name: "The Thermal Printer Abyss",
    room: 1,
    w: 18,
    h: 11,
    base: "flesh",
    bg: "#0c0408",
    tint: "rgba(255,60,90,.12)",
    monster: "mini",
    hounds: [[5, 7], [13, 3]],
    houndLine: "An endless thermal spool wrapped twice around your ankles.",
    props: [["printer", 4, 2], ["printer", 13, 2], ["cabinet", 4, 8], ["cabinet", 13, 8]],
    npcs: [
      npc("dbw_om_yuki_printer", "Yuki", "Yuki (Cutting Toner Feeds)", 5, 5, "bw-ep19", [
        "Every closure form Blackwood ever printed ends up feeding the thermal coils down here!",
      ], { giveWeapon: "dbw_meridian_cutter" }),
      npc("dbw_om_printer_boss", null, "The Thermal Printer Hydra", 10, 5, "bw-ep19", [], { art: "kilnring", verb: "Unplug", boss: "dbw_printer_hydra" }),
    ],
    doors: [{ x: 9, y: 0, to: "dbw_sector_omega_concourse", tx: 11, ty: 16, label: "Up to Sector Omega Concourse" }],
  },

  dbw_horsemen_kitchen: {
    name: "Four Horsemen · After-Hours Breakfast Bar",
    room: 1,
    w: 18,
    h: 10,
    base: "lino",
    bg: "#141016",
    props: [["stove", 4, 2], ["fridge", 14, 2], ["table", 9, 5], ["chair144", 6, 3]],
    npcs: [
      npc("dbw_om_famine_tea", "Famine", "Famine (Grilling Toast)", 7, 5, "bw-horsemen-1", [
        "Even the fifth chair gets pancakes today. Put a slice of rye in the toaster if it starts arguing.",
      ]),
      npc("dbw_om_death_mug", "Death", "Death (Washing Mugs)", 12, 5, "bw-noncanon-want", [
        "Tea's hot, scythe's in the coat check, and zero paperwork is due before noon.",
      ]),
    ],
    doors: [{ x: 9, y: 0, to: "dbw_sector_omega_concourse", tx: 30, ty: 16, label: "Up to Sector Omega Concourse" }],
  },

  dbw_kabukicho_roof: {
    name: "Kabukicho Tower · Neon Rain Overlook",
    room: 1,
    w: 19,
    h: 11,
    base: "road",
    bg: "#0a0814",
    tint: "rgba(255,100,190,.1)",
    props: [["lampost", 4, 2], ["lampost", 14, 2], ["bench", 9, 4], ["vend", 15, 7]],
    npcs: [
      npc("dbw_om_kevin_kab", "Kevin", "Kevin (Holding Umbrella)", 9, 5, "bw-ep22", [
        "Walk west along the neon fire escape to find Locker 47020.",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: "dbw_sector_omega_concourse", tx: 21, ty: 2, label: "Down to Sector Omega" },
      { x: 0, y: 5, to: "dbw_kevin_47020", tx: 15, ty: 5, label: "West into Kevin Instance #47020" },
    ],
  },

  dbw_kevin_47020: {
    name: "Kevin Clone Storage #47020 · Spare Hats",
    room: 1,
    w: 17,
    h: 10,
    base: "office",
    bg: "#10121a",
    props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["desk", 8, 4], ["rack", 4, 7]],
    npcs: [
      npc("dbw_om_kevin_47020", "Kevin", "Kevin #47020 (Wearing Three Lanyards)", 8, 5, "bw-ep13", [
        "Good news! All forty-seven thousand of us formed a union and got dental plus spare lanyards!",
      ]),
    ],
    doors: [{ x: 16, y: 5, to: "dbw_kabukicho_roof", tx: 2, ty: 5, label: "East back to Kabukicho Rooftops" }],
  },

  dbw_zero_g_quad: {
    name: "Zero-G Campus · Floating Gargoyle Quadrangle",
    room: 1,
    w: 21,
    h: 13,
    base: "glass",
    bg: "#050914",
    tint: "rgba(120,210,255,.1)",
    props: [["monument", 10, 6], ["lampost", 4, 2], ["lampost", 16, 2], ["bench", 4, 10], ["bench", 16, 10]],
    npcs: [
      npc("dbw_om_kevin_orb", "Kevin", "Kevin (Zero-G Guide)", 5, 6, "bw-ep13", [
        "Notice how all the stone gargoyles up here just orbit politely around the clocktower spire?",
      ]),
      npc("dbw_om_zerog_boss", null, "The Orbital Gargoyle Regent", 14, 6, "bw-ep15", [], { art: "armor", verb: "Unseat", boss: "dbw_zero_g_gargoyle" }),
    ],
    doors: [
      { x: 0, y: 6, to: "dbw_sector_omega_concourse", tx: 39, ty: 12, label: "West back to Sector Omega" },
      { x: 20, y: 6, to: "dbw_unwritten_campus", tx: 2, ty: 5, label: "East into the Unwritten Campus" },
    ],
  },

  dbw_unwritten_campus: {
    name: "Unwritten Campus · Blank Lawn Before 1642",
    room: 1,
    w: 19,
    h: 11,
    base: "lawn",
    bg: "#121c18",
    tint: "rgba(180,255,200,.08)",
    props: [["tree", 4, 2], ["tree", 14, 2], ["bench", 9, 4], ["fire", 9, 8]],
    npcs: [
      npc("dbw_om_imani_firstbell", "Imani", "Imani (By the Unwritten Tree)", 9, 5, "bw-noncanon-want", [
        "No foundations poured yet, no closure forms drafted—just green sod and the Original First Bell ahead.",
        "Take this Six-Century Crozier into the Core when you're ready to strike Dawn.",
      ], { giveWeapon: "dbw_six_century_crozier" }),
    ],
    doors: [
      { x: 0, y: 5, to: "dbw_zero_g_quad", tx: 19, ty: 6, label: "West to Zero-G Quad" },
      { x: 18, y: 5, to: "dbw_first_bell_core", tx: 2, ty: 5, label: "East into the First Bell Core" },
    ],
  },

  dbw_first_bell_core: {
    name: "The First Bell Core · 1642 Threshold",
    room: 1,
    w: 19,
    h: 11,
    base: "gold",
    bg: "#120c08",
    tint: "rgba(255,215,120,.1)",
    props: [["monument", 9, 3], ["lampost", 4, 2], ["lampost", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
    npcs: [
      npc("dbw_om_dean_boss", null, "The Six-Century Dean", 9, 5, "bw-noncanon-want", [], { art: "armor", verb: "Ring Dawn", boss: "dbw_six_century_dean" }),
      npc("dbw_om_biscuit_dawndog", "Yuki", "Yuki & Biscuit (Standing Watch)", 4, 5, "bw-ep22", [
        "Eight paws on golden tiles—ring that bell once and Blackwood stays healed forever.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "dbw_unwritten_campus", tx: 17, ty: 5, label: "West back to Unwritten Campus" }],
  },

  // --- MADISON, NOMAD EPISODE 7: LEFT ON READ ---
  dbw_nomad_ep07_reststop: {
    name: "Highway 99 · Left on Read Payphone (Ep. 7)",
    room: 1,
    w: 18,
    h: 11,
    base: "road",
    bg: "#140a16",
    tint: "rgba(255,140,190,.09)",
    props: [["car", 4, 3], ["lampost", 14, 2], ["desk", 9, 4], ["vend", 15, 7]],
    npcs: [
      npc("dbw_om_madison_99", "Madison", "Madison (Holding Glowing Receiver)", 9, 5, "mn-ep07", [
        "Eighty miles out from Blackwood Pond, somebody texting from my lake reflection drove up Highway 99.",
      ]),
    ],
    doors: [
      { x: 9, y: 0, to: "dbw_interstate_zero", tx: 24, ty: 21, label: "North back to Interstate Zero" },
      { x: 17, y: 5, to: "dbw_nomad_lake_mirror", tx: 1, ty: 5, label: "East to Mirror-Pond Reflection Pool" },
    ],
  },

  dbw_nomad_lake_mirror: {
    name: "Highway 99 · Pond Reflection Shore (Ep. 7)",
    room: 1,
    w: 17,
    h: 10,
    base: "glass",
    bg: "#08121c",
    props: [["bench", 4, 7], ["bench", 12, 7], ["lampost", 3, 2], ["lampost", 13, 2]],
    npcs: [
      npc("dbw_om_lake_echo", "Madison", "Lake-Memory Madison", 8, 5, "mn-ep07", [
        "Go on, tell them it's only eighty miles back if you keep both hands off the radio dial.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "dbw_nomad_ep07_reststop", tx: 16, ty: 5, label: "West back to Highway 99 Payphone" }],
  },
};
