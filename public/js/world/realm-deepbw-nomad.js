// Deep Blackwood Extension: Madison, Nomad Interstate Corridor
// 14 scenes covering all 17 remaining Madison, Nomad episodes (mn-ep02 through mn-ep18).

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const DBW_NOMAD_SCENES = {
  dbw_interstate_zero: {
    name: "Interstate Zero · The Freeway That Remembers",
    w: 48,
    h: 24,
    base: "road",
    bg: "#090810",
    tint: "rgba(255,140,80,.09)",
    r: [
      [0, 10, 48, 4, "line"],
      [23, 0, 2, 24, "path"],
      [7, 8, 1, 2, "path"],
      [18, 8, 1, 2, "path"],
      [30, 8, 1, 2, "path"],
      [40, 8, 1, 2, "path"],
      [11, 14, 1, 3, "path"],
      [34, 14, 1, 3, "path"],
      [0, 19, 48, 5, "ash"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "Miracle Motel", to: "dbw_nomad_motel", c: "#5a2434" },
      { x: 15, y: 4, w: 6, h: 4, name: "Return Post", to: "dbw_return_sender_post", c: "#344454" },
      { x: 27, y: 4, w: 6, h: 4, name: "Spare Key Garage", to: "dbw_spare_key_garage", c: "#4e3e2e" },
      { x: 37, y: 4, w: 7, h: 4, name: "Courtesy Payphone", to: "dbw_payphone_booth", c: "#2a3444" },
      { x: 8, y: 17, w: 7, h: 4, name: "Hero's Towed Van", to: "dbw_hero_billboard", c: "#4e2a4a" },
      { x: 31, y: 17, w: 7, h: 4, name: "The Empty Diner", to: "dbw_empty_diner", c: "#5a3224" },
    ],
    props: [
      ["lampost", 4, 9], ["lampost", 14, 9], ["lampost", 25, 9], ["lampost", 36, 9], ["lampost", 44, 9],
      ["car", 18, 15], ["car", 27, 15], ["guard", 3, 2], ["guard", 43, 2],
    ],
    npcs: [
      npc("dbw_interstate_madison", "Madison", "Madison (Mile 0 Shoulder)", 22, 12, "mn-ep10", [
        "This asphalt remembers every exit I skipped in Oregon and Nevada. Even the billboards whisper before you pass them.",
        "Head north for Rest Stop Zero and the Pulse Map, or east to the County Line of the Unclaimed.",
      ]),
    ],
    doors: [
      { x: 0, y: 12, to: "dbw_desert_diner_back", tx: 15, ty: 5, label: "West back to Starlight Overpass" },
      { x: 24, y: 0, to: "dbw_rest_stop_0", tx: 9, ty: 8, label: "North to the Rest Stop That Knows Your Name (Ep. 16)" },
      { x: 24, y: 23, to: "dbw_nomad_ep07_reststop", tx: 9, ty: 1, label: "South to Highway 99 · Left on Read (Ep. 7)" },
      { x: 47, y: 12, to: "dbw_county_line_gate", tx: 2, ty: 5, label: "East to the County Line (Ep. 12)" },
    ],
  },
  dbw_nomad_motel: {
    name: "No Vacancy for Miracles Motel (Ep. 3)",
    room: 1,
    w: 18,
    h: 11,
    base: "carpet",
    bg: "#160e16",
    tint: "rgba(255,120,160,.08)",
    props: [["mattress", 4, 4], ["mattress", 14, 4], ["desk", 9, 2], ["vend", 15, 7]],
    npcs: [
      npc("dbw_motel_innkeeper", null, "Neon Signkeeper", 9, 5, "mn-ep03", [
        "No vacancy for miracles, three stars maximum on clean towels, and room 6 stays dark until Tuesday.",
      ], { look: { c: "#5a2434", a: "#ffd27a", st: 6, sk: 2, h: "#888", e: "#222", f: "coat" } }),
    ],
  },
  dbw_return_sender_post: {
    name: "Highway Box · Return to Sender (Ep. 4 & 15)",
    room: 1,
    w: 18,
    h: 11,
    base: "office",
    bg: "#12161e",
    tint: "rgba(180,210,255,.08)",
    props: [["cabinet", 3, 2], ["cabinet", 14, 2], ["desk", 9, 4], ["typewriter", 9, 2]],
    npcs: [
      npc("dbw_postcard_sorter", "Yuki", "Yuki (Last Postcard Slot)", 9, 5, "mn-ep15", [
        "Every postcard Madison addressed to Blackwood came back stamped RETURN TO SENDER—except the one nobody dropped in the slot yet.",
      ]),
      npc("dbw_return_clerk", null, "Mail Drop Attendant", 5, 6, "mn-ep04", [
        "If an envelope argues about its zip code, weigh it twice.",
      ], { look: { c: "#344454", a: "#ffe8b0", st: 4, sk: 1, h: "#3a2a1a", e: "#222", f: "uniform" } }),
    ],
  },
  dbw_spare_key_garage: {
    name: "Spare Key Service Bay (Ep. 6)",
    room: 1,
    w: 18,
    h: 11,
    base: "stone",
    bg: "#141210",
    tint: "rgba(255,180,100,.08)",
    props: [["car", 4, 3], ["pump", 14, 2], ["desk", 9, 4]],
    npcs: [
      npc("dbw_spare_mechanic", "Dot", "Dot (Spare Key Workbench)", 9, 5, "mn-ep06", [
        "Never leave a motel key on the counter twice. Take this Nomad Tire Iron before you hit the County Line.",
      ], { giveWeapon: "nomad_crowbar" }),
    ],
  },
  dbw_payphone_booth: {
    name: "Please State Your Name · Payphone (Ep. 2 & 11)",
    room: 1,
    w: 17,
    h: 10,
    base: "ash",
    bg: "#0e121a",
    tint: "rgba(120,200,255,.09)",
    props: [["lampost", 4, 2], ["lampost", 12, 2], ["bench", 8, 3]],
    npcs: [
      npc("dbw_courtesy_operator", null, "Payphone Operator #11", 8, 5, "mn-ep11", [
        "Please state your name after the beep—unless your name is currently filed under Unclaimed in three states.",
      ], { look: { c: "#2a3444", a: "#9fe8ff", st: 6, sk: 1, h: "#c8c8d0", e: "#222", f: "uniform" } }),
    ],
  },
  dbw_hero_billboard: {
    name: "Towed Influencer Van · Soft Launch (Ep. 7-9)",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#18101c",
    tint: "rgba(255,140,210,.09)",
    props: [["screen", 4, 2], ["screen", 13, 2], ["desk", 9, 4], ["sofa", 9, 7]],
    npcs: [
      npc("dbw_nomad_hero", "Captain Hero", "Captain Hero (No Reception)", 9, 5, "mn-ep08", [
        "Left on read! Soft launch postponed! No screenies! All two million bots dropped out right past milepost twelve and my gold tripod melted in the diner toaster.",
      ]),
    ],
  },
  dbw_empty_diner: {
    name: "The Empty Diner · Neon Window (Ep. 13)",
    room: 1,
    w: 19,
    h: 11,
    base: "lino",
    bg: "#140e12",
    tint: "rgba(255,160,120,.08)",
    props: [["stove", 3, 2], ["fridge", 15, 2], ["table", 9, 4], ["bench", 6, 7]],
    npcs: [
      npc("dbw_empty_waitress", null, "All-Night Counter Waitress", 9, 6, "mn-ep13", [
        "Coffee pot stays full whether forty ghosts sit down or nobody stops at all. East door crosses the long overpass.",
      ], { look: { c: "#5a3224", a: "#fff0d0", st: 4, sk: 2, h: "#a8502c", e: "#222", f: "apron" } }),
    ],
    doors: [{ x: 18, y: 5, to: "dbw_long_way_overpass", tx: 1, ty: 5, label: "East onto the Long Way Overpass (Ep. 5)" }],
  },
  dbw_long_way_overpass: {
    name: "The Long Way Back Overpass (Ep. 5)",
    room: 1,
    w: 18,
    h: 10,
    base: "road",
    bg: "#0a0c14",
    tint: "rgba(130,170,255,.09)",
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["car", 9, 4]],
    npcs: [
      npc("dbw_overpass_kevin", "Kevin", "Kevin (Hitchhiking East)", 9, 6, "mn-ep05", [
        "Took the long way back around three state lines and still wound up ten feet behind Dot's truck.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "dbw_empty_diner", tx: 17, ty: 5, label: "West back into The Empty Diner" }],
  },
  dbw_rest_stop_0: {
    name: "Rest Stop Zero · Knows Your Name (Ep. 16)",
    room: 1,
    w: 19,
    h: 11,
    base: "stone",
    bg: "#0c1018",
    tint: "rgba(120,220,200,.09)",
    props: [["vend", 4, 2], ["vend", 14, 2], ["bench", 9, 4], ["lampost", 9, 2]],
    npcs: [
      npc("dbw_rest_attendant", null, "Rest Stop Steward", 9, 6, "mn-ep16", [
        "Every paper cup dispenser here prints your childhood nickname before it drops water. Go north to Milepost 99 when you're ready.",
      ], { look: { c: "#2f4e48", a: "#d8fff0", st: 6, sk: 1, h: "#8a8a90", e: "#222", f: "uniform" } }),
    ],
    doors: [
      { x: 9, y: 10, to: "dbw_interstate_zero", tx: 24, ty: 2, label: "South back onto Interstate Zero" },
      { x: 9, y: 0, to: "dbw_milepost_99", tx: 8, ty: 8, label: "North to Milepost 99 (Ep. 14)" },
    ],
  },
  dbw_milepost_99: {
    name: "Milepost 99 · Horizon Bench (Ep. 14)",
    room: 1,
    w: 17,
    h: 10,
    base: "ash",
    bg: "#090a12",
    tint: "rgba(180,150,255,.09)",
    props: [["monument", 8, 2], ["bench", 5, 5], ["bench", 11, 5]],
    npcs: [
      npc("dbw_milepost_watcher", "Sasha", "Sasha (Milepost Marker)", 8, 6, "mn-ep14", [
        "Mile 99 sits one inch south of the Pulse Map Vault. Every turn Madison didn't take blinks north of here.",
      ]),
    ],
    doors: [
      { x: 8, y: 9, to: "dbw_rest_stop_0", tx: 9, ty: 1, label: "South back to Rest Stop Zero" },
      { x: 8, y: 0, to: "dbw_pulse_map_room", tx: 9, ty: 8, label: "North into the Pulse Map Vault (Ep. 17)" },
    ],
  },
  dbw_pulse_map_room: {
    name: "The Map That Has a Pulse · Dashboard Vault (Ep. 17)",
    room: 1,
    w: 19,
    h: 11,
    base: "void",
    bg: "#060812",
    tint: "rgba(255,110,160,.11)",
    props: [["kilnring", 9, 3], ["screen", 4, 2], ["screen", 14, 2]],
    npcs: [
      npc("dbw_pulse_boss_npc", null, "The Pulse Map Cartographer", 9, 5, "mn-ep17", [], { art: "kilnring", verb: "Trace", boss: "pulse_map_boss" }),
    ],
    doors: [{ x: 9, y: 9, to: "dbw_milepost_99", tx: 8, ty: 1, label: "South back to Milepost 99" }],
  },
  dbw_county_line_gate: {
    name: "The County Line Tollbar (Ep. 12)",
    room: 1,
    w: 19,
    h: 11,
    base: "road",
    bg: "#0c0e16",
    tint: "rgba(255,210,130,.08)",
    props: [["guard", 4, 2], ["guard", 14, 2], ["desk", 9, 4]],
    npcs: [
      npc("dbw_county_patrol", "Madison", "Madison (County Line Marker)", 9, 6, "mn-ep12", [
        "Right past this painted white line sits the County of the Unclaimed—everyone the census accidentally erased waits inside that courthouse.",
      ]),
    ],
    doors: [
      { x: 0, y: 5, to: "dbw_interstate_zero", tx: 45, ty: 12, label: "West back onto Interstate Zero" },
      { x: 9, y: 0, to: "dbw_unclaimed_courthouse", tx: 9, ty: 8, label: "North into Unclaimed Courthouse (Ep. 18)" },
    ],
  },
  dbw_unclaimed_courthouse: {
    name: "County of the Unclaimed · Courthouse (Ep. 18)",
    room: 1,
    w: 19,
    h: 11,
    base: "stone",
    bg: "#0b0c14",
    tint: "rgba(180,140,255,.1)",
    props: [["chair144", 9, 2], ["cabinet", 3, 2], ["cabinet", 15, 2], ["desk", 9, 4]],
    npcs: [
      npc("dbw_unclaimed_boss_npc", null, "The Unclaimed County Clerk", 9, 5, "mn-ep18", [], { art: "armor", verb: "Audit", boss: "unclaimed_clerk_boss" }),
      npc("dbw_unclaimed_scribe", "Dot", "Dot (Unclaimed Records)", 5, 6, "mn-ep18", [
        "Keep this Pulse Compass Dirk—once we claim our names back, Interstate Zero finally points home.",
      ], { giveWeapon: "pulse_compass_dirk" }),
    ],
    doors: [{ x: 9, y: 9, to: "dbw_county_line_gate", tx: 9, ty: 1, label: "South back to County Line" }],
  },
};

export const DBW_NOMAD_QUESTS = [
  { id: "dbw_interstate_madison", title: "Interstate Zero", who: "dbw_interstate_madison", goal: "Cross east from Starlight Overpass onto Interstate Zero.", say: "Two new trails branch off the shoulder: Rest Stop Zero north and the County of the Unclaimed east.", btn: "Take the road", story: "mn-ep10" },
  { id: "dbw_spare_mechanic", title: "Spare Key Service", who: "dbw_spare_mechanic", goal: "Check Dot's workbench inside the Spare Key Garage on Interstate Zero.", say: "Pick up the Nomad Tire Iron—and check Captain Hero's towed livestream van across the asphalt.", btn: "Take Tire Iron", story: "mn-ep06" },
  { id: "dbw_rest_attendant", title: "Rest Stop Zero", who: "dbw_rest_attendant", goal: "Follow Interstate Zero north to Rest Stop Zero.", say: "Walk past Milepost 99 to confront the Pulse Map Cartographer in the beating Dashboard Vault.", btn: "Trace the map", story: "mn-ep16" },
  { id: "dbw_county_patrol", title: "County of the Unclaimed", who: "dbw_county_patrol", goal: "Walk east from Interstate Zero to the County Line Tollbar.", say: "Step north into the Courthouse and reclaim the erased handwriting from the Unclaimed County Clerk.", btn: "Cross county line", story: "mn-ep18" },
];

export const DBW_NOMAD_RELICS = [
  { id: "dbw_nm_reflector", s: "dbw_interstate_zero", x: 35, y: 11, name: "Interstate Mile-Zero Reflector", text: "Glows amber whenever an unrecorded station wagon passes.", story: "mn-ep10" },
  { id: "dbw_nm_motelsoap", s: "dbw_nomad_motel", x: 14, y: 8, name: "Tiny Mint Motel Soap", text: "Wrapped in paper printed NO MIRACLES PAST CHECKOUT.", story: "mn-ep03" },
  { id: "dbw_nm_postcard", s: "dbw_return_sender_post", x: 14, y: 8, name: "the Unsent Blackwood Postcard", text: "Addressed to NOBODY SPECIAL on 13th Quad.", story: "mn-ep15" },
  { id: "dbw_nm_sparekey", s: "dbw_spare_key_garage", x: 14, y: 8, name: "Copper Ignition Spare", text: "Fits every station wagon made between 1978 and never.", story: "mn-ep06" },
  { id: "dbw_nm_quarter", s: "dbw_payphone_booth", x: 13, y: 7, name: "Operator's Stuck Quarter", text: "Tied to a cotton string that never disconnects.", story: "mn-ep02" },
  { id: "dbw_nm_ringlight", s: "dbw_hero_billboard", x: 14, y: 8, name: "Captain Hero's Melted Ring Light", text: "Stuck permanently on filter GOTHIC DUST.", story: "mn-ep09" },
  { id: "dbw_nm_sugarpacket", s: "dbw_empty_diner", x: 15, y: 8, name: "Empty Diner Sugar Packet", text: "Stamped THANKS FOR NOT SCREAMING.", story: "mn-ep13" },
  { id: "dbw_nm_overpassbolt", s: "dbw_long_way_overpass", x: 14, y: 7, name: "Detour Guardrail Bolt", text: "Saved from taking the scenic route home.", story: "mn-ep05" },
  { id: "dbw_nm_cupcakefoam", s: "dbw_rest_stop_0", x: 15, y: 8, name: "Rest Stop Coffee Stirrer", text: "Still warm from a customer who arrived tomorrow.", story: "mn-ep16" },
  { id: "dbw_nm_mileplate", s: "dbw_milepost_99", x: 13, y: 7, name: "Mile 99 Aluminum Tag", text: "Bent cleanly toward an exit that wasn't poured yet.", story: "mn-ep14" },
  { id: "dbw_nm_pulsemap", s: "dbw_pulse_map_room", x: 15, y: 7, name: "The Map That Beats Once", text: "Paper arteries glow softly over Nevada and Blackwood.", story: "mn-ep17" },
  { id: "dbw_nm_whitepaint", s: "dbw_county_line_gate", x: 15, y: 8, name: "County Line Chalk Bucket", text: "Repaints the border one yard wider every sunrise.", story: "mn-ep12" },
  { id: "dbw_nm_docket", s: "dbw_unclaimed_courthouse", x: 15, y: 8, name: "Unclaimed Clerk's Rubber Stamp", text: "Reads FOUND / RETURNED TO OWNER.", story: "mn-ep18" },
  { id: "dbw_nm_phonecoin", s: "dbw_payphone_booth", x: 5, y: 7, name: "Courtesy Call Token", text: "Plays one ringtone that Madison still answers.", story: "mn-ep11" },
];
