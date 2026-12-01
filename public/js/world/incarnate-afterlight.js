// Incarnate expansion wing I: The West Afterlight Seam, Second Hinge Span, Errata Press, Salt Soundings, and Clean River.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addAfterlight(IN) {
  const S = IN.scenes;
  if (S.inc_afterlight_seam) return;

  // Wire bidirectional breaches from existing Broken World wings
  (S.broken.doors ||= []).push({ x: 0, y: 24, to: "inc_afterlight_seam", tx: 46, ty: 18, label: "Cross the West Afterlight Breach" });
  (S.seventh_ledger_room.doors ||= []).push({ x: 18, y: 5, to: "inc_errata_press", tx: 1, ty: 5, label: "Step into the Errata Pressroom" });
  (S.ash_chime_quay.doors ||= []).push({ x: 0, y: 5, to: "inc_salt_soundings", tx: 22, ty: 6, label: "Walk out along Salt Soundings Pier" });

  Object.assign(S, {
    inc_afterlight_seam: {
      name: "West Afterlight Seam · Where the Page Unstitches",
      w: 48,
      h: 36,
      base: "ash",
      bg: "#121015",
      tint: "rgba(210,160,120,.08)",
      monster: "clump",
      hounds: [[15, 14], [30, 14], [15, 20], [30, 20], [25, 31]],
      houndLine: "A Knot of Unfiled Thread catches your cuff before the clean river breeze cuts it loose.",
      r: [
        [1, 17, 46, 2, "road"],
        [22, 4, 2, 27, "path"],
        [9, 10, 2, 19, "path"],
        [36, 10, 2, 19, "path"],
        [20, 15, 6, 5, "stone"],
      ],
      b: [
        { x: 6, y: 5, w: 8, h: 5, name: "Second Hinge Gatehouse", to: "inc_second_hinge", c: "#3c324a", roof: "#1e1828" },
        { x: 19, y: 4, w: 9, h: 5, name: "Soundings Tidal Survey", to: "inc_soundings_dock", c: "#2b4246", roof: "#142226" },
        { x: 33, y: 5, w: 9, h: 5, name: "Empty Bowl Night Kitchen", to: "inc_empty_bowl_kitchen", c: "#4a3629", roof: "#241912" },
        { x: 6, y: 22, w: 8, h: 5, name: "Aftermath Wake Hall", to: "inc_aftermath_memorial", c: "#383540", roof: "#1b1922" },
        { x: 19, y: 22, w: 8, h: 5, name: "Cathedral of Seam Ribs", to: "inc_seam_ribs", c: "#4a2e38", roof: "#24141a" },
        { x: 33, y: 22, w: 8, h: 5, name: "Clean River Ford House", to: "inc_clean_river", c: "#2c463b", roof: "#13241d" },
      ],
      props: [
        ["lampost", 18, 15], ["lampost", 27, 15], ["lampost", 18, 20], ["lampost", 27, 20],
        ["monument", 22, 16], ["bench", 20, 19],
        ["tree", 3, 13], ["tree", 44, 13], ["tree", 3, 22], ["tree", 44, 22],
        ["wreck", 14, 18], ["skel", 32, 30],
      ],
      npcs: [
        npc("inc_al_surveyor", null, "Surveyor Maren (Afterlight)", 24, 17, "incarnate-afterlight-ep01", [
          "Seven miles west of Halcyon's last chalk mark, the sky stops repeating orders.",
          "People walk out here with empty pockets and learn how to pronounce their own names without an echo.",
        ], { look: { c: "#3d4c5c", a: "#f2d6b3", st: 4, sk: 2, h: "#282220", e: "#234", f: "coat" } }),
        npc("inc_al_timothy", "Timothy", "Timothy (Unleashed)", 21, 18, "inc-aftermath", [
          "The collar snapped twice before it came off. Still feels weird turning left without asking.",
          "If anybody from the Third Ward asks where I went, tell them I learned how to boil water.",
        ]),
      ],
      doors: [{ x: 47, y: 18, to: "broken", tx: 1, ty: 24, label: "Return to the Broken World" }],
    },

    inc_second_hinge: {
      name: "Second Hinge Gatehouse",
      room: 1,
      w: 18,
      h: 11,
      base: "stone",
      bg: "#14111a",
      tint: "rgba(180,150,220,.08)",
      props: [["monument", 3, 2], ["monument", 14, 2], ["desk", 5, 2], ["desk", 12, 2], ["lampost", 2, 7], ["lampost", 15, 7]],
      npcs: [
        npc("inc_hinge_keeper", "Vera", "Vera (Hinge Keeper)", 6, 5, "inc-second-hinge", [
          "Every hinge swings twice: once when the door opens, and once ten years later when someone admits why they shut it.",
          "Take this hinge-edge steel if you're stepping onto the north span.",
        ], { giveWeapon: "second_hinge_blade" }),
        npc("inc_hinge_archivist", null, "Brother Kael of the Pin", 12, 5, "inc-second-hinge", [
          "The iron pin holds both halves of the afterlight together. Pull it, and Halcyon remembers what it cost.",
        ], { look: { c: "#544760", a: "#e8dcb8", st: 6, sk: 3, h: "#a8a4aa", e: "#334", f: "robe" } }),
      ],
      doors: [{ x: 9, y: 0, to: "inc_hinge_throne", tx: 9, ty: 9, label: "Step onto the Second Hinge Span" }],
    },

    inc_hinge_throne: {
      name: "The Second Hinge Span · Tribunal of Iron",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#161016",
      tint: "rgba(255,190,110,.09)",
      props: [["monument", 2, 2], ["monument", 16, 2], ["fire", 4, 2], ["fire", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("inc_hinge_boss_npc", null, "The Second Hinge", 9, 4, "inc-second-hinge", [
          "Two doors slammed at once in a house nobody claims. Someone has to balance the pin.",
        ], { art: "statue", verb: "Face", boss: "second_hinge_boss" }),
        npc("inc_hinge_witness", "Ena", "Ena (Sworn Witness)", 4, 6, "inc-prophecy", [
          "Even the Tribunal wrote its verdict in chalk so the first rain could appeal it.",
        ]),
      ],
      doors: [{ x: 9, y: 10, to: "inc_second_hinge", tx: 9, ty: 1, label: "Back to Second Hinge Gatehouse" }],
    },

    inc_soundings_dock: {
      name: "Soundings Tidal Survey",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#10181d",
      props: [["desk", 4, 2], ["screen", 12, 2], ["cabinet", 15, 3], ["canoe", 14, 7], ["table", 9, 6]],
      npcs: [
        npc("inc_soundings_lead", null, "Lead Sounder Soren", 6, 4, "inc-soundings", [
          "Twelve fathoms down, the drowned gymnasium bell still answers if you lower a brass fork.",
          "Mark the tide tables in pencil. Water edits ink.",
        ], { look: { c: "#264e59", a: "#cdecf0", st: 3, sk: 2, h: "#3b2c22", e: "#234", f: "coat" } }),
        npc("inc_buoy_walker", "Devon", "Devon (Fathom Clerk)", 12, 5, "inc-soundings", [
          "I traded my varsity whistle for a lead line. Best downgrade I ever made.",
        ]),
      ],
      doors: [],
    },

    inc_empty_bowl_kitchen: {
      name: "Empty Bowl Night Kitchen",
      room: 1,
      w: 19,
      h: 11,
      base: "lino",
      bg: "#18120e",
      tint: "rgba(255,180,100,.08)",
      props: [["stove", 3, 2], ["stove", 5, 2], ["fridge", 15, 2], ["table", 6, 6], ["table", 12, 6], ["plate", 9, 3]],
      npcs: [
        npc("inc_bowl_cook", "Kaina", "Kaina (Night Soup)", 6, 4, "inc-empty-bowl", [
          "Rule one in the night kitchen: nobody washes another person's plate without saying thank you first.",
          "Take Timothy's heavy chalk-mallet if the alley static gets hungry.",
        ], { giveWeapon: "tim_chalk_hammer" }),
        npc("inc_bowl_patron", "Brad", "Brad (Late Booth)", 13, 5, "inc-empty-bowl", [
          "Weirdest thing about being free: nobody claps when you finish your bowl, and it feels great.",
        ]),
      ],
      doors: [],
    },

    inc_aftermath_memorial: {
      name: "Aftermath Wake Hall",
      room: 1,
      w: 18,
      h: 10,
      base: "carpet",
      bg: "#15131c",
      props: [["bench", 4, 3], ["bench", 13, 3], ["book", 9, 2], ["lampost", 2, 7], ["lampost", 15, 7], ["plant", 5, 2]],
      npcs: [
        npc("inc_aftermath_teller", "Dolly", "Dolly (No Crowd)", 9, 4, "inc-aftermath", [
          "First morning nobody looked at me, I cried for an hour. Second morning I drank coffee with both hands.",
          "Look inside the open binder on the rail—we wrote down the names of the ones who stayed kind.",
        ]),
        npc("inc_aftermath_ghost", "Mark", "Mark (Quiet Coat)", 5, 6, "inc-aftermath", [
          "Turns out a normal Tuesday without a siren in your ear lasts ten times longer.",
        ]),
      ],
      doors: [],
    },

    inc_seam_ribs: {
      name: "Cathedral of Seam Ribs",
      room: 1,
      w: 18,
      h: 11,
      base: "ash",
      bg: "#160f13",
      tint: "rgba(210,80,100,.09)",
      props: [["skel", 3, 3], ["skel", 14, 3], ["fire", 5, 2], ["fire", 12, 2], ["bench", 4, 7], ["monument", 14, 7]],
      npcs: [
        npc("inc_rib_mason", null, "Rib-Mason Petra", 8, 5, "incarnate-afterlight-ep01", [
          "Every vault rib is cast from a broken promise someone came back to apologize for.",
          "Not sacred. Just load-bearing.",
        ], { look: { c: "#5a2a36", a: "#f2d6d8", st: 7, sk: 3, h: "#1a181c", e: "#412", f: "apron" } }),
        npc("inc_rib_scribe", "Himo", "Himo (Rib Notes)", 12, 4, "inc-b2", [
          "Note four hundred and twelve: survival is boring on purpose, and I'm keeping it that way.",
        ]),
      ],
      doors: [],
    },

    inc_clean_river: {
      name: "Clean River Ford House",
      room: 1,
      w: 18,
      h: 10,
      base: "stone",
      bg: "#0e1714",
      props: [["canoe", 3, 7], ["bench", 11, 7], ["lampost", 2, 2], ["table", 6, 2], ["plant", 14, 2]],
      npcs: [
        npc("inc_river_guide", "Wren", "Wren (River Crossing)", 6, 5, "inc-soundings", [
          "This river isn't salt and it isn't chalk. You can actually wash ash out of a sleeve in three dips.",
          "Take the Afterlight Glaive from the oar-rack—Eri forged the collar out of melted stadium whistles.",
        ], { giveWeapon: "afterlight_glaive" }),
        npc("inc_river_child", "Noor", "Noor (By the Door)", 12, 3, "incarnate-afterlight-ep01", [
          "Nobody put a sign on my door here. I checked both sides.",
        ]),
      ],
      doors: [{ x: 17, y: 5, to: "inc_ash_chime_sanctuary", tx: 1, ty: 5, label: "Cross to the Ash Chime Sanctuary" }],
    },

    inc_ash_chime_sanctuary: {
      name: "Ash Chime Sanctuary",
      room: 1,
      w: 17,
      h: 10,
      base: "white",
      bg: "#16181c",
      tint: "rgba(180,220,255,.07)",
      props: [["kilnring", 8, 2], ["bench", 3, 3], ["bench", 13, 3], ["lampost", 3, 7], ["lampost", 13, 7]],
      npcs: [
        npc("inc_chime_ringer", "Chimera", "Chimera (Unpinned)", 8, 4, "inc-prophecy", [
          "One chime for everyone who walked out. Zero chimes for the choir that tried to charge admission.",
          "Listen when the wind hits the bronze ring—there's no melody left in it, only weather.",
        ]),
        npc("inc_ash_listener", null, "Cantor Lio", 12, 6, "inc-errata", [
          "Even silence has errata if you read the margin closely.",
        ], { look: { c: "#c9d2db", a: "#2a3540", st: 2, sk: 2, h: "#4b4d52", e: "#223", f: "robe" } }),
      ],
      doors: [{ x: 0, y: 5, to: "inc_clean_river", tx: 16, ty: 5, label: "Back to Clean River Ford" }],
    },

    inc_errata_press: {
      name: "Errata Pressroom · Unstruck Margin",
      room: 1,
      w: 19,
      h: 11,
      base: "office",
      bg: "#14161a",
      props: [["printer", 3, 2], ["printer", 15, 2], ["shelf", 7, 2], ["shelf", 11, 2], ["typewriter", 5, 7], ["typewriter", 13, 7]],
      npcs: [
        npc("inc_errata_typesetter", null, "Typesetter Orin", 6, 5, "inc-errata", [
          "Every typo the First Editor tried to bury prints itself in red lead here after midnight.",
          "Keep this composing scalpel—sharp enough to lift a forged prophecy right off vellum.",
        ], { giveWeapon: "errata_scalpel", look: { c: "#7a2330", a: "#efe8da", st: 5, sk: 2, h: "#2a201d", e: "#211", f: "apron" } }),
        npc("inc_errata_proofreader", "Raven", "Raven (Night Proof)", 13, 4, "inc-errata", [
          "Line fourteen of the Seventh Ledger was crossed out three times. Look under the smudge.",
        ]),
      ],
      doors: [
        { x: 0, y: 5, to: "seventh_ledger_room", tx: 17, ty: 5, label: "Back to the Seventh Ledger Room" },
        { x: 9, y: 0, to: "inc_blank_horizon", tx: 9, ty: 9, label: "Enter the Blank Horizon" },
      ],
    },

    inc_blank_horizon: {
      name: "Blank Horizon · Margin of the Unwritten",
      room: 1,
      w: 19,
      h: 11,
      base: "white",
      bg: "#181a20",
      tint: "rgba(255,255,255,.08)",
      props: [["screen", 2, 2], ["screen", 16, 2], ["book", 14, 7], ["monument", 4, 7]],
      npcs: [
        npc("inc_errata_boss_npc", null, "The Errata Architect", 9, 4, "inc-errata", [
          "I own every comma you meant to delete. Put down the scalpel or become a footnote.",
        ], { art: "assignor", verb: "Face", boss: "errata_architect_boss" }),
        npc("inc_horizon_margin", "Eri", "Eri (Gloved Margin)", 4, 6, "inc-errata", [
          "Never let an editor name your scars as foreshadowing.",
        ]),
      ],
      doors: [{ x: 9, y: 10, to: "inc_errata_press", tx: 9, ty: 1, label: "Back to Errata Pressroom" }],
    },

    inc_salt_soundings: {
      name: "Salt Soundings Pier",
      w: 24,
      h: 13,
      base: "stone",
      bg: "#0b1218",
      tint: "rgba(110,180,220,.09)",
      monster: "follower",
      hounds: [[9, 9], [15, 9]],
      houndLine: "A Salt-Drunk Chorister reaches from under the planks before you step back onto the timbers.",
      r: [[1, 6, 22, 2, "path"], [6, 5, 2, 4, "path"], [17, 5, 2, 4, "path"], [11, 6, 2, 6, "path"]],
      b: [
        { x: 3, y: 2, w: 7, h: 4, name: "Tim Cat's Boathouse", to: "inc_tim_cats_dock", c: "#34464e", roof: "#19262c" },
        { x: 14, y: 2, w: 7, h: 4, name: "Sunken School Buoy", to: "inc_sunken_school_buoy", c: "#3e404e", roof: "#1e202b" },
      ],
      props: [["lampost", 2, 8], ["lampost", 21, 8], ["canoe", 10, 10], ["bench", 14, 10]],
      npcs: [
        npc("inc_quay_piper", "Ivy", "Ivy Calder (Tide Watch)", 11, 7, "inc-soundings", [
          "Zero leashes past piling four. Funny how hard it is to keep my hands empty when the surf comes up.",
        ]),
      ],
      doors: [
        { x: 23, y: 6, to: "ash_chime_quay", tx: 1, ty: 5, label: "Return to Ash Chime Quay" },
        { x: 0, y: 6, to: "inc_afterlight_archive", tx: 17, ty: 5, label: "Enter the Afterlight Archive" },
        { x: 12, y: 12, to: "inc_chalk_breakwater", tx: 10, ty: 1, label: "Walk the Chalk Breakwater" },
      ],
    },

    inc_tim_cats_dock: {
      name: "Tim Cat's Boathouse",
      room: 1,
      w: 16,
      h: 10,
      base: "wood",
      bg: "#12161c",
      props: [["canoe", 3, 7], ["desk", 4, 2], ["table", 11, 3], ["lampost", 13, 7]],
      npcs: [
        npc("inc_tim_cat", "Timothy", "Timothy (Cat & Oar)", 8, 4, "inc-soundings", [
          "The stray tabby from Halcyon's back alley followed us across three realms and still only eats sardines.",
        ]),
        npc("inc_dock_mate", "Vince", "Vince (Harbor Shift)", 12, 6, "inc-empty-bowl", [
          "Turned down four encore spotlights for a thermos of dock coffee. Ask me if I miss it.",
        ]),
      ],
      doors: [],
    },

    inc_sunken_school_buoy: {
      name: "Sunken School Buoy · Station Four",
      room: 1,
      w: 16,
      h: 10,
      base: "glass",
      bg: "#0d161d",
      props: [["screen", 4, 2], ["screen", 11, 2], ["bench", 12, 6], ["cabinet", 3, 6]],
      npcs: [
        npc("inc_buoy_teacher", "Pia", "Pia (Buoy Bell)", 8, 4, "inc-b2", [
          "Bell four rings once whenever another locker in the old high school loses its lock.",
        ]),
        npc("inc_buoy_student", null, "Watch-Girl Yuna", 5, 6, "inc-soundings", [
          "Sometimes the hydrophone picks up the diner jukebox clear across the trench.",
        ], { look: { c: "#344e6c", a: "#f2e2b8", st: 3, sk: 2, h: "#141820", e: "#235", f: "hoodie" } }),
      ],
      doors: [],
    },

    inc_chalk_breakwater: {
      name: "Chalk Breakwater · Last Wet Line",
      room: 1,
      w: 20,
      h: 11,
      base: "ash",
      bg: "#101218",
      props: [["monument", 3, 3], ["monument", 16, 3], ["fire", 4, 7], ["fire", 15, 7], ["plate", 10, 3]],
      npcs: [
        npc("inc_breakwater_keeper", null, "Breakwater Keeper Ryo", 10, 5, "inc-soundings", [
          "Every wave erases two syllables of the First Decree and leaves clean sea glass instead.",
          "Look at the tide-mark: three inches lower than yesterday.",
        ], { look: { c: "#434c54", a: "#e4ebf0", st: 5, sk: 2, h: "#282a30", e: "#234", f: "coat" } }),
        npc("inc_chalk_runner", "Cosmi", "Cosmi (Dry Sand)", 5, 7, "inc-aftermath", [
          "Even the camp fire out in the crater burned down to salt by dawn.",
        ]),
      ],
      doors: [{ x: 10, y: 0, to: "inc_salt_soundings", tx: 12, ty: 11, label: "Back to Salt Soundings Pier" }],
    },

    inc_afterlight_archive: {
      name: "Afterlight Archive · Unbound Folios",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#151218",
      props: [["shelf", 3, 2], ["shelf", 5, 2], ["shelf", 13, 2], ["shelf", 15, 2], ["book", 9, 3], ["lampost", 2, 8], ["lampost", 16, 8]],
      npcs: [
        npc("inc_al_archivist", null, "Folio Keeper Ilya", 9, 5, "incarnate-afterlight-ep01", [
          "Everything left over after the last door shut sits here unbound—notes, soup recipes, apology drafts.",
        ], { look: { c: "#6a4c32", a: "#f5e8c8", st: 4, sk: 1, h: "#483226", e: "#221", f: "robe" } }),
        npc("inc_al_echo", "Calypso", "Calypso (Off-Duty)", 5, 4, "inc-b2", [
          "Don't stare, bestie—even a forty-thousand-year-old siren checks out a library book when nobody's filming.",
        ]),
      ],
      doors: [{ x: 18, y: 5, to: "inc_salt_soundings", tx: 1, ty: 6, label: "Back to Salt Soundings Pier" }],
    },
  });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });
  IN.relics.push(
    R("r_afterlight_compass", "inc_afterlight_seam", 25, 16, "Seam-Surveyor's Unpinned Compass", "Points toward whichever road has zero orders attached to it.", "incarnate-afterlight-ep01"),
    R("r_hinge_grease", "inc_second_hinge", 14, 7, "Cold Hinge Tallows", "Scraped off a door that stayed propped open for ten winters.", "inc-second-hinge"),
    R("r_hinge_crown_pin", "inc_hinge_throne", 15, 6, "Second Hinge Iron Pin", "Still warm from holding two incompatible verdicts apart.", "inc-second-hinge"),
    R("r_soundings_lead", "inc_soundings_dock", 4, 7, "Notched Fathom Lead", "Tallow hollow packed with blue dock-mud and shell lime.", "inc-soundings"),
    R("r_empty_bowl_ladle", "inc_empty_bowl_kitchen", 9, 7, "Chipped Ceramic Ladle", "Warm broth for anyone walking in without a title.", "inc-empty-bowl"),
    R("r_aftermath_ribbon", "inc_aftermath_memorial", 13, 6, "Unpinned Crowd Ribbon", "Left behind once the last fan stopped asking for autographs.", "inc-aftermath"),
    R("r_seam_rib_splinter", "inc_seam_ribs", 9, 7, "Load-Bearing Seam Rib", "Lighter than pine, stamped with fourteen crossed-out vows.", "incarnate-afterlight-ep01"),
    R("r_clean_river_stone", "inc_clean_river", 9, 7, "Washed Ford Pebble", "So clean it doesn't reflect a halo anymore.", "inc-soundings"),
    R("r_ash_chime_clapper", "inc_ash_chime_sanctuary", 8, 7, "Felt-Wrapped Clapper", "Strikes bronze once and refuses to echo.", "inc-prophecy"),
    R("r_errata_slug", "inc_errata_press", 9, 7, "Inverted Lead Type Slug", "Reads NO THANK YOU backwards in fresh red ink.", "inc-errata"),
    R("r_blank_margin_knife", "inc_blank_horizon", 15, 4, "Blank Margin Palette Knife", "Used to lift three centuries of gold leaf off a lie.", "inc-errata"),
    R("r_tim_cat_bell", "inc_tim_cats_dock", 12, 3, "Tim Cat's Tin Collar", "No tag inside. Only scratches from catching dock moths.", "inc-soundings"),
    R("r_breakwater_salt_glass", "inc_chalk_breakwater", 14, 5, "Tide-Worn Sea Glass", "Blue bottle bottom shaped by clean weather.", "inc-aftermath"),
    R("r_unbound_folio_cord", "inc_afterlight_archive", 13, 7, "Unbound Folio Ribbon", "Tied in a slipknot nobody is forbidden to untie.", "incarnate-afterlight-ep01"),
  );

  IN.quest.push(
    {
      id: "al_aftermath",
      title: "The Quiet After",
      who: "inc_al_surveyor",
      goal: "Cross the West Afterlight Breach in the Broken World and speak with Surveyor Maren.",
      say: "We walked seven miles west past the crater before the radio static finally cleared. Out here there are no collars, no choir seats, and nobody scoring the room. Ask Vera inside the Second Hinge Gatehouse to show you what still holds the seam together.",
      btn: "Mark the breach",
      story: "incarnate-afterlight-ep01",
    },
    {
      id: "al_second_hinge",
      title: "The Second Hinge",
      who: "inc_hinge_keeper",
      goal: "Enter the Second Hinge Gatehouse and speak with Vera about the north span.",
      say: "A hinge remembers every slam it absorbed. Climb the north stair onto the Span if you think you're ready to balance the Second Hinge—it won't ask politely.",
      btn: "Step onto the span",
      story: "inc-second-hinge",
    },
    {
      id: "al_soundings",
      title: "Twelve Fathoms of Salt",
      who: "inc_breakwater_keeper",
      goal: "Walk west from Ash Chime Quay to Salt Soundings Pier and down to Chalk Breakwater.",
      say: "Look at the tide-line along the stones: the water took every old decree back out to sea and left only ordinary driftwood. Keep heading east or west—nobody's pinning a badge on you here.",
      btn: "Log the tide",
      story: "inc-soundings",
    },
    {
      id: "al_errata",
      title: "The Unstruck Margin",
      who: "inc_errata_typesetter",
      goal: "Push east from the Seventh Ledger Room into the Errata Pressroom.",
      say: "Every corrected line leaves a shadow in lead type. If the Errata Architect comes down from the Blank Horizon, use the composing scalpel to cut the footnote loose.",
      btn: "Set the lead",
      story: "inc-errata",
    },
    {
      id: "al_clean_chime",
      title: "Weather Instead of Song",
      who: "inc_chime_ringer",
      goal: "Cross from Clean River Ford House into the Ash Chime Sanctuary.",
      say: "Strike the felt bell once. Notice how the sound ends cleanly instead of telling your ribs how to feel? That's how you know we made it out.",
      btn: "Ring once",
      story: "inc-prophecy",
    },
  );
}
