// Backrooms expansion wing II: B.N.T.G. Vault, M.E.G. Base Alpha, Levels 1.5, 52, 188, 150, 39, 404, Corbenic Causeway, Crimson Forest & Summit Street House.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addBackroomsMegCorbenic(BR) {
  const S = BR.scenes;
  if (S.br_level_15) return;

  // Wire bidirectional connections to existing Backrooms scenes
  (S.level1.doors ||= []).push({ x: 14, y: 15, to: "br_level_15", tx: 9, ty: 9, label: "Invert down to Level 1.5" });
  (S.hub.doors ||= []).push({ x: 6, y: 14, to: "br_meg_alpha", tx: 12, ty: 1, label: "Step into M.E.G. Base Alpha Passage" });
  (S.roost.doors ||= []).push({ x: 18, y: 5, to: "br_level_52", tx: 22, ty: 6, label: "Push through the Locker-Room Seam" });
  (S.level94.doors ||= []).push({ x: 15, y: 0, to: "br_level_39", tx: 12, ty: 13, label: "Follow the forest scent to Level 39" });
  (S.blue_channel.doors ||= []).push({ x: 0, y: 6, to: "br_level_404_deep", tx: 19, ty: 6, label: "Dive deeper into Level 404 Cut-Memory Vault" });
  (S.snackrooms.doors ||= []).push({ x: 20, y: 6, to: "br_summit_house", tx: 1, ty: 6, label: "Walk home to Summit Street · Columbus" });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });

  Object.assign(S, {
    br_level_15: {
      name: "Level 1.5 · Inverted Hallway",
      room: 1,
      w: 19,
      h: 11,
      base: "white",
      bg: "#16161a",
      tint: "rgba(255,255,255,.06)",
      props: [["crate", 3, 2], ["crate", 15, 2], ["keyhole", 4, 8], ["flask", 14, 8]],
      npcs: [
        npc("br_15_mother", null, "Inversion Surveyor Rina", 9, 5, "br-inventory", [
          "Down here gravity flips cleanly along odd tiles; follow the cold vent north into B.N.T.G.'s Almond Vault.",
        ], { look: { c: "#3f4452", a: "#f2f4fa", st: 4, sk: 1, h: "#1a1820", e: "#234", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 10, to: "level1", tx: 14, ty: 14, label: "Back up to Level 1 Market" },
        { x: 9, y: 0, to: "br_bntg_vault", tx: 10, ty: 9, label: "Open the B.N.T.G. Traders Vault" },
      ],
    },

    br_bntg_vault: {
      name: "Level 1 · B.N.T.G. Trader's Vault",
      room: 1,
      w: 20,
      h: 11,
      base: "marble",
      bg: "#171410",
      props: [["teller", 3, 2], ["teller", 4, 2], ["vault", 15, 2], ["crate", 4, 8], ["flask", 14, 8]],
      npcs: [
        npc("br_bntg_quartermaster", "Duke", "Vault Broker Hal-BNTG", 9, 5, "br-inventory", [
          "Standard exchange rate: one functioning lightbulb buys three sealed flasks of Almond Water.",
          "Take the long Almond Halberd off the crate rack—keeps Wretches three paces clear of the vault rail.",
        ], { giveWeapon: "bntg_almond_halberd" }),
      ],
      doors: [
        { x: 10, y: 10, to: "br_level_15", tx: 9, ty: 1, label: "Back to Level 1.5" },
        { x: 19, y: 5, to: "br_sublevel_21", tx: 1, ty: 5, label: "Step into Sub-Level 2.1" },
      ],
    },

    br_sublevel_21: {
      name: "Sub-Level 2.1 · B.N.T.G. Steam Junction",
      room: 1,
      w: 18,
      h: 10,
      base: "pipe",
      bg: "#120e0c",
      props: [["spark", 3, 2], ["spark", 14, 2], ["crate", 5, 7], ["flask", 12, 7]],
      npcs: [
        npc("br_21_engineer", null, "Steam Valve Mechanic Omar", 9, 5, "br-almond-water", [
          "Half of Duke's chilled stock comes from condensation off clean copper lines right behind Junction Four.",
        ], { look: { c: "#5a3c28", a: "#f2e2be", st: 5, sk: 3, h: "#201815", e: "#211", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "br_bntg_vault", tx: 18, ty: 5, label: "Back to Trader's Vault" }],
    },

    br_meg_alpha: {
      name: "M.E.G. Base Alpha · Team Overseer Briefing",
      room: 1,
      w: 25,
      h: 15,
      base: "concrete",
      bg: "#13161c",
      tint: "rgba(110,165,235,.08)",
      props: [["desk", 4, 2], ["desk", 19, 2], ["screen", 12, 2], ["crate", 4, 11], ["flask", 20, 11]],
      npcs: [
        npc("br_alpha_commander", "Hays", "Team Leader Blanche-Alpha", 12, 6, "br-base-beta", [
          "Welcome to Base Alpha. Base Beta holds Level 11's bank; we keep the locker corridors on Level 52 and the Memory Archive under Level 188 mapped.",
          "Clip this reinforced M.E.G. stun-baton to your pack before heading east or west.",
        ], { giveWeapon: "meg_riot_baton" }),
        npc("br_alpha_scout", "Runner", "Cartographer Kim-Alpha", 8, 9, "br-base-beta", [
          "West drops into the Courtyard of Windows (Level 188); east runs straight down Level 52's school hall.",
        ]),
      ],
      doors: [
        { x: 12, y: 0, to: "hub", tx: 6, ty: 13, label: "Climb up to the Hub" },
        { x: 24, y: 7, to: "br_level_52", tx: 1, ty: 6, label: "Enter Level 52 School Hall" },
        { x: 0, y: 7, to: "br_level_188", tx: 21, ty: 7, label: "Step into Level 188 Courtyard" },
      ],
    },

    br_level_52: {
      name: "Level 52 · The School Hall of Lockers",
      room: 1,
      w: 24,
      h: 12,
      base: "lino",
      bg: "#151618",
      props: [["cabinet", 4, 2], ["cabinet", 6, 2], ["cabinet", 17, 2], ["cabinet", 19, 2], ["bench", 11, 8]],
      npcs: [
        npc("br_52_principal", "Leo", "Hallway Prefect Leo-52", 12, 5, "br-fresh-meat", [
          "Every third locker holds a spare chalk stick or a half-written excuse from a student who walked out into Level 11.",
        ]),
        npc("br_52_student", "Mae", "Mae (Empty Locker #144)", 6, 8, "br-nwr-d4", [
          "Even inside the Backrooms there's an east stairwell. Don't sit on the locker benches too long.",
        ]),
      ],
      doors: [
        { x: 0, y: 6, to: "br_meg_alpha", tx: 23, ty: 7, label: "Back west to M.E.G. Base Alpha" },
        { x: 23, y: 6, to: "roost", tx: 17, ty: 5, label: "Slip into The Room With No Door" },
      ],
    },

    br_level_188: {
      name: "Level 188 · Courtyard of Windows",
      room: 1,
      w: 23,
      h: 15,
      base: "street",
      bg: "#0e1018",
      tint: "rgba(180,200,235,.09)",
      monster: "smiler",
      hounds: [[6, 5], [16, 10]],
      houndLine: "A shutter on Window Forty-Four slammed shut and drops you straight back toward the gravel quad.",
      r: [[2, 2, 5, 3, "tower"], [16, 2, 5, 3, "tower"], [2, 10, 5, 3, "tower"], [16, 10, 5, 3, "tower"]],
      props: [["lampost", 9, 4], ["lampost", 13, 4], ["crate", 9, 10], ["flask", 13, 10]],
      npcs: [
        npc("br_188_watcher", null, "Courtyard Watcher Sol-188", 11, 7, "br-ep2", [
          "Four hundred dark curtains around one rainy quad. Head south into the hatch when Window Eight flashes blue.",
        ], { look: { c: "#34425c", a: "#e4ebf4", st: 4, sk: 1, h: "#201e26", e: "#235", f: "coat" } }),
      ],
      doors: [
        { x: 22, y: 7, to: "br_meg_alpha", tx: 1, ty: 7, label: "Back east to Base Alpha" },
        { x: 11, y: 14, to: "br_level_150", tx: 10, ty: 1, label: "Descend to Level 150 Memory Archive" },
      ],
    },

    br_level_150: {
      name: "Level 150 · The Memory Archive",
      room: 1,
      w: 21,
      h: 12,
      base: "carpet",
      bg: "#120e16",
      props: [["shelf", 3, 2], ["shelf", 6, 2], ["shelf", 14, 2], ["shelf", 17, 2], ["book", 10, 8]],
      npcs: [
        npc("br_memory_boss_npc", null, "The Recall Censor", 10, 4, "br-sundays", [
          "Spinning reels of cut kitchen conversations hovering around a brass projector.",
        ], { art: "vault", verb: "Face", boss: "br_memory_keeper_boss" }),
      ],
      doors: [{ x: 10, y: 0, to: "br_level_188", tx: 11, ty: 13, label: "Climb up to Courtyard of Windows" }],
    },

    br_level_39: {
      name: "Level 39 · Enchanted Pine Forest",
      room: 1,
      w: 24,
      h: 15,
      base: "meadow",
      bg: "#0e1a12",
      tint: "rgba(115,220,145,.08)",
      props: [["tree", 3, 3], ["tree", 6, 9], ["tree", 17, 3], ["tree", 20, 9], ["flask", 14, 11]],
      npcs: [
        npc("br_39_forester", null, "Forest Guide Elowen-39", 12, 7, "br-the-flock", [
          "Keep to the pine needles where squirrels wear brass thimbles—follow north if the needles turn deep red.",
        ], { look: { c: "#2f6b44", a: "#e4f8ea", st: 4, sk: 2, h: "#4a3220", e: "#243", f: "coat" } }),
      ],
      doors: [
        { x: 12, y: 14, to: "level94", tx: 15, ty: 1, label: "Step back onto Level 94 Clay Hills" },
        { x: 12, y: 0, to: "br_crimson_forest", tx: 10, ty: 10, label: "Enter the Crimson Forest" },
      ],
    },

    br_crimson_forest: {
      name: "The Crimson Forest · Safe Haven",
      room: 1,
      w: 20,
      h: 12,
      base: "dirt",
      bg: "#1b0d10",
      tint: "rgba(255,115,115,.08)",
      props: [["tree", 3, 2], ["tree", 16, 2], ["fire", 10, 2], ["bench", 4, 8], ["flask", 15, 8]],
      npcs: [
        npc("br_crimson_elder", "Kevin", "Ranger Sam (Crimson Forest)", 10, 6, "br-kittys-house", [
          "Safe harvest fruit, zero Smilers, and crimson leaves warm enough to dry wet socks by.",
        ]),
      ],
      doors: [{ x: 10, y: 11, to: "br_level_39", tx: 12, ty: 1, label: "Return to Pine Forest" }],
    },

    br_level_404_deep: {
      name: "Level 404 · Cut-Memory Deep Vault",
      room: 1,
      w: 21,
      h: 12,
      base: "rift",
      bg: "#041122",
      tint: "rgba(90,190,255,.12)",
      props: [["screen", 4, 2], ["screen", 16, 2], ["tube", 7, 2], ["tube", 13, 2], ["flask", 5, 9]],
      npcs: [
        npc("br_404_archivist", null, "Jalakåra Relay Analyst Mira", 10, 5, "br-ep2", [
          "Here lie every deleted Sunday picnic, high school locker key, and spare car key the walls confiscated from Mae.",
          "Take this standard-issue Three Moons reality carbine before walking west onto the Causeway.",
        ], { giveWeapon: "three_moons_carbine", look: { c: "#1d4a6e", a: "#ccf2ff", st: 4, sk: 1, h: "#16202a", e: "#246", f: "uniform" } }),
      ],
      doors: [
        { x: 20, y: 6, to: "blue_channel", tx: 1, ty: 6, label: "Drive back east to Blue Channel" },
        { x: 0, y: 6, to: "br_corbenic_causeway", tx: 22, ty: 7, label: "Cross onto the Three-Moons Causeway" },
      ],
    },

    br_corbenic_causeway: {
      name: "Corbenic · Three-Moons Causeway",
      room: 1,
      w: 24,
      h: 14,
      base: "sand",
      bg: "#090b12",
      tint: "rgba(155,175,220,.1)",
      props: [["moon", 5, 2], ["moon", 12, 1], ["moon", 19, 2], ["knight", 4, 9], ["civic", 19, 9]],
      npcs: [
        npc("br_corbenic_boss_npc", null, "The Three-Moons Judge", 12, 5, "br-corbenic", [
          "Eight feet tall in wet river slate, asking why two travelers refused to stay dead on schedule.",
        ], { art: "knight", verb: "Face", boss: "br_corbenic_warden_boss" }),
      ],
      doors: [
        { x: 23, y: 7, to: "br_level_404_deep", tx: 1, ty: 6, label: "Back east to Level 404 Vault" },
        { x: 12, y: 0, to: "br_jalakara_bunker", tx: 9, ty: 8, label: "Enter Jalakåra Relay Bunker" },
      ],
    },

    br_jalakara_bunker: {
      name: "Three Moons Initiative · Jalakåra Bunker",
      room: 1,
      w: 18,
      h: 10,
      base: "office",
      bg: "#081422",
      props: [["screen", 4, 2], ["screen", 13, 2], ["desk", 9, 2], ["crate", 3, 7], ["flask", 14, 7]],
      npcs: [
        npc("br_jalakara_officer", null, "Relay Watchman Vance-3M", 9, 5, "br-ep2", [
          "Broadcast status: GAT the Void-Cat officially registered as an honorary Three Moons mascot. Issue extra Cool Ranch rations immediately.",
        ], { look: { c: "#1d4a6e", a: "#9fe8ff", st: 5, sk: 2, h: "#22242a", e: "#235", f: "coat" } }),
      ],
      doors: [{ x: 9, y: 9, to: "br_corbenic_causeway", tx: 12, ty: 1, label: "Back south onto the Causeway" }],
    },

    br_summit_house: {
      name: "Columbus · Summit Street House (True Sunday)",
      room: 1,
      w: 21,
      h: 12,
      base: "home",
      bg: "#1a1510",
      tint: "rgba(255,210,135,.07)",
      props: [["couch", 8, 3], ["couch", 9, 3], ["couch", 10, 3], ["tv", 9, 1], ["fridgeb", 17, 2], ["plant", 3, 2]],
      npcs: [
        npc("br_summit_mae", "Mae", "Mae (Real Sundays)", 6, 5, "br-sundays", [
          "Four mugs on the coffee table—Real Kevin, Leo, Kev (with a V), and zero freezer jars left behind.",
        ]),
        npc("br_summit_kev", "Kevin", "Kevin & Kev (Summit Couch)", 13, 6, "br-ep2", [
          "Intro to Python textbook under one elbow, Mountain Dew on the coaster, and real Ohio sunlight coming cleanly through the front blinds.",
        ]),
      ],
      doors: [
        { x: 0, y: 6, to: "snackrooms", tx: 19, ty: 6, label: "Back into the Snackrooms" },
        { x: 20, y: 6, to: "br_neon_exit", tx: 1, ty: 5, label: "Walk out to the Neon Exit Lobby" },
      ],
    },

    br_neon_exit: {
      name: "The Neon Exit Lobby · Frontrooms Threshold",
      room: 1,
      w: 19,
      h: 11,
      base: "white",
      bg: "#12181f",
      tint: "rgba(120,255,190,.09)",
      props: [["exitSign", 9, 1], ["lampost", 3, 2], ["lampost", 15, 2], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("br_exit_warden", null, "Doorman Mara (Frontrooms)", 9, 5, "br-exit-sign", [
          "Warm dryer-sheet breeze from behind a solid oak door. Step through anytime you remember your middle name.",
        ], { look: { c: "#3f7a5a", a: "#b8fff0", st: 4, sk: 1, h: "#4a3220", e: "#234", f: "coat" } }),
      ],
      doors: [{ x: 0, y: 5, to: "br_summit_house", tx: 19, ty: 6, label: "Back to Summit Street" }],
    },
  });

  BR.relics.push(
    R("br_15_gravity_plummet", "br_level_15", 13, 4, "Inverted Lead Plumb-Bob", "Hangs upward toward whichever floor ceiling lied first.", "br-inventory"),
    R("br_bntg_ledger_bar", "br_bntg_vault", 10, 7, "Stamped B.N.T.G. Bullion", "Redeemable for six clean cases of Almond Water or one safe escort.", "br-inventory"),
    R("br_21_steam_seal", "br_sublevel_21", 12, 4, "Junction Four Gasket", "Smells faintly of chamomile steam and warm copper.", "br-almond-water"),
    R("br_alpha_patch", "br_meg_alpha", 12, 9, "M.E.G. Base Alpha Patch", "Stitched in dull silver thread over torn carpet square.", "br-base-beta"),
    R("br_52_chalkbox", "br_level_52", 14, 8, "Locker #144 Chalk", "Draws small exit arrows that stay put on green metal.", "br-fresh-meat"),
    R("br_188_shutter_key", "br_level_188", 11, 10, "Window Forty-Four Latch", "Still damp from courtyard drizzle that refuses to evaporate.", "br-ep2"),
    R("br_150_film_reel", "br_level_150", 13, 6, "Uncut Sunday Reel", "Sixteen seconds of a kitchen breakfast before the noclip happened.", "br-sundays"),
    R("br_39_acorn", "br_level_39", 8, 5, "Thimble-Capped Acorn", "Warm gift from Level 39 squirrels who trade only for polite greetings.", "br-the-flock"),
    R("br_crimson_leaf", "br_crimson_forest", 13, 5, "Pressed Crimson Leaf", "Radiates camp-fire heat even inside sub-zero hallways.", "br-kittys-house"),
    R("br_404_keyfob", "br_level_404_deep", 14, 6, "2008 Honda Civic Key Fob", "Duct-taped to a Hume-stabilizer transistor.", "br-ep2"),
    R("br_corbenic_coin", "br_corbenic_causeway", 16, 7, "Three-Moons Silver Medal", "Stamped PROTECTION THROUGH OVERSIGHT — CORBENIC SECTOR.", "br-corbenic"),
    R("br_jalakara_manual", "br_jalakara_bunker", 9, 7, "Void-Cat Diet Memo", "STRICT ORDER: DO NOT LET ENTITY 59 INTO THE SERVER RACK.", "br-ep2"),
    R("br_summit_coaster", "br_summit_house", 9, 6, "Four-Mug Coffee Coaster", "Dry oak coaster ring free from any fluorescent flicker.", "br-sundays"),
    R("br_neon_exit_tag", "br_neon_exit", 13, 4, "Green Neon Keytag", "Glowing gently with ordinary Ohio April morning air.", "br-exit-sign"),
  );

  BR.quest.push(
    { id: "br_meg_vault", title: "B.N.T.G. Vault", who: "br_bntg_quartermaster", goal: "Drop south from Level 1 through Level 1.5 to the B.N.T.G. Trader's Vault.", say: "Trade smart down here: grab the Almond Halberd off our vault rack before pushing toward Sub-Level 2.1.", btn: "Take the halberd", story: "br-inventory" },
    { id: "br_meg_alpha_q", title: "Base Alpha Briefing", who: "br_alpha_commander", goal: "Report to M.E.G. Base Alpha south-west of the Hub.", say: "Keep Level 188 mapped to the west and check Locker #144 east down Level 52's school hall.", btn: "Report for duty", story: "br-base-beta" },
    { id: "br_188_censor", title: "The Memory Archive", who: "br_memory_boss_npc", goal: "Cross Level 188 Courtyard of Windows south into Level 150 Memory Archive.", say: "Break the Recall Censor's looping projector so every stolen Sunday goes back to the people who lived it.", btn: "Stop the reel", story: "br-sundays" },
    { id: "br_39_grove", title: "The Crimson Refuge", who: "br_crimson_elder", goal: "Walk north from Level 94 through Level 39 Pine Forest into the Crimson Forest.", say: "Sit by a fire where zero humming fluorescent tubes reach—every lost wanderer finds dry socks here eventually.", btn: "Warm by the leaves", story: "br-kittys-house" },
    { id: "br_404_moons", title: "Three-Moons Carbine", who: "br_404_archivist", goal: "Drive west past the Blue Channel into Level 404 Cut-Memory Vault.", say: "Take the Three Moons carbine across the Three-Moons Causeway—someone has to settle the Judge before returning to Columbus.", btn: "Lock & load", story: "br-ep2" },
    { id: "br_corbenic_judge", title: "Verdict at the Causeway", who: "br_corbenic_boss_npc", goal: "Face the Three-Moons Judge on Corbenic Causeway.", say: "Stand your ground under three pale moons until Jalakåra Relay clears your exit paperwork.", btn: "Contest verdict", story: "br-corbenic" },
    { id: "br_summit_home", title: "Sunday on Summit Street", who: "br_summit_mae", goal: "Step east out of the Snackrooms into Columbus Summit Street House.", say: "Four coffee mugs, ordinary cereal bowls, and real rain outside the front window. Stay as long as you want.", btn: "Pull up a chair", story: "br-sundays" },
    { id: "br_neon_threshold", title: "Dryer-Sheet Doorway", who: "br_exit_warden", goal: "Pass east from Summit Street House to the Neon Exit Lobby.", say: "Green neon doesn't lie when you earned every key on the ring. Push the oak door open whenever you're ready.", btn: "Step outside", story: "br-exit-sign" },
  );
}
