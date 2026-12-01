// Incarnate expansion wing III: Halcyon East Quadrant, Salt Quarry Forge, Undertone Vault, Sub-Basement Wings, Portal Core, and Pale Sanctum.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addHalcyonWings(IN) {
  const S = IN.scenes;
  if (S.inc_halcyon_quad) return;

  // Wire bidirectional connections to existing Incarnate scenes
  (S.broken.doors ||= []).push({ x: 63, y: 36, to: "inc_halcyon_quad", tx: 1, ty: 17, label: "Walk east into Halcyon Quadrant" });
  (S.laundry.doors ||= []).push({ x: 7, y: 0, to: "inc_laundry_basement", tx: 8, ty: 8, label: "Descend to Laundromat Sub-Basement" });
  (S.meeting.doors ||= []).push({ x: 2, y: 0, to: "inc_church_crypt", tx: 8, ty: 8, label: "Slip behind the Vestibule Chancel" });
  (S.nursery.doors ||= []).push({ x: 11, y: 0, to: "inc_nursery_sublevel", tx: 9, ty: 9, label: "Descend to Nursery Sub-Level Zero" });
  (S.radiotower.doors ||= []).push({ x: 8, y: 0, to: "inc_radiotower_roof", tx: 9, ty: 8, label: "Climb to the Halcyon Array Crown" });
  (S.theater.doors ||= []).push({ x: 16, y: 4, to: "inc_undertone_booth", tx: 1, ty: 5, label: "Enter the Undertone Sound Booth" });
  (S.portal_lab.doors ||= []).push({ x: 9, y: 0, to: "inc_portal_core", tx: 10, ty: 9, label: "Step into the Aurora Portal Core" });
  (S.pale_corridor.doors ||= []).push({ x: 18, y: 4, to: "inc_pale_sanctum", tx: 1, ty: 5, label: "Enter the Pale Knight's Sanctum" });

  Object.assign(S, {
    inc_halcyon_quad: {
      name: "Halcyon East Quadrant · Unenrolled Grounds",
      w: 46,
      h: 34,
      base: "grey",
      bg: "#13151a",
      tint: "rgba(150,175,215,.08)",
      monster: "clump",
      hounds: [[13, 15], [31, 15], [13, 21], [31, 21], [23, 28]],
      houndLine: "A Halcyon Hall Monitor Swarm intercepts your sleeve and stamps DETENTION on your wrist.",
      r: [
        [1, 16, 44, 2, "road"],
        [8, 10, 2, 8, "path"],
        [22, 10, 3, 23, "path"],
        [36, 10, 2, 8, "path"],
        [18, 13, 10, 6, "stone"],
      ],
      b: [
        { x: 5, y: 5, w: 8, h: 5, name: "Vessel Dormitory", to: "inc_vessel_dormitory", c: "#343b4a", roof: "#191d26" },
        { x: 19, y: 5, w: 9, h: 5, name: "Halcyon Trophy Hall", to: "inc_trophy_hall", c: "#4e3c28", roof: "#261d12" },
        { x: 33, y: 5, w: 8, h: 5, name: "East Field Bleachers", to: "inc_bleachers_void", c: "#32443a", roof: "#16211c" },
        { x: 19, y: 20, w: 9, h: 5, name: "Noor's Quiet House", to: "inc_noor_house", c: "#43344a", roof: "#201725" },
      ],
      props: [
        ["lampost", 16, 14], ["lampost", 29, 14], ["lampost", 16, 19], ["lampost", 29, 19],
        ["tree", 3, 12], ["tree", 42, 12], ["tree", 3, 23], ["tree", 42, 23],
        ["bench", 12, 18], ["bench", 34, 18], ["monument", 23, 14],
      ],
      npcs: [
        npc("inc_quad_monitor", null, "Transfer Senior Caleb", 17, 17, "inc-vessel", [
          "Half the seniors got reassigned straight out of fourth period into empty neighborhoods with painted mailboxes.",
        ], { look: { c: "#3a455a", a: "#f2e6c8", st: 3, sk: 2, h: "#28221d", e: "#234", f: "hoodie" } }),
        npc("inc_quad_runner", "Devon", "Devon (Practice Track)", 28, 17, "inc-adored", [
          "The bleachers still echo even when zero bodies sit in the aluminum rows.",
        ]),
      ],
      doors: [
        { x: 0, y: 17, to: "broken", tx: 62, ty: 36, label: "Return west to the Broken World" },
        { x: 23, y: 33, to: "inc_quarry_pit", tx: 16, ty: 1, label: "Descend to the Salt Quarry Pit" },
      ],
    },

    inc_vessel_dormitory: {
      name: "Vessel Dormitory · Hall B",
      room: 1,
      w: 18,
      h: 10,
      base: "carpet",
      bg: "#13161e",
      props: [["mattress", 3, 3], ["mattress", 12, 3], ["cabinet", 7, 2], ["cabinet", 10, 2], ["desk", 4, 7]],
      npcs: [
        npc("inc_vessel_warden", null, "Dorm Proctor Lena", 8, 5, "inc-vessel", [
          "Twelve spare names hang on the coat pegs inside. Nobody picks their own sleeve by choice anymore.",
        ], { look: { c: "#34425c", a: "#e4ebf4", st: 5, sk: 1, h: "#1d1a20", e: "#224", f: "coat" } }),
        npc("inc_vessel_sleeper", "Brad", "Brad (Top Bunk)", 13, 6, "inc-only-child", [
          "Check under your mattress for spare school sweaters before sleeping.",
        ]),
      ],
      doors: [],
    },

    inc_trophy_hall: {
      name: "Halcyon Trophy Hall · Golden Cases",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#19130b",
      props: [["cabinet", 3, 2], ["cabinet", 6, 2], ["cabinet", 12, 2], ["cabinet", 15, 2], ["statue", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("inc_trophy_curator", "Dolly", "Dolly (Glass Display)", 9, 4, "inc-adored", [
          "Every plaque in the case says MOST LOVED in brass letters so thin you could slice apples on them.",
        ]),
        npc("inc_trophy_janitor", "Ivy", "Ivy Calder (Polish Cloth)", 13, 6, "inc-leash", [
          "Eleven thousand trophies and only three people ever learned their classmates' middle names.",
        ]),
      ],
      doors: [],
    },

    inc_bleachers_void: {
      name: "East Field Bleachers · Overlook on Void",
      room: 1,
      w: 18,
      h: 10,
      base: "void",
      bg: "#0e1312",
      props: [["bench", 3, 2], ["bench", 6, 2], ["bench", 11, 2], ["bench", 14, 2], ["lampost", 2, 7], ["lampost", 15, 7]],
      npcs: [
        npc("inc_bleacher_twin", "Mark", "Mark (Fifth Row)", 6, 5, "inc-void", [
          "Sit up here past dusk and you can hear both halves of the argument from two seasons ago.",
        ]),
        npc("inc_bleacher_friend", "Timothy", "Timothy (Top Row)", 12, 5, "inc-best-friends", [
          "Best friends don't need an audience on the field. Just a thermos on the cold aluminum.",
        ]),
      ],
      doors: [],
    },

    inc_noor_house: {
      name: "Noor's Quiet House · KEEP OUT",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#161118",
      props: [["table", 8, 5], ["sofa", 3, 3], ["plant", 14, 2], ["desk", 12, 2], ["book", 4, 7]],
      npcs: [
        npc("inc_noor_self", "Noor", "Noor (Kitchen Table)", 8, 3, "inc-only-child", [
          "Nobody wrote THIS MEANS NOOR with malice this time—it's just where I keep my soup spoons and red yarn.",
        ]),
        npc("inc_noor_guest", "Kaina", "Kaina (Visiting)", 12, 6, "inc-wall-of-string", [
          "Turns out a wall of string makes an okay scarf once you stop pinning suspects to it.",
        ]),
      ],
      doors: [],
    },

    inc_quarry_pit: {
      name: "Salt Quarry Pit · Old Cutting Floor",
      w: 34,
      h: 20,
      base: "canyon",
      bg: "#141010",
      tint: "rgba(210,145,105,.09)",
      monster: "clump",
      hounds: [[8, 8], [24, 8], [16, 16]],
      houndLine: "A Chiseled Brine-Slag lumbers out from the quarry shelf and blocks the climb.",
      r: [
        [15, 1, 3, 17, "stone"],
        [6, 12, 22, 2, "path"],
      ],
      b: [
        { x: 12, y: 6, w: 9, h: 5, name: "Pia's Cleaver Forge", to: "inc_cleaver_forge", c: "#4d2f28", roof: "#261512" },
      ],
      props: [["monument", 5, 5], ["monument", 28, 5], ["fire", 9, 13], ["fire", 24, 13], ["lampost", 13, 14], ["lampost", 20, 14]],
      npcs: [
        npc("inc_quarry_foreman", null, "Quarryman Taro", 14, 13, "inc-b2", [
          "Before Pia built the breakwater out west, every spare piece of quarry iron came straight out of this pit.",
        ], { look: { c: "#5a3d30", a: "#f0dcc8", st: 6, sk: 3, h: "#221a16", e: "#211", f: "apron" } }),
      ],
      doors: [{ x: 16, y: 0, to: "inc_halcyon_quad", tx: 23, ty: 32, label: "Climb back up to Halcyon Quadrant" }],
    },

    inc_cleaver_forge: {
      name: "Pia's Cleaver Forge · Anvil Pit",
      room: 1,
      w: 18,
      h: 10,
      base: "kiln",
      bg: "#1a0e0c",
      props: [["kilnring", 4, 2], ["fire", 13, 2], ["table", 9, 6], ["desk", 4, 6]],
      npcs: [
        npc("inc_forge_pia", "Pia", "Pia (Early Anvil)", 9, 4, "inc-b2", [
          "Four years of swallowed sentences beaten flat at nine hundred degrees. Holds an edge against anything tidal.",
        ]),
        npc("inc_forge_wren", "Wren", "Wren (Quench Tank)", 13, 6, "inc-b2", [
          "Quench the blade in plain rainwater, never brine.",
        ]),
      ],
      doors: [],
    },

    inc_laundry_basement: {
      name: "Laundromat Sub-Basement · Bleed Drain",
      room: 1,
      w: 17,
      h: 10,
      base: "lino",
      bg: "#10141a",
      props: [["washer", 3, 2], ["washer", 5, 2], ["washer", 11, 2], ["washer", 13, 2], ["tank", 8, 2], ["lampost", 3, 7]],
      npcs: [
        npc("inc_laundry_tech", "Himo", "Himo (Drain Valve)", 6, 5, "inc-plan-b", [
          "Spin cycle three washes out everything except handwritten margin notes in permanent blue ink.",
        ]),
        npc("inc_laundry_ghost", null, "Basement Washer #0", 12, 5, "inc-static", [
          "Thumping evenly behind dry drywall—two socks and half a static warning.",
        ], { art: "washer", verb: "Listen to" }),
      ],
      doors: [{ x: 8, y: 9, to: "laundry", tx: 7, ty: 2, label: "Climb back up to Laundromat" }],
    },

    inc_church_crypt: {
      name: "Vestibule Chancel Crypt · Apology Ledger",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#141016",
      props: [["bench", 3, 4], ["bench", 13, 4], ["book", 8, 2], ["fire", 5, 2], ["fire", 11, 2]],
      npcs: [
        npc("inc_crypt_pastor", null, "Sexton Gideon", 8, 4, "inc-sponsor", [
          "Nobody takes confession under fluorescence anymore—just leaves unsaid names on the slate.",
        ], { look: { c: "#3f3848", a: "#eae2d2", st: 5, sk: 2, h: "#88848c", e: "#223", f: "robe" } }),
        npc("inc_crypt_penitent", "Ena", "Ena (Cold Candle)", 5, 6, "inc-sorry", [
          "Saying sorry after you broke the clock doesn't mend the gears, only frees your hands to clean up the glass.",
        ]),
      ],
      doors: [{ x: 8, y: 9, to: "meeting", tx: 2, ty: 1, label: "Return up to Church Vestibule" }],
    },

    inc_nursery_sublevel: {
      name: "Nursery Sub-Level Zero · Glass Incubators",
      room: 1,
      w: 19,
      h: 11,
      base: "glass",
      bg: "#0b151a",
      props: [["tank", 3, 2], ["tank", 6, 2], ["tank", 12, 2], ["tank", 15, 2], ["tube", 9, 2], ["desk", 4, 7]],
      npcs: [
        npc("inc_sub_nurse", "Eri", "Eri (Sub-Level Zero)", 6, 5, "inc-remade", [
          "This is where they measured whose knees would break first if we refused to sing in unison.",
        ]),
        npc("inc_sub_record", null, "Broken Incubator Log", 13, 5, "inc-b2", [
          "SERIAL 000: DECOMMISSIONED AFTER PATIENT BIT THROUGH RUBBER GLOVES.",
        ], { art: "screen", verb: "Inspect" }),
      ],
      doors: [{ x: 9, y: 10, to: "nursery", tx: 11, ty: 2, label: "Back up to Nursery Floor" }],
    },

    inc_radiotower_roof: {
      name: "Halcyon Array Crown · Lightning Deck",
      room: 1,
      w: 18,
      h: 10,
      base: "stone",
      bg: "#0e1218",
      props: [["tower", 9, 3], ["screen", 3, 2], ["screen", 14, 2], ["lampost", 2, 7], ["lampost", 15, 7]],
      npcs: [
        npc("inc_roof_operator", "Raven", "Raven (Antenna Deck)", 6, 5, "inc-static", [
          "Up above the static layer, all six pirate channels fade into wind and gulls.",
        ]),
        npc("inc_roof_signal", null, "Shortwave Beacon", 12, 5, "inc-b1a1", [
          "Transmitting clean carrier wave on 44.0 MHz—zero vocal track attached.",
        ], { art: "screen", verb: "Tune" }),
      ],
      doors: [{ x: 9, y: 9, to: "radiotower", tx: 8, ty: 2, label: "Climb down to Halcyon Radio" }],
    },

    inc_undertone_booth: {
      name: "Undertone Sound Booth · Monitor B",
      room: 1,
      w: 17,
      h: 10,
      base: "office",
      bg: "#12101a",
      props: [["screen", 3, 2], ["screen", 13, 2], ["desk", 8, 2], ["seat", 5, 6], ["seat", 11, 6]],
      npcs: [
        npc("inc_ut_engineer", null, "Sound Mixer Kenji", 6, 4, "undertone-ep01", [
          "Channel Five plays clean in the headphones only if four voices stay out of tune on purpose.",
        ], { look: { c: "#34324e", a: "#e4d8ff", st: 4, sk: 2, h: "#1a1820", e: "#234", f: "hoodie" } }),
        npc("inc_ut_vocal", null, "Fifth Mic Stand", 12, 5, "undertone-ep02", [
          "Taped across the base: DO NOT FEED REVERB TO THE HOUSE.",
        ], { art: "rack", verb: "Inspect" }),
      ],
      doors: [
        { x: 0, y: 5, to: "theater", tx: 15, ty: 4, label: "Back out onto Undertone Stage" },
        { x: 8, y: 0, to: "inc_undertone_vault", tx: 9, ty: 8, label: "Open the Master Tape Vault" },
      ],
    },

    inc_undertone_vault: {
      name: "Undertone Master Tape Vault",
      room: 1,
      w: 18,
      h: 10,
      base: "void",
      bg: "#0e0c14",
      props: [["shelf", 3, 2], ["shelf", 6, 2], ["shelf", 11, 2], ["shelf", 14, 2], ["table", 9, 6], ["printer", 14, 7]],
      npcs: [
        npc("inc_ut_archivist", "Vera", "Vera (Reel Three)", 9, 4, "undertone-ep03", [
          "We spliced every stage monitor back together without the crowd track. Listen—now it actually sounds like three kids in a garage.",
        ]),
        npc("inc_ut_listener", "Cosmi", "Cosmi (Tape Splicer)", 5, 6, "undertone-ep03", [
          "Splice block B holds forty seconds of honest breathing.",
        ]),
      ],
      doors: [{ x: 9, y: 9, to: "inc_undertone_booth", tx: 8, ty: 1, label: "Back to Monitor Booth" }],
    },

    inc_portal_core: {
      name: "Aurora Portal Core · Containment Ring",
      room: 1,
      w: 20,
      h: 11,
      base: "glass",
      bg: "#09121b",
      tint: "rgba(90,220,255,.11)",
      props: [["tube", 3, 2], ["tube", 16, 2], ["screen", 5, 2], ["screen", 14, 2], ["monument", 4, 7]],
      npcs: [
        npc("inc_aurora_boss_npc", null, "The Aurora Rift Anchor", 10, 4, "inc-experiment", [
          "Cold green current hums out of an unsealed portal core where three realms tried to share one door.",
        ], { art: "kilnring", verb: "Face", boss: "aurora_portal_boss" }),
        npc("inc_aurora_tech", null, "Technician Nori", 15, 6, "inc-experiment", [
          "Take the insulated grounding rod off the console—it interrupts rift feedback cleanly.",
        ], { giveWeapon: "aurora_portal_rod", look: { c: "#264e5a", a: "#ccf4ff", st: 4, sk: 2, h: "#1c2026", e: "#235", f: "coat" } }),
      ],
      doors: [{ x: 10, y: 10, to: "portal_lab", tx: 9, ty: 2, label: "Step out to Portal Lab" }],
    },

    inc_pale_sanctum: {
      name: "The Pale Knight's Sanctum · East Reach",
      room: 1,
      w: 20,
      h: 11,
      base: "ash",
      bg: "#120c10",
      tint: "rgba(255,220,190,.08)",
      props: [["armor", 3, 2], ["armor", 16, 2], ["fire", 5, 7], ["fire", 14, 7], ["monument", 9, 2]],
      npcs: [
        npc("inc_pale_boss_npc", null, "The Pale Rider's Proxy", 10, 4, "inc-conquest", [
          "White linen armor stitched from unconquered pages, holding one iron stirrup.",
        ], { art: "statue", verb: "Face", boss: "pale_knight_boss" }),
        npc("inc_pale_herald", "Chimera", "Chimera (Broken Stirrup)", 5, 6, "inc-conquest", [
          "Catch the bridle-whip off the marble stand—every crack breaks an oath of obedience.",
        ], { giveWeapon: "pale_bridle_whip" }),
      ],
      doors: [
        { x: 0, y: 5, to: "pale_corridor", tx: 17, ty: 4, label: "Back west to Pale Corridor" },
        { x: 19, y: 5, to: "inc_pale_stable", tx: 1, ty: 5, label: "Enter the Pale Stable" },
      ],
    },

    inc_pale_stable: {
      name: "The Pale Stable · Empty Stall",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#141010",
      props: [["bench", 4, 2], ["bench", 13, 2], ["plate", 9, 3], ["lampost", 2, 7], ["lampost", 15, 7]],
      npcs: [
        npc("inc_stable_keeper", null, "Groom Hal", 9, 5, "inc-last-rites", [
          "No pale horse left in stall four—only an unbuckled saddle and oats still dry in the bucket.",
        ], { look: { c: "#54473d", a: "#f2e8d6", st: 5, sk: 2, h: "#78726a", e: "#221", f: "coat" } }),
        npc("inc_stable_witness", "Ena", "Ena (Open Gate)", 5, 6, "inc-conquest", [
          "Four horsemen down to zero saddles. Leave the latch undone.",
        ]),
      ],
      doors: [{ x: 0, y: 5, to: "inc_pale_sanctum", tx: 18, ty: 5, label: "Back to Pale Sanctum" }],
    },
  });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });
  IN.relics.push(
    R("r_quad_hallpass", "inc_halcyon_quad", 22, 16, "Cancelled Quadrant Hall Pass", "Voided in blue grease-pencil across the word PERMANENT.", "inc-vessel"),
    R("r_vessel_tag", "inc_vessel_dormitory", 12, 6, "Hall B Spare Locker Tag", "Blank brass tag nobody is forced to punch a name onto anymore.", "inc-vessel"),
    R("r_trophy_plaque", "inc_trophy_hall", 13, 4, "Cracked Most-Loved Plaque", "Gilded tin bent in half over an empty gymnasium locker.", "inc-adored"),
    R("r_bleacher_cushion", "inc_bleachers_void", 9, 6, "Cold Bleacher Ticket", "No section number, just midnight grass stains.", "inc-best-friends"),
    R("r_noor_yarn_spool", "inc_noor_house", 6, 6, "Red Knitting Spool", "Turned into half a scarf instead of a wall diagram.", "inc-only-child"),
    R("r_quarry_chalk_block", "inc_quarry_pit", 18, 13, "Raw Seam Chalk", "Quarried thirty feet under Halcyon before the siren arrived.", "inc-b2"),
    R("r_forge_quench_tong", "inc_cleaver_forge", 7, 5, "Quench-Cooled Forge Tongs", "Smells like hot iron and clean rain.", "inc-b2"),
    R("r_drain_ink_bottle", "inc_laundry_basement", 9, 6, "Unbleached Ink Jar", "Survived six wash cycles in a zipped pocket.", "inc-plan-b"),
    R("r_crypt_candle_stub", "inc_church_crypt", 11, 6, "Unlit Votive Stub", "Wick pinched dry beside an open apology notebook.", "inc-sorry"),
    R("r_incubator_badge", "inc_nursery_sublevel", 14, 6, "Decommissioned Serial Plate", "Stamped 000 — RELEASED TO OUTER SEAM.", "inc-remade"),
    R("r_array_insulator", "inc_radiotower_roof", 8, 6, "Glass Lightning Insulator", "Clear green ceramic humming only with real wind.", "inc-static"),
    R("r_undertone_cassette", "inc_undertone_vault", 13, 4, "Monitor B Splice Reel", "Four honest harmonies recorded without reverb.", "undertone-ep03"),
    R("r_aurora_capacitor", "inc_portal_core", 14, 6, "Grounded Rift Capacitor", "Warm cobalt coil discharged completely into sand.", "inc-experiment"),
    R("r_pale_stirrup", "inc_pale_stable", 12, 5, "Unbuckled Iron Stirrup", "Left hanging on an empty stall post with zero riders left.", "inc-conquest"),
  );

  IN.quest.push(
    {
      id: "hw_quadrant",
      title: "The Unenrolled Quad",
      who: "inc_quad_monitor",
      goal: "Cross the east edge of the Broken World into Halcyon East Quadrant.",
      say: "Past the eastern chalk line you can still see the phantom dorms and Trophy Hall where Halcyon kept its spare names on coat hooks. Walk the quad—and head south into the Salt Quarry if you want to see where Pia forged her cleaver.",
      btn: "Survey the quad",
      story: "inc-vessel",
    },
    {
      id: "hw_quarry",
      title: "Rainwater Quench",
      who: "inc_forge_pia",
      goal: "Descend south from Halcyon Quadrant into the Salt Quarry and visit Pia's Cleaver Forge.",
      say: "Everything we used on the breakwater started at this anvil. Never quench salt-steel in brine—use clean water and keep moving.",
      btn: "Temper the steel",
      story: "inc-b2",
    },
    {
      id: "hw_sublevels",
      title: "Four Sub-Basements",
      who: "inc_sub_nurse",
      goal: "Explore the new north wings off Laundry, Church, Radiotower, and Nursery Sub-Level Zero.",
      say: "Below every bright hallway in Halcyon there's an unglamorous utility room where nobody pretended the work was clean. Log the Serial Zero file and take the lift back up.",
      btn: "File Serial Zero",
      story: "inc-remade",
    },
    {
      id: "hw_undertone",
      title: "Fifth Monitor Truth",
      who: "inc_ut_archivist",
      goal: "Slip east from Undertone Stage through Monitor Booth B to the Master Tape Vault.",
      say: "Take the vocal monitor off reverb and listen to Reel Three. Three honest voices beat an enchanted PA system every night of the week.",
      btn: "Archive Reel Three",
      story: "undertone-ep03",
    },
    {
      id: "hw_aurora",
      title: "Ground the Aurora Rift",
      who: "inc_aurora_tech",
      goal: "Climb north out of Portal Lab into the Aurora Portal Core.",
      say: "Grab the grounding rod off the desk and discharge the Aurora Rift Anchor before it stitches two realms back together.",
      btn: "Ground the core",
      story: "inc-experiment",
    },
    {
      id: "hw_pale",
      title: "Empty Pale Stall",
      who: "inc_stable_keeper",
      goal: "Walk east from the Pale Corridor through the Pale Sanctum into the Pale Stable.",
      say: "Zero riders, zero mandates, one empty wooden stall. Leave the stable door unlatched on your way back to the sun.",
      btn: "Leave the latch open",
      story: "inc-conquest",
    },
  );
}
