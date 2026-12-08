// Blackwood University West Campus: Repair Wing & Homecoming Quad (bw-ep83 through bw-ep93).
// 20 walkable scenes + 16 relics + 5 bosses + 3 weapons + interactive episode activities.
export const WEST_QUAD = "bw_west_quad";

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const WEST_CAMPUS_RELICS = [
  { id: "bw_wc_selfindex", s: "bw_ep83_archive", x: 14, y: 7, name: "Self-Writing Index Card #83", text: "Stamped DO NOT CONSENT TO FILING in red ink that keeps spelling Sasha's initials.", story: "bw-ep83" },
  { id: "bw_wc_sealedfolder", s: "bw_ep83_index_vault", x: 13, y: 6, name: "Brass Consent Lock", text: "Pried off Drawer IX before the self-filing catalog could latch around a freshman.", story: "bw-ep83" },
  { id: "bw_wc_dinnermenu", s: "bw_ep84_cafeteria", x: 15, y: 7, name: "Imani's Unordered Soup Bowl", text: "Tastes vividly of third-grade summer rain nobody at table four actually ordered.", story: "bw-ep84" },
  { id: "bw_wc_ladlerecord", s: "bw_ep84_memory_kitchen", x: 13, y: 6, name: "Memory-Broth Thermometer", text: "Reads 98.6 degrees regardless of whether the stove is lit.", story: "bw-ep84" },
  { id: "bw_wc_landingplate", s: "bw_ep85_stairwell", x: 14, y: 7, name: "Sub-Foundation Step Marker -4", text: "Shows four alternate ways Blackwood could have ended depending on who carried the flashlight.", story: "bw-ep85" },
  { id: "bw_wc_kevinchalk", s: "bw_ep85_endings_landing", x: 13, y: 6, name: "Violet's Landing Chalk Stub", text: "Draws temporary handrails across bottomless architectural drafts.", story: "bw-ep85" },
  { id: "bw_wc_safetymanual", s: "bw_ep86_manual_press", x: 15, y: 7, name: "Blackwood Safety Manual (Rev. 86)", text: "Rule 1: Never read Rule 2 aloud near a sprinkler valve.", story: "bw-ep86" },
  { id: "bw_wc_erratapencil", s: "bw_ep86_errata_floor", x: 13, y: 6, name: "Mina's Red Errata Pencil", text: "Used to strike out self-fulfilling fire instructions faster than the rollers print them.", story: "bw-ep86" },
  { id: "bw_wc_bluekey", s: "bw_ep87_blue_room", x: 14, y: 7, name: "Blue Room Brass Key (No Window)", text: "Warm on one side from a childhood porch; cold on the other from finals week.", story: "bw-ep87" },
  { id: "bw_wc_escape_tag", s: "bw_ep90_fire_escape", x: 13, y: 6, name: "Fire Escape Rung Tag #90", text: "Bolted onto the third-floor landing of a Tuesday that already burned once.", story: "bw-ep90" },
  { id: "bw_wc_ghostchore", s: "bw_ep91_shared_ghost_dorm", x: 14, y: 7, name: "Shared Haunting Chore Wheel", text: "Monday: Kevin gets footsteps. Wednesday: Lux negotiates thermostat custody.", story: "bw-ep91" },
  { id: "bw_wc_mascotquill", s: "bw_ep88_raven_stadium", x: 15, y: 7, name: "Resigned Raven Wing-Feather", text: "Dropped onto the fifty-yard line beside the homecoming confetti cannon.", story: "bw-ep88" },
  { id: "bw_wc_waitliststub", s: "bw_ep89_ticket_dock", x: 14, y: 7, name: "Lake Queue Ticket #089", text: "Punched politely with NOW DROWNING · WINDOW B when Yuki reached the dock.", story: "bw-ep89" },
  { id: "bw_wc_frostbell", s: "bw_ep92_snow_bell_vault", x: 14, y: 7, name: "Sub-Snow Clapper", text: "Rings softly only when snow covers the main quad three inches deep.", story: "bw-ep92" },
  { id: "bw_wc_missingtag", s: "bw_ep93_lost_and_found", x: 15, y: 7, name: "Claim Check · Never Owned", text: "Matched to a silver pocketknife Madison insists she never dropped.", story: "bw-ep93" },
  { id: "bw_wc_buriedledger", s: "bw_ep93_repossession_vault", x: 14, y: 6, name: "Lost & Found Intake Register", text: "Lists four hundred student umbrellas alongside three missing decades.", story: "bw-ep93" },
];

export function addWestCampus(world) {
  world.campus.doors.push({ x: 0, y: 32, to: WEST_QUAD, tx: 45, ty: 15, label: "West to Repair Wing & Homecoming Quad (West Campus)" });

  world[WEST_QUAD] = {
    name: "Blackwood West Campus · Repair Wing & Homecoming Quad",
    w: 48,
    h: 30,
    base: "lawn",
    bg: "#14161e",
    tint: "rgba(130,150,210,.12)",
    gargoyles: true,
    monster: "mini",
    hounds: [[14, 13], [32, 13], [24, 21]],
    houndLine: "A West Campus repair-crew Mini-Madison offered you a damp hard hat.",
    r: [
      [0, 14, 48, 2, "path"],
      [23, 0, 2, 30, "path"],
      [7, 8, 1, 6, "path"],
      [18, 8, 1, 6, "path"],
      [31, 8, 1, 6, "path"],
      [41, 8, 1, 6, "path"],
      [8, 16, 1, 7, "path"],
      [23, 16, 1, 7, "path"],
      [37, 16, 1, 7, "path"],
      [19, 11, 10, 7, "stone"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "Self-Filing Archive", to: "bw_ep83_archive", c: "#3f3246" },
      { x: 15, y: 4, w: 7, h: 4, name: "Imani's Old Canteen", to: "bw_ep84_cafeteria", c: "#5a3228" },
      { x: 28, y: 4, w: 7, h: 4, name: "Safety Manual Press", to: "bw_ep86_manual_press", c: "#344658" },
      { x: 38, y: 4, w: 7, h: 4, name: "Homecoming Bowl", to: "bw_ep88_raven_stadium", c: "#4e2838" },
      { x: 5, y: 18, w: 7, h: 5, name: "East Stairwell Hatch", to: "bw_ep85_stairwell", c: "#2e3440" },
      { x: 19, y: 18, w: 8, h: 5, name: "The Blue Residence", to: "bw_ep87_blue_room", c: "#243b5e" },
      { x: 34, y: 18, w: 8, h: 5, name: "Lost & Found Shift", to: "bw_ep93_lost_and_found", c: "#463a2c" },
    ],
    props: [
      ["lampost", 19, 11], ["lampost", 28, 11], ["lampost", 19, 17], ["lampost", 28, 17],
      ["bench", 21, 12], ["bench", 26, 12], ["tree", 2, 11], ["tree", 45, 25], ["monument", 23.5, 14],
    ],
    npcs: [
      npc("bw_wc_sasha", "Sasha", "Sasha (Repair Clipboard)", 22, 13, "bw-ep83", [
        "Every wing closed for 'routine masonry repair' opens into another November memory.",
        "Walk north to Waiting Lake, west to the Snow-Bell tunnel, or inspect any hall along the Repair Quad.",
      ]),
      npc("bw_wc_becca", "Becca", "Becca (Repair Wing)", 26, 13, "bw-ep83", [
        "Check the Self-Filing Archive northwest before the index starts cross-referencing your jacket pockets.",
      ]),
    ],
    doors: [
      { x: 47, y: 15, to: "campus", tx: 2, ty: 32, label: "East back to Blackwood Main Quad" },
      { x: 24, y: 0, to: "bw_ep89_waiting_lake", tx: 18, ty: 19, label: "North to Waiting-List Lake (Ep. 89)" },
      { x: 0, y: 15, to: "bw_ep92_snow_bell_vault", tx: 16, ty: 5, label: "West down to the Snow-Bell Crypt (Ep. 92)" },
    ],
  };

  // --- EPISODE 83: THE ARCHIVE THAT FILED ITSELF ---
  world.bw_ep83_archive = {
    name: "Temporary Archive · Self-Filing Hall (Ep. 83)",
    room: 1,
    w: 19,
    h: 11,
    base: "office",
    bg: "#121018",
    tint: "rgba(180,140,220,.08)",
    props: [["cabinet", 3, 2], ["cabinet", 6, 2], ["cabinet", 12, 2], ["cabinet", 15, 2], ["desk", 9, 4], ["printer", 15, 7]],
    npcs: [
      npc("bw_ep83_sasha_npc", "Sasha", "Sasha (Holding the Index)", 7, 4, "bw-ep83", [
        "The temporary filing cabinets are dragging empty chairs into folders labeled UNCONSENTED ALUMNI.",
        "Take these redaction shears into the Index Vault north—Becca and Yuki are pinning Drawer IX shut.",
      ], { giveWeapon: "bw_redaction_shears" }),
      npc("bw_ep83_yuki_npc", "Yuki", "Yuki (Prying a Drawer)", 12, 5, "bw-ep83", [
        "Notice how my own student ID moved itself three drawers closer to 1911 while we were blinking?",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 7, ty: 9, label: "Back to West Quad" },
      { x: 9, y: 0, to: "bw_ep83_index_vault", tx: 8, ty: 8, label: "North into the Self-Editing Index Vault" },
    ],
  };

  world.bw_ep83_index_vault = {
    name: "The Self-Editing Index Vault (Ep. 83)",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#0e0c14",
    props: [["shelf", 3, 1], ["shelf", 13, 1], ["cabinet", 4, 7], ["cabinet", 12, 7]],
    npcs: [
      npc("bw_ep83_boss_npc", null, "The Self-Filing Index", 8, 4, "bw-ep83", [], { art: "book", verb: "Unbind", boss: "bw_self_filing_index" }),
      npc("bw_ep83_becca_vault", "Becca", "Becca (Cutting Folders)", 4, 5, "bw-ep83", [
        "Clip the spine cord once the index opens its drawer—it hates uneven margins!",
      ]),
    ],
    doors: [{ x: 8, y: 9, to: "bw_ep83_archive", tx: 9, ty: 2, label: "South to Self-Filing Hall" }],
  };

  // --- EPISODE 84: IMANI'S LAST DINNER SERVICE ---
  world.bw_ep84_cafeteria = {
    name: "Old Cafeteria · Last Dinner Service (Ep. 84)",
    room: 1,
    w: 19,
    h: 11,
    base: "lino",
    bg: "#1a1110",
    tint: "rgba(255,180,120,.08)",
    props: [["table", 4, 3], ["table", 9, 3], ["table", 14, 3], ["fridge", 2, 7], ["stove", 16, 7]],
    npcs: [
      npc("bw_ep84_imani_chef", "Imani", "Imani (Final Dinner Service)", 9, 5, "bw-ep84", [
        "One last service before the repair scaffolding drops—and every soup bowl arrives holding somebody else's memory.",
      ], { verb: "Serve Table Four" }),
      npc("bw_ep84_lunchlady", "Lunch Lady", "The Lunch Lady (Warm Kettle)", 14, 6, "bw-ep84", [
        "Don't ask for seconds unless you want to remember third grade twice, sweetheart.",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 18, ty: 9, label: "Back to West Quad" },
      { x: 18, y: 5, to: "bw_ep84_memory_kitchen", tx: 1, ty: 5, label: "East into the Memory Prep Kitchen" },
    ],
  };

  world.bw_ep84_memory_kitchen = {
    name: "Old Cafeteria · Memory Prep Kitchen (Ep. 84)",
    room: 1,
    w: 17,
    h: 10,
    base: "lino",
    bg: "#160e0e",
    props: [["stove", 4, 2], ["stove", 12, 2], ["fridge", 3, 7], ["table", 8, 5]],
    npcs: [
      npc("bw_ep84_saffron_cook", "Saffron", "Saffron (Tasting Broth)", 8, 4, "bw-ep84", [
        "Too much regret makes the reduction bitter. Whisk in two bay leaves and nobody notices the missing summer.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_ep84_cafeteria", tx: 17, ty: 5, label: "West back to Dinner Hall" }],
  };

  // --- EPISODE 85: EAST STAIRWELL, NO LANDING ---
  world.bw_ep85_stairwell = {
    name: "East Stairwell · Below Foundation (Ep. 85)",
    room: 1,
    w: 18,
    h: 11,
    base: "concrete",
    bg: "#0a0c12",
    monster: "hound",
    hounds: [[5, 7], [13, 3]],
    houndLine: "A stairwell hound trotted up from Landing Minus Seven.",
    props: [["lampost", 3, 2], ["lampost", 14, 2], ["rack", 4, 8], ["bench", 13, 8]],
    npcs: [
      npc("bw_ep85_kevin_climber", "Kevin", "Kevin (Counting Flights)", 7, 5, "bw-ep85", [
        "We walked down three flights past the boiler slabs and found four different versions of Blackwood's finale.",
        "Take this repair crowbar in case a landing door decides to lock behind us.",
      ], { giveWeapon: "bw_stairwell_crowbar" }),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 8, ty: 24, label: "Up to West Quad" },
      { x: 17, y: 5, to: "bw_ep85_endings_landing", tx: 1, ty: 5, label: "Down to the Landing of alternate Endings" },
    ],
  };

  world.bw_ep85_endings_landing = {
    name: "Landing Minus Four · Branching Endings (Ep. 85)",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#080a10",
    props: [["monument", 8, 4], ["lampost", 3, 2], ["lampost", 13, 2]],
    npcs: [
      npc("bw_ep85_violet_rope", "Violet", "Violet (Securing the Line)", 8, 6, "bw-ep85", [
        "Keep both heels on concrete. Every step without chalk counts as a new semester in 1642.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_ep85_stairwell", tx: 16, ty: 5, label: "Back up to East Stairwell" }],
  };

  // --- EPISODE 86: THE MANUAL FOR SURVIVING BLACKWOOD ---
  world.bw_ep86_manual_press = {
    name: "Safety Manual Press · Edition 86 (Ep. 86)",
    room: 1,
    w: 19,
    h: 11,
    base: "lino",
    bg: "#10141c",
    props: [["printer", 4, 2], ["printer", 14, 2], ["desk", 9, 4], ["cabinet", 4, 8]],
    npcs: [
      npc("bw_ep86_mina_editor", "Mina", "Mina (Crossing Out Rules)", 9, 5, "bw-ep86", [
        "The campus safety binder keeps printing new warnings—and reading them causes the exact leak they describe!",
      ], { verb: "Red-Pen Safety Rule 4" }),
      npc("bw_ep86_yuki_press", "Yuki", "Yuki (Unplugging Rollers)", 13, 6, "bw-ep86", [
        "Even the staple remover came with a twenty-page addendum about emotional fire hazards.",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 31, ty: 9, label: "Back to West Quad" },
      { x: 18, y: 5, to: "bw_ep86_errata_floor", tx: 1, ty: 5, label: "East to the Automated Binder Floor" },
    ],
  };

  world.bw_ep86_errata_floor = {
    name: "Safety Binder Bindery (Ep. 86)",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#14161e",
    props: [["printer", 3, 2], ["shelf", 13, 2], ["table", 8, 7]],
    npcs: [
      npc("bw_ep86_boss_npc", null, "The Self-Obeying Manual", 8, 4, "bw-ep86", [], { art: "book", verb: "Redact", boss: "bw_safety_manual_boss" }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_ep86_manual_press", tx: 17, ty: 5, label: "West back to Manual Press" }],
  };

  // --- EPISODES 87, 90, 91: BLUE ROOM, FIRE ESCAPE TO NOWHERE & SHARED GHOST ---
  world.bw_ep87_blue_room = {
    name: "The Blue Room Has No Windows (Ep. 87)",
    room: 1,
    w: 18,
    h: 11,
    base: "carpet",
    bg: "#091426",
    tint: "rgba(90,170,255,.12)",
    props: [["sofa", 4, 3], ["table", 9, 4], ["lampost", 14, 3], ["bed", 4, 8]],
    npcs: [
      npc("bw_ep87_warden_guest", "Violet", "Violet (Windowless Suite)", 9, 5, "bw-ep87", [
        "Every painted plaster wall shows whichever autumn afternoon you miss hardest.",
        "Only way out is stepping forward through the fire escape East or negotiating custody down South.",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 23, ty: 24, label: "Back to West Quad" },
      { x: 17, y: 5, to: "bw_ep90_fire_escape", tx: 1, ty: 5, label: "East onto the Fire Escape to Nowhere (Ep. 90)" },
      { x: 0, y: 5, to: "bw_ep91_shared_ghost_dorm", tx: 16, ty: 5, label: "West into Roommates' Shared Dorm (Ep. 91)" },
    ],
  };

  world.bw_ep90_fire_escape = {
    name: "Fire Escape to Nowhere · 1994 Blaze (Ep. 90)",
    room: 1,
    w: 18,
    h: 10,
    base: "ash",
    bg: "#1c0e0c",
    tint: "rgba(255,110,60,.1)",
    props: [["fire", 5, 3], ["fire", 13, 3], ["rack", 9, 2], ["bench", 9, 7]],
    npcs: [
      npc("bw_ep90_mina_escape", "Mina", "Mina (Unbolting Rungs)", 7, 5, "bw-ep90", [
        "Somebody welded three failed evacuations together into an iron zigzag over nothing.",
      ]),
      npc("bw_ep90_violet_bolt", "Violet", "Violet (Holding Flashlight)", 12, 5, "bw-ep90", [
        "Don't drop the wrench down between Landing B and last November.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_ep87_blue_room", tx: 16, ty: 5, label: "West back into The Blue Room" }],
  };

  world.bw_ep91_shared_ghost_dorm = {
    name: "Roommates' Tri-Custody Dorm (Ep. 91)",
    room: 1,
    w: 18,
    h: 10,
    base: "wood",
    bg: "#14101a",
    props: [["mattress", 3, 2], ["mattress", 8, 2], ["mattress", 13, 2], ["table", 9, 6]],
    npcs: [
      npc("bw_ep91_kevin_roommate", "Kevin", "Kevin (Custody Schedule)", 6, 5, "bw-ep91", [
        "The hall ghost cries during my shift, folds laundry for Resident Two, and hides Lux's teaspoons before Tuesday.",
      ], { verb: "Negotiate Ghost Custody" }),
      npc("bw_ep91_lux_mediator", "Lux", "Lux (Signing Stipulations)", 12, 5, "bw-ep91", [
        "If it gets alternating weekends it has to stop frosting the bathroom mirror.",
      ]),
    ],
    doors: [{ x: 17, y: 5, to: "bw_ep87_blue_room", tx: 1, ty: 5, label: "East back to The Blue Room" }],
  };

  // --- EPISODE 88: THE MASCOT RESIGNS ---
  world.bw_ep88_raven_stadium = {
    name: "Homecoming Bowl · Mascot Podium (Ep. 88)",
    room: 1,
    w: 19,
    h: 11,
    base: "lawn",
    bg: "#160e18",
    props: [["monument", 9, 4], ["bench", 4, 2], ["bench", 14, 2], ["lampost", 3, 8], ["lampost", 15, 8]],
    npcs: [
      npc("bw_ep88_kevin_trumpet", "Kevin", "Kevin (Holding Megaphone)", 7, 6, "bw-ep88", [
        "Blackwood's raven mascot handed in two weeks' notice, then ate both pep banners and half the scoreboard.",
        "Take this raven-quill baton down to the Locker Room—Imani's trying to talk sense into the beak.",
      ], { giveWeapon: "bw_raven_quill_baton" }),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 41, ty: 9, label: "Back to West Quad" },
      { x: 18, y: 5, to: "bw_ep88_mascot_locker", tx: 1, ty: 5, label: "East into the Mascot Locker Room" },
    ],
  };

  world.bw_ep88_mascot_locker = {
    name: "Homecoming Mascot Locker Room (Ep. 88)",
    room: 1,
    w: 17,
    h: 10,
    base: "lino",
    bg: "#120a14",
    props: [["rack", 3, 2], ["rack", 13, 2], ["bench", 8, 7]],
    npcs: [
      npc("bw_ep88_boss_npc", null, "The Resigned Raven Mascot", 8, 4, "bw-ep88", [], { art: "armor", verb: "Accept Resignation", boss: "bw_resigned_mascot" }),
      npc("bw_ep88_imani_coach", "Imani", "Imani (Homecoming Marshal)", 4, 5, "bw-ep88", [
        "Honestly? After six hundred years of tuition increases, good for the bird.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_ep88_raven_stadium", tx: 17, ty: 5, label: "West back to Homecoming Bowl" }],
  };

  // --- EPISODE 89: THE LAKE HAS A WAITING LIST ---
  world.bw_ep89_waiting_lake = {
    name: "Waiting-List Lake · West Shore (Ep. 89)",
    w: 36,
    h: 22,
    base: "lawn",
    bg: "#09121e",
    tint: "rgba(90,150,210,.14)",
    r: [
      [17, 10, 2, 12, "path"],
      [4, 2, 28, 7, "void"],
      [14, 9, 8, 3, "stone"],
    ],
    b: [{ x: 15, y: 12, w: 6, h: 4, name: "Pond Queue Dock", to: "bw_ep89_ticket_dock", c: "#263c52" }],
    props: [["bench", 10, 11], ["bench", 25, 11], ["lampost", 14, 10], ["lampost", 22, 10], ["tree", 4, 15], ["tree", 31, 15]],
    npcs: [
      npc("bw_ep89_yuki_shore", "Yuki", "Yuki (Counting Queue Slips)", 15, 10, "bw-ep89", [
        "The campus pond started spitting out numbered deli slips to everyone who ever sank past Pier Nine.",
      ]),
      npc("bw_ep89_madison_dock", "Madison", "Madison (By the Railings)", 20, 10, "bw-ep89", [
        "Ticket number 001 has been sitting on the top of the pier since 1699. Go inside the Ticket Dock.",
      ]),
    ],
    doors: [{ x: 18, y: 21, to: WEST_QUAD, tx: 24, ty: 2, label: "South back to West Quad" }],
  };

  world.bw_ep89_ticket_dock = {
    name: "Waiting-List Pond · Queue Ticket Booth (Ep. 89)",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#0b1420",
    props: [["desk", 8, 3], ["bench", 4, 7], ["bench", 12, 7], ["lampost", 2, 2], ["lampost", 14, 2]],
    npcs: [
      npc("bw_ep89_ticket_clerk", null, "Pond Queue Dispatcher", 8, 5, "bw-ep89", [
        "Now serving Ticket 089: please fold your own paper swan before stepping off the planking.",
      ], { look: { c: "#263c52", a: "#bfe8ff", st: 5, sk: 2, h: "#8a9aa8", e: "#123", f: "coat" } }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_ep89_waiting_lake", tx: 18, ty: 17, label: "Out onto Waiting-List Lake" }],
  };

  // --- EPISODE 92: THE BELL THAT RANG UNDER SNOW ---
  world.bw_ep92_snow_bell_vault = {
    name: "Sub-Snow Tunnel · Buried Bell Route (Ep. 92)",
    room: 1,
    w: 18,
    h: 10,
    base: "frost",
    bg: "#09101c",
    tint: "rgba(170,220,255,.1)",
    props: [["lampost", 3, 2], ["lampost", 14, 2], ["bench", 9, 7], ["monument", 9, 3]],
    npcs: [
      npc("bw_ep92_yuki_snow", "Yuki", "Yuki (Listening Below Frost)", 6, 5, "bw-ep92", [
        "Every first snowfall wakes a bronze clapper buried under West Quad calling names Blackwood left outside.",
      ]),
      npc("bw_ep92_imani_snow", "Imani", "Imani (Warming Hands)", 12, 5, "bw-ep92", [
        "Follow the drift corridor west—we owe every single name on that clapper an escort inside.",
      ]),
    ],
    doors: [
      { x: 17, y: 5, to: WEST_QUAD, tx: 2, ty: 15, label: "East back to West Quad" },
      { x: 0, y: 5, to: "bw_ep92_buried_route", tx: 15, ty: 5, label: "West into the Buried Bell Belfry" },
    ],
  };

  world.bw_ep92_buried_route = {
    name: "The Bell That Rang Under Snow (Ep. 92)",
    room: 1,
    w: 17,
    h: 10,
    base: "frost",
    bg: "#070c16",
    props: [["monument", 8, 3], ["bench", 4, 7], ["bench", 12, 7]],
    npcs: [
      npc("bw_ep92_boss_npc", null, "The Sub-Snow Bell Warden", 8, 5, "bw-ep92", [], { art: "armor", verb: "Answer the Bell", boss: "bw_snow_bell_warden" }),
    ],
    doors: [{ x: 16, y: 5, to: "bw_ep92_snow_bell_vault", tx: 2, ty: 5, label: "East to Sub-Snow Tunnel" }],
  };

  // --- EPISODE 93: THE NIGHT SHIFT AT LOST AND FOUND ---
  world.bw_ep93_lost_and_found = {
    name: "Lost & Found Night Shift · Claim Counter (Ep. 93)",
    room: 1,
    w: 19,
    h: 11,
    base: "wood",
    bg: "#161210",
    props: [["shelf", 3, 1], ["shelf", 15, 1], ["desk", 9, 4], ["rack", 4, 8], ["cabinet", 14, 8]],
    npcs: [
      npc("bw_ep93_sasha_shift", "Sasha", "Sasha (Sorting Unowned Objects)", 7, 5, "bw-ep93", [
        "Lost & Found keeps mailing watches and winter coats to freshmen who insist they never owned them.",
      ], { verb: "Audit Claim Check #93" }),
      npc("bw_ep93_madison_claim", "Madison", "Madison (Inspecting a Key)", 12, 5, "bw-ep93", [
        "Every tag leads back to the Repossession Vault north—watch the curator carefully.",
      ]),
    ],
    doors: [
      { x: 9, y: 10, to: WEST_QUAD, tx: 38, ty: 24, label: "Back to West Quad" },
      { x: 9, y: 0, to: "bw_ep93_repossession_vault", tx: 8, ty: 8, label: "North into the Repossession Vault" },
    ],
  };

  world.bw_ep93_repossession_vault = {
    name: "Lost & Found · Repossession Vault (Ep. 93)",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#120e0c",
    props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["shelf", 8, 1]],
    npcs: [
      npc("bw_ep93_boss_npc", null, "The Night-Shift Curator", 8, 4, "bw-ep93", [], { art: "kilnring", verb: "Reclaim", boss: "bw_lost_found_curator" }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_ep93_lost_and_found", tx: 9, ty: 2, label: "South to Claim Counter" }],
  };
}

export function createWestCampus(st, ctx) {
  const wc = (st.westCampus ||= { dinnerServed: false, manualEdited: false, ghostAgreed: false, claimsAudited: false });

  function interact(e) {
    if (e.id === "bw_ep84_imani_chef" && !wc.dinnerServed) {
      ctx.say(e, "Table Four ordered soup that remembers the summer before term began. Plate the clean broth instead?", [
        ["Serve Unburdened Broth (+55 mon)", () => {
          wc.dinnerServed = true;
          ctx.reward(55);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Everyone at Table Four tastes warm thyme and plain bread—no ghosts in the bowl. (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_ep86_mina_editor" && !wc.manualEdited) {
      ctx.say(e, "Safety Rule 4 commands readers to pull every alarm box they walk past. Strike it out in red ink?", [
        ["Redact Safety Rule 4 (+55 mon)", () => {
          wc.manualEdited = true;
          ctx.reward(55);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Rule 4 crossed through twice! Half the automatic sprinklers downtown sighed with relief. (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_ep91_kevin_roommate" && !wc.ghostAgreed) {
      ctx.say(e, "Sign the Tri-Custody Dorm Agreement assigning Mondays to Kevin and thermostat duties to Lux?", [
        ["Ratify Dorm Ghost Agreement (+55 mon)", () => {
          wc.ghostAgreed = true;
          ctx.reward(55);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Ghost signed in cold breath along the dotted line. Nobody loses a pillow again this term! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_ep93_sasha_shift" && !wc.claimsAudited) {
      ctx.say(e, "Forty-two reclaimed coats carry fake ownership tags planted by the Vault. Stamp all forty-two RETURNED?", [
        ["Clear Claim Register (+65 mon)", () => {
          wc.claimsAudited = true;
          ctx.reward(65);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "All forty-two claim stubs voided! Confront the Curator north in the vault. (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => wc };
}
