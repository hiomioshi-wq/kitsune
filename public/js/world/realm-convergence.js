// Kitsune Convergence — 16 walkable scenes, all 24 chapters
// (orig-convergence-1..20, orig-convergence-blackwood-1..2, orig-convergence-23..24),
// 12 relics, 8 quests, 3 bosses, 2 weapons, and 4 interactive realm activities.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const CONV_LOOK = (c, a, h = "#2a1e38") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

export const CONVERGENCE = {
  id: "convergence",
  title: "The Kitsune Convergence",
  sub: "24 Chapters · The Last Station, Afterlight & Blackwood Refrain",
  series: "convergence",
  start: ["conv_station", 12, 16],
  respawn: ["conv_station", 12, 12],
  accent: "#ff9e5e",
  bg: "#120d1f",
  deathWord: "Unwritten by the Hush",
  endStory: "orig-convergence-24",
  doneGoal: "Hold the shared Afterlight Refrain alongside Sasha & Velvette and name the Hush.",
  deathBy: npc("conv_death", "Echo of the Hush", 0, 0, "orig-convergence-7", [], { look: CONV_LOOK("#1a1026", "#ff9e5e") }),
  deathLine: (n, t) => `${t} Drift #${n + 1}. Keep your own name spoken aloud when the Last Station dims.`,
  intro: "Every Kitsune world's roads meet under one roof at the Last Station, then climb through a star seam to Afterlight.",
  ending: "Blackwood's bell, Calypso's chord, and Afterlight's roots hold steady together. The Hush loses its hold on every named shore.",
  scenes: {
    conv_station: {
      name: "Convergence · The Last Station",
      w: 24,
      h: 18,
      base: "hubfloor",
      bg: "#120d1f",
      tint: "rgba(255,158,94,.08)",
      monster: "follower",
      hounds: [[5, 5], [18, 5], [5, 13]],
      houndLine: "A nameless paper-moth shadow tries to brush the station ticket out of your hand.",
      r: [
        [11, 0, 2, 18, "path"],
        [0, 8, 24, 2, "path"],
        [8, 6, 8, 5, "stone"],
      ],
      props: [["lampost", 8, 6], ["lampost", 15, 6], ["bench", 8, 11], ["bench", 15, 11]],
      npcs: [
        npc("conv_aya", "Aya (Night Bus Driver)", 10, 8, "orig-convergence-1", [
          "Headlights are still warm—three worlds pulled into Platform One at the same stroke of midnight.",
        ], { look: CONV_LOOK("#2b2440", "#ffd878") }),
        npc("conv_mara", "Mara (Holding Calypso's Bell)", 14, 8, "orig-convergence-9", [
          "Follow Eli north into the Map Hall, Anya east to the Greenhouse, or Rook west toward the clapperless bell.",
        ], { look: CONV_LOOK("#1c4a6e", "#9fe8ff") }),
        npc("conv_board", "Convergence Route Board", 12, 6, "orig-convergence-1", [
          "Sync the flapping destination tiles for all joining worlds at once.",
        ], { art: "board", verb: "Sync", look: CONV_LOOK("#ff9e5e", "#ffe8b0") }),
      ],
      doors: [
        { x: 11, y: 0, to: "conv_map_hall", tx: 10, ty: 14, label: "North to Map That Ate the Roads" },
        { x: 12, y: 0, to: "conv_map_hall", tx: 10, ty: 14, label: "North to Map That Ate the Roads" },
        { x: 23, y: 8, to: "conv_greenhouse", tx: 1, ty: 8, label: "East to The Last Greenhouse" },
        { x: 0, y: 8, to: "conv_bell_platform", tx: 18, ty: 8, label: "West to The Bell Between Worlds" },
        { x: 11, y: 17, to: "conv_star_seam", tx: 11, ty: 1, label: "South down to The Starless Roof" },
        { x: 12, y: 17, to: "conv_star_seam", tx: 11, ty: 1, label: "South down to The Starless Roof" },
      ],
    },
    conv_map_hall: {
      name: "Convergence · The Map That Ate the Roads",
      room: 1,
      w: 20,
      h: 16,
      base: "paper",
      bg: "#1b141a",
      r: [[3, 3, 14, 10, "wood"]],
      props: [["table", 10, 4], ["shelf", 3, 2], ["shelf", 16, 2], ["bench", 5, 11]],
      npcs: [
        npc("conv_eli", "Eli the Map-Walker", 7, 7, "orig-convergence-2", [
          "The living vellum rolled every highway on top of this concourse. Help trace the ink south before it folds again.",
        ], { look: CONV_LOOK("#4a3820", "#ffe8b0") }),
        npc("conv_road_scribe", "Restored Route Scribe", 13, 7, "orig-convergence-12", [
          "Almost every spur road grew cleanly back—save one dark lantern crossing waiting north.",
        ], { look: CONV_LOOK("#2f3c4e", "#ffd878") }),
      ],
      doors: [
        { x: 10, y: 15, to: "conv_station", tx: 11, ty: 1, label: "South to The Last Station" },
        { x: 10, y: 0, to: "conv_seed_pages", tx: 10, ty: 14, label: "North to Seed Between Pages" },
      ],
    },
    conv_bell_platform: {
      name: "Convergence · The Bell Between Worlds",
      w: 20,
      h: 16,
      base: "stone",
      bg: "#0e0c18",
      r: [[0, 7, 20, 2, "path"], [2, 2, 5, 3, "pool"]],
      props: [["monument", 6, 5], ["lampost", 14, 5], ["bench", 10, 11]],
      npcs: [
        npc("conv_rook", "Rook by the Clapperless Bell", 7, 7, "orig-convergence-3", [
          "Without its tongue, the iron bell still catches every echo rolling out of the drowned shore west.",
        ], { look: CONV_LOOK("#2c243a", "#e8d8ff") }),
        npc("conv_lost_tide", "Lost-Things Sweeper", 14, 8, "orig-convergence-4", [
          "Black harbor drift piles unsent envelopes, theater tickets, and shadows along the platform edge.",
        ], { look: CONV_LOOK("#1a2434", "#9fe8ff") }),
      ],
      doors: [
        { x: 19, y: 8, to: "conv_station", tx: 1, ty: 8, label: "East to The Last Station" },
        { x: 0, y: 8, to: "conv_hush_shore", tx: 18, ty: 8, label: "West into Name Beneath the Song" },
      ],
    },
    conv_greenhouse: {
      name: "Convergence · The Last Greenhouse",
      room: 1,
      w: 20,
      h: 16,
      base: "meadow",
      bg: "#0e1d14",
      r: [[2, 6, 16, 4, "path"], [4, 2, 12, 3, "glass"]],
      props: [["tree", 4, 2], ["tree", 15, 2], ["bench", 6, 12]],
      npcs: [
        npc("conv_anya", "Anya the Greenhouse Keeper", 7, 7, "orig-convergence-5", [
          "The roots knit right across torn ink between broken train lines if we water them with remembered names.",
        ], { look: CONV_LOOK("#2f5c3e", "#d8ffe8") }),
        npc("conv_niko", "Niko with the Brass Seed", 13, 7, "orig-convergence-5", [
          "It warms in your palm whenever someone refuses to be forgotten.",
        ], { look: CONV_LOOK("#5c4624", "#ffe8b0") }),
        npc("conv_seed", "Brass-Root Sapling", 10, 5, "orig-convergence-5", [
          "Press warm greenhouse water around the brass roots sprouting between rail ties.",
        ], { art: "monument", verb: "Tend", look: CONV_LOOK("#5cf0a8", "#fff0c0") }),
      ],
      doors: [
        { x: 0, y: 8, to: "conv_station", tx: 22, ty: 8, label: "West to The Last Station" },
        { x: 19, y: 8, to: "conv_root_door", tx: 1, ty: 8, label: "East through Door at the Root" },
      ],
    },
    conv_root_door: {
      name: "Convergence · The Door at the Root",
      room: 1,
      w: 20,
      h: 16,
      base: "wood",
      bg: "#140e18",
      r: [[6, 4, 8, 8, "rift"]],
      props: [["tree", 4, 3], ["tree", 15, 3], ["bench", 10, 12]],
      npcs: [
        npc("conv_root_echo", "Voice Behind the Root Door", 10, 7, "orig-convergence-6", [
          "Take Niko's Brass-Seed Convergence Staff—carry it when facing the Tide of the Hush.",
        ], { giveWeapon: "conv_brass_seed_staff", look: CONV_LOOK("#4a2e46", "#ffb88c") }),
      ],
      doors: [{ x: 0, y: 8, to: "conv_greenhouse", tx: 18, ty: 8, label: "West back to The Last Greenhouse" }],
    },
    conv_hush_shore: {
      name: "Convergence · Name Beneath the Song",
      w: 20,
      h: 16,
      base: "blackout",
      bg: "#080610",
      tint: "rgba(180,120,255,.1)",
      r: [[4, 3, 12, 10, "void"], [0, 7, 20, 2, "stone"], [9, 7, 2, 9, "stone"]],
      props: [["lampost", 4, 3], ["lampost", 15, 3], ["monument", 15, 11]],
      npcs: [
        npc("conv_chorus", "Chorus of Many Shores", 7, 8, "orig-convergence-8", [
          "Every shoreline hums one bar together while the Hush tugs stars right down out of the dome.",
        ], { look: CONV_LOOK("#302854", "#dfe8ff") }),
        npc("conv_tide_boss", "The Tide of Hush", 11, 5, "orig-convergence-7", [
          "A surging ink-black swell pulling names off station boards and harbor bells alike.",
        ], { art: "monument", verb: "Refuse", boss: "conv_tide_of_hush" }),
      ],
      doors: [
        { x: 19, y: 8, to: "conv_bell_platform", tx: 1, ty: 8, label: "East back to The Bell Between Worlds" },
        { x: 10, y: 15, to: "conv_first_morning", tx: 10, ty: 1, label: "South to The First Morning" },
      ],
    },
    conv_first_morning: {
      name: "Convergence · The First Morning",
      w: 20,
      h: 16,
      base: "meadow",
      bg: "#162028",
      r: [[3, 3, 14, 10, "gold"], [9, 0, 2, 16, "path"]],
      props: [["tree", 4, 4], ["tree", 15, 4], ["bench", 10, 11]],
      npcs: [
        npc("conv_dawn", "Dawn Road Guide", 10, 7, "orig-convergence-10", [
          "Every world goes home along a morning lane of its own—yet one seed carried past morning grows into Afterlight.",
        ], { look: CONV_LOOK("#5c4420", "#fff4c0") }),
      ],
      doors: [{ x: 10, y: 0, to: "conv_hush_shore", tx: 10, ty: 14, label: "North back to Name Beneath the Song" }],
    },
    conv_seed_pages: {
      name: "Convergence · Seed Between Pages",
      room: 1,
      w: 20,
      h: 16,
      base: "paper",
      bg: "#12101e",
      r: [[5, 4, 10, 8, "white"], [8, 6, 4, 4, "rift"]],
      props: [["shelf", 4, 2], ["shelf", 15, 2], ["lampost", 10, 12]],
      npcs: [
        npc("conv_miso", "Miso (Flameless Lantern)", 10, 7, "orig-convergence-13", [
          "Look at the lantern shadow on the vellum floor—it opens straight above Calypso and the star sea.",
        ], { look: CONV_LOOK("#3a2a4c", "#ffe8b0") }),
      ],
      doors: [{ x: 10, y: 15, to: "conv_map_hall", tx: 10, ty: 1, label: "South back to Map That Ate the Roads" }],
    },
    conv_star_seam: {
      name: "Convergence · The Starless Roof",
      w: 22,
      h: 16,
      base: "void",
      bg: "#070610",
      r: [[10, 0, 2, 16, "stone"], [0, 7, 22, 2, "rift"]],
      props: [["lampost", 6, 4], ["lampost", 15, 4], ["monument", 6, 11]],
      npcs: [
        npc("conv_climber", "Sky-Seam Climber", 11, 7, "orig-convergence-14", [
          "Above the broken roof stretches a whole quiet ocean of unplotted stars—Afterlight lies just past the seam south.",
        ], { look: CONV_LOOK("#263052", "#9fe8ff") }),
      ],
      doors: [
        { x: 11, y: 0, to: "conv_station", tx: 11, ty: 16, label: "North to The Last Station" },
        { x: 0, y: 8, to: "conv_cartographer", tx: 18, ty: 8, label: "West to The Cartographer Below" },
        { x: 21, y: 8, to: "conv_empty_world", tx: 1, ty: 8, label: "East into The Empty World" },
        { x: 11, y: 15, to: "conv_afterlight", tx: 12, ty: 1, label: "South down into Afterlight Square" },
      ],
    },
    conv_cartographer: {
      name: "Convergence · The Cartographer Below",
      room: 1,
      w: 20,
      h: 16,
      base: "paper",
      bg: "#0e0c18",
      r: [[4, 3, 12, 10, "marble"]],
      props: [["desk", 4, 3], ["cabinet", 15, 3], ["bench", 6, 12]],
      npcs: [
        npc("conv_carto", "Old Compass Witness", 7, 8, "orig-convergence-18", [
          "He redraws erased towns from memory—remind him gently that sharing a song needn't summon the dark back.",
        ], { look: CONV_LOOK("#3e3a4c", "#dfe8ff") }),
        npc("conv_carto_boss", "The Faceless Cartographer", 11, 5, "orig-convergence-15", [
          "An ink-robed architect unrolling entire star seas across marble surveying tables.",
        ], { art: "monument", verb: "Remember", boss: "conv_faceless_cartographer" }),
      ],
      doors: [{ x: 19, y: 8, to: "conv_star_seam", tx: 1, ty: 8, label: "East back to The Starless Roof" }],
    },
    conv_empty_world: {
      name: "Convergence · The Empty World & First Door",
      room: 1,
      w: 20,
      h: 16,
      base: "white",
      bg: "#1a1824",
      r: [[4, 4, 12, 8, "meadow"], [8, 6, 4, 4, "wood"]],
      props: [["bench", 5, 3], ["lampost", 14, 3], ["table", 10, 11]],
      npcs: [
        npc("conv_window", "Window-Keeper", 7, 7, "orig-convergence-16", [
          "One painted wooden frame appeared the instant Niko pressed the brass seed into blank soil.",
        ], { look: CONV_LOOK("#4a586a", "#ffe8b0") }),
        npc("conv_guest", "Guest at the First Door", 13, 7, "orig-convergence-17", [
          "We brought teacups, garden chalk, and one warm coat button so the blank room would ask us to stay.",
        ], { look: CONV_LOOK("#5c3a44", "#ffe0f0") }),
      ],
      doors: [{ x: 0, y: 8, to: "conv_star_seam", tx: 20, ty: 8, label: "West back to The Starless Roof" }],
    },
    conv_afterlight: {
      name: "Convergence · Afterlight Square",
      w: 24,
      h: 18,
      base: "meadow",
      bg: "#101622",
      tint: "rgba(255,216,120,.08)",
      monster: "follower",
      hounds: [[6, 4], [18, 4], [6, 13]],
      houndLine: "A pale Hush silhouette reaches for the brass root-lanterns in the square.",
      r: [
        [11, 0, 2, 18, "path"],
        [0, 8, 24, 2, "path"],
        [8, 6, 8, 5, "gold"],
      ],
      props: [["lampost", 8, 6], ["lampost", 15, 6], ["tree", 4, 13], ["bench", 15, 11]],
      npcs: [
        npc("conv_naming", "Afterlight Naming Circle", 10, 8, "orig-convergence-19", [
          "Say the world's chosen name aloud—Afterlight—so every new house holds fast against erasure.",
        ], { look: CONV_LOOK("#4a3820", "#ffe8b0") }),
        npc("conv_roots", "Root-Keeper of Every Story", 14, 8, "orig-convergence-20", [
          "West descends Blackwood's Stair; east lifts toward Undertone's Stage; south awaits the Blackwood Refrain.",
        ], { look: CONV_LOOK("#2f583a", "#d8ffe8") }),
        npc("conv_namebell", "Afterlight Naming Bell", 12, 6, "orig-convergence-20", [
          "Ring Afterlight's square chime to lock the root-wards down across all joining worlds.",
        ], { art: "monument", verb: "Name", look: CONV_LOOK("#ffd878", "#fff8d0") }),
      ],
      doors: [
        { x: 11, y: 0, to: "conv_star_seam", tx: 11, ty: 14, label: "North to The Starless Roof" },
        { x: 12, y: 0, to: "conv_star_seam", tx: 11, ty: 14, label: "North to The Starless Roof" },
        { x: 0, y: 8, to: "conv_bw_stair", tx: 18, ty: 8, label: "West to The Blackwood Stair" },
        { x: 23, y: 8, to: "conv_undertone_stage", tx: 1, ty: 8, label: "East to Stage Between Worlds" },
        { x: 11, y: 17, to: "conv_refrain_stage", tx: 11, ty: 1, label: "South to The Blackwood Refrain" },
        { x: 12, y: 17, to: "conv_refrain_stage", tx: 11, ty: 1, label: "South to The Blackwood Refrain" },
      ],
    },
    conv_bw_stair: {
      name: "Convergence · The Blackwood Stair",
      room: 1,
      w: 20,
      h: 16,
      base: "stone",
      bg: "#160a12",
      r: [[4, 3, 12, 10, "redhall"]],
      props: [["lampost", 4, 3], ["lampost", 15, 3], ["bench", 10, 12]],
      npcs: [
        npc("conv_sasha", "Sasha Vance", 7, 7, "orig-convergence-blackwood-1", [
          "That impossible spiral stairwell opened right underneath Blackwood's map table—and brought our names straight here.",
        ], { look: CONV_LOOK("#3a1220", "#ff8fb8") }),
        npc("conv_velvette", "Velvette", 13, 7, "orig-convergence-blackwood-1", [
          "The Hush wants the missing bell clapper west of here. Don't drop my spoon along the landing.",
        ], { look: CONV_LOOK("#241226", "#ffd0e4") }),
      ],
      doors: [
        { x: 19, y: 8, to: "conv_afterlight", tx: 1, ty: 8, label: "East back to Afterlight Square" },
        { x: 0, y: 8, to: "conv_bw_belltower", tx: 18, ty: 8, label: "West into Bell in the Bell Tower" },
      ],
    },
    conv_bw_belltower: {
      name: "Convergence · The Bell in the Bell Tower",
      room: 1,
      w: 20,
      h: 16,
      base: "tower",
      bg: "#0e0c18",
      r: [[6, 4, 8, 8, "stone"]],
      props: [["monument", 10, 4], ["lampost", 4, 11], ["lampost", 15, 11]],
      npcs: [
        npc("conv_clapper_watch", "Blackwood Clapper-Keeper", 10, 8, "orig-convergence-blackwood-2", [
          "Take the Afterlight Resonance Baton—pair this returned clapper with Sasha & Velvette's ward south of the square.",
        ], { giveWeapon: "conv_afterlight_baton", look: CONV_LOOK("#2c2440", "#ffd878") }),
      ],
      doors: [{ x: 19, y: 8, to: "conv_bw_stair", tx: 1, ty: 8, label: "East back to The Blackwood Stair" }],
    },
    conv_undertone_stage: {
      name: "Convergence · The Stage Between Worlds",
      room: 1,
      w: 20,
      h: 16,
      base: "partyf",
      bg: "#180c24",
      r: [[5, 3, 10, 8, "gold"]],
      props: [["screen", 6, 3], ["screen", 13, 3], ["bench", 10, 12]],
      npcs: [
        npc("conv_undertone", "Undertone Signal Tech", 10, 7, "orig-convergence-23", [
          "Broadcast patch locked: every world's chorus is feeding straight through the concert rig toward Afterlight!",
        ], { look: CONV_LOOK("#3c1a54", "#ff8fd8") }),
      ],
      doors: [{ x: 0, y: 8, to: "conv_afterlight", tx: 22, ty: 8, label: "West back to Afterlight Square" }],
    },
    conv_refrain_stage: {
      name: "Convergence · The Blackwood Refrain",
      room: 1,
      w: 22,
      h: 16,
      base: "marble",
      bg: "#080612",
      r: [[6, 3, 10, 10, "void"], [8, 5, 6, 6, "gold"]],
      props: [["lampost", 5, 3], ["lampost", 16, 3], ["lampost", 5, 12], ["lampost", 16, 12]],
      npcs: [
        npc("conv_ward_pair", "Sasha & Velvette (Shared Stage)", 7, 8, "orig-convergence-24", [
          "Blackwood's ward, Calypso's bell, and Afterlight's name all ring on one cue. Call the Hush out now!",
        ], { look: CONV_LOOK("#4a1828", "#ffb8d0") }),
        npc("conv_refrain", "Shared Refrain Ward", 14, 8, "orig-convergence-24", [
          "Set Blackwood's crimson chalk ward into the golden Afterlight circle.",
        ], { art: "monument", verb: "Bind", look: CONV_LOOK("#ff9e5e", "#fff4d0") }),
        npc("conv_hush_boss", "The Hush Between Worlds", 11, 5, "orig-convergence-24", [
          "A towering velvet silence attempting to erase the name of every gathered world at once.",
        ], { art: "monument", verb: "Refrain", boss: "conv_the_hush" }),
      ],
      doors: [{ x: 11, y: 0, to: "conv_afterlight", tx: 11, ty: 16, label: "North back to Afterlight Square" }],
    },
  },
  quest: [
    { id: "conv_q1", title: "Every Route Collides", who: "conv_aya", goal: "Meet Aya at The Last Station.", say: "Sync the Route Board, then inspect Eli's Map Hall north and Anya's Greenhouse east.", btn: "Punch ticket", story: "orig-convergence-1" },
    { id: "conv_q2", title: "The Brass Seed Roots", who: "conv_anya", goal: "Visit Anya inside The Last Greenhouse.", say: "Tend the Brass-Root Sapling and claim the Brass-Seed Staff behind the Root Door east.", btn: "Water roots", story: "orig-convergence-5" },
    { id: "conv_q3", title: "Chorus of Many Shores", who: "conv_rook", goal: "Cross west to The Bell Between Worlds and speak with Rook.", say: "Step further west to settle the Tide of Hush before it unthreads Platform One.", btn: "Hold the chorus", story: "orig-convergence-8" },
    { id: "conv_q4", title: "Across the Star Seam", who: "conv_climber", goal: "Descend south from The Last Station to The Starless Roof.", say: "Check Miso's lantern seed north or visit the Cartographer Below west of here.", btn: "Step through", story: "orig-convergence-14" },
    { id: "conv_q5", title: "The First Door Opens", who: "conv_guest", goal: "Bring pieces of home to The Empty World east of The Starless Roof.", say: "Speak the world's new name together in Afterlight Square straight south of the seam.", btn: "Leave a cup", story: "orig-convergence-17" },
    { id: "conv_q6", title: "Roots of Afterlight", who: "conv_naming", goal: "Ring the Afterlight Naming Bell in Afterlight Square.", say: "Check Sasha & Velvette on Blackwood's Stair west and Undertone's Signal Rig east.", btn: "Speak Afterlight", story: "orig-convergence-20" },
    { id: "conv_q7", title: "Bell in the Bell Tower", who: "conv_clapper_watch", goal: "Climb the Blackwood Stair into the Bell Tower west.", say: "Take the Afterlight Resonance Baton south to the Blackwood Refrain stage.", btn: "Take Baton", story: "orig-convergence-blackwood-2" },
    { id: "conv_q8", title: "The Blackwood Refrain", who: "conv_ward_pair", goal: "Join Sasha & Velvette on the Blackwood Refrain Stage south of Afterlight.", say: "Bind the Shared Refrain Ward and defeat the Hush Between Worlds cleanly.", btn: "Hold Refrain", story: "orig-convergence-24" },
  ],
  relics: [
    { id: "r_conv_busticket", s: "conv_station", x: 5, y: 11, name: "Aya's Night-Bus Transfer", text: "Stamped PLATFORM LAST · ALL ROUTES JOIN HERE.", story: "orig-convergence-1" },
    { id: "r_conv_vellumfold", s: "conv_map_hall", x: 14, y: 11, name: "Living Map Corner", text: "Smoothes bent highways straight again under warm thumbs.", story: "orig-convergence-2" },
    { id: "r_conv_bellribbon", s: "conv_bell_platform", x: 5, y: 11, name: "Clapperless Bell Ribbon", text: "Woven from three lighthouse signals.", story: "orig-convergence-3" },
    { id: "r_conv_brassacorn", s: "conv_greenhouse", x: 14, y: 11, name: "Sprouted Brass Seed Husk", text: "Carries the scent of warm cedar across blank pages.", story: "orig-convergence-5" },
    { id: "r_conv_morningticket", s: "conv_first_morning", x: 14, y: 11, name: "First Morning Return Stub", text: "Points neatly toward home along a newly unrolled road.", story: "orig-convergence-10" },
    { id: "r_conv_shadowlantern", s: "conv_seed_pages", x: 14, y: 11, name: "Miso's Unlit Wick", text: "Throws constellations across torn bookbinder parchment.", story: "orig-convergence-13" },
    { id: "r_conv_starcompass", s: "conv_star_seam", x: 16, y: 11, name: "Star-Sea Brass Astrolabe", text: "Calibrated beneath a roof with no ceiling left above it.", story: "orig-convergence-14" },
    { id: "r_conv_inkeraser", s: "conv_cartographer", x: 14, y: 11, name: "Cartographer's Silver Pencil", text: "Draws remembered porches gently without summoning darkness.", story: "orig-convergence-18" },
    { id: "r_conv_windowlatch", s: "conv_empty_world", x: 14, y: 11, name: "First Painted Sill", text: "Warm oak latch from the very first window in Afterlight.", story: "orig-convergence-16" },
    { id: "r_conv_bwchalk", s: "conv_bw_stair", x: 6, y: 11, name: "Sasha's Convergence Chalk", text: "Crimson Schedule-Two chalk that holds cleanly across realms.", story: "orig-convergence-blackwood-1" },
    { id: "r_conv_signalpatch", s: "conv_undertone_stage", x: 14, y: 11, name: "Undertone Patch Cable", text: "Still humming with every world's shared chorus cue.", story: "orig-convergence-23" },
    { id: "r_conv_refrainseal", s: "conv_refrain_stage", x: 5, y: 8, name: "Afterlight Chorus Accord", text: "Signed by Mara, Eli, Anya, Sasha, and Velvette together.", story: "orig-convergence-24" },
  ],
};

export function createConvergence(st, ctx) {
  const cv = (st.convergence ||= { boardSynced: false, seedTended: false, bellNamed: false, wardBound: false });

  function interact(e) {
    if (e.id === "conv_board" && !cv.boardSynced) {
      ctx.say(e, "Lock all joining world arrivals onto Platform One's master board?", [
        ["Sync Convergence Board (+50 mon)", () => {
          cv.boardSynced = true; ctx.reward(50); ctx.save(); ctx.ping("done");
          ctx.say(e, "Every station flap clicks into quiet green readiness! (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "conv_seed" && !cv.seedTended) {
      ctx.say(e, "Water Niko & Anya's Brass-Root Sapling with remembered street names?", [
        ["Tend Sapling (+50 mon)", () => {
          cv.seedTended = true; ctx.reward(50); ctx.save(); ctx.ping("done");
          ctx.say(e, "Warm amber leaves unfurl cleanly across the greenhouse rafters! (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "conv_namebell" && !cv.bellNamed) {
      ctx.say(e, "Ring the Afterlight Naming Bell across all four quarters of the square?", [
        ["Speak & Ring (+65 mon)", () => {
          cv.bellNamed = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "A warm golden chime rings: Afterlight holds fast! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "conv_refrain" && !cv.wardBound) {
      ctx.say(e, "Set Blackwood's crimson chalk ward into the golden Afterlight circle?", [
        ["Bind Shared Refrain (+80 mon)", () => {
          cv.wardBound = true; ctx.reward(80); ctx.save(); ctx.ping("done");
          ctx.say(e, "The crimson and gold lines lock together—nothing can erase these names again! (+80 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => cv };
}
