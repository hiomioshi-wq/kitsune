// Backrooms expansion wing III: Negative Levels (-1, -2), Level 37.2, 974 Attic, Level 7 Abyssal Trench, Level 44, 144, 999, Shady Grey, Infinite Spiral Stair, Promised Land & Personnel Annex.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addBackroomsDeepLevels(BR) {
  const S = BR.scenes;
  if (S.br_level_neg1) return;

  // Wire bidirectional doors onto existing Backrooms scenes
  (S.hub.doors ||= []).push({ x: 20, y: 0, to: "br_level_neg1", tx: 10, ty: 10, label: "Slip through the Grey Keyhole (Level -1)" });
  (S.pool.doors ||= []).push({ x: 5, y: 0, to: "br_level_37_2", tx: 10, ty: 10, label: "Follow the Warm Steam (Level 37.2)" });
  (S.level974.doors ||= []).push({ x: 9, y: 0, to: "br_kitty_attic", tx: 9, ty: 9, label: "Climb to Kitty's Dollhouse Attic" });
  (S.level7.doors ||= []).push({ x: 16, y: 0, to: "br_level7_trench", tx: 11, ty: 11, label: "Dive into Level 7 Abyssal Trench" });
  (S.level12.doors ||= []).push({ x: 32, y: 10, to: "br_level_144", tx: 1, ty: 6, label: "Walk east into Level 144" });
  (S.exitinterview.doors ||= []).push({ x: 16, y: 5, to: "br_personnel_annex", tx: 1, ty: 5, label: "Enter the Personnel Files Annex" });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });

  Object.assign(S, {
    br_level_neg1: {
      name: "Level -1 · The Greyscale Hallway",
      room: 1,
      w: 21,
      h: 12,
      base: "grey",
      bg: "#141416",
      tint: "rgba(255,255,255,.05)",
      monster: "smiler",
      hounds: [[5, 5], [15, 5]],
      houndLine: "Your shadow lingered half a step behind the grey wall sconces while the doors murmured softly.",
      props: [["keyhole", 4, 2], ["keyhole", 16, 2], ["crate", 4, 9], ["flask", 16, 9]],
      npcs: [
        npc("br_neg1_whisper", "Archivist", "Mirror Walker Soren-1", 10, 5, "br-spatial-shift", [
          "Color gets checked at the threshold down here—keep north along dry planks or you drop into the overflowing cold basin.",
        ]),
      ],
      doors: [
        { x: 10, y: 11, to: "hub", tx: 20, ty: 1, label: "Climb south to the Hub" },
        { x: 10, y: 0, to: "br_level_neg2", tx: 10, ty: 9, label: "Step into Level -2 Overflowing Pool" },
      ],
    },

    br_level_neg2: {
      name: "Level -2 · Overflowing Pool",
      room: 1,
      w: 20,
      h: 11,
      base: "pool",
      bg: "#0a161c",
      r: [[2, 2, 5, 3, "poolw"], [13, 2, 5, 3, "poolw"]],
      props: [["lampost", 9, 2], ["crate", 4, 8], ["flask", 15, 8]],
      npcs: [
        npc("br_neg2_diver", "Diver", "Filter Keeper Jonas-2", 9, 5, "br-poolrooms", [
          "Everything that splashes out of Level 37 collects smoothly across black slate tiles here without making a sound.",
        ]),
      ],
      doors: [{ x: 10, y: 10, to: "br_level_neg1", tx: 10, ty: 1, label: "Back south to Level -1" }],
    },

    br_level_37_2: {
      name: "Level 37.2 · Warm Steam Baths",
      room: 1,
      w: 21,
      h: 12,
      base: "pool",
      bg: "#88cfd8",
      tint: "rgba(255,255,255,.11)",
      r: [[3, 3, 5, 4, "poolw"], [13, 3, 5, 4, "poolw"]],
      props: [["mask", 10, 2], ["bench", 4, 9], ["bench", 16, 9], ["flask", 10, 8]],
      npcs: [
        npc("br_37_2_bather", null, "Steam Attendant Nori-37", 10, 5, "br-poolrooms", [
          "Safe mist rising from marble drains. Rest your sanity completely before walking back toward the fluorescent hallways.",
        ], { look: { c: "#2f7a88", a: "#e8ffff", st: 3, sk: 1, h: "#20242c", e: "#235", f: "coat" } }),
      ],
      doors: [{ x: 10, y: 11, to: "pool", tx: 5, ty: 1, label: "Return south to Main Poolrooms" }],
    },

    br_kitty_attic: {
      name: "Level 974 · Kitty's Dollhouse Attic",
      room: 1,
      w: 19,
      h: 11,
      base: "home",
      bg: "#281422",
      tint: "rgba(255,175,215,.1)",
      props: [["couch", 4, 2], ["tv", 14, 2], ["cake", 9, 2], ["crate", 3, 8], ["flask", 15, 8]],
      npcs: [
        npc("br_attic_doll", null, "Porcelain Bunny (Kitty's Gift)", 9, 5, "br-kittys-house", [
          "Soft pink carpet tiles stacked to the ceiling rafters. Leave a marble or a warm sandwich on the tea table to win Kitty's favor.",
        ], { look: { c: "#f6d8e8", a: "#ff7ab8", st: 4, sk: 0, h: "#f8b4d6", e: "#412", f: "robe" } }),
      ],
      doors: [{ x: 9, y: 10, to: "level974", tx: 9, ty: 1, label: "Climb down to Kitty's Parlor" }],
    },

    br_level7_trench: {
      name: "Level 7 · Abyssal Bathysphere Trench",
      room: 1,
      w: 23,
      h: 13,
      base: "stone",
      bg: "#040a14",
      tint: "rgba(40,120,210,.15)",
      r: [[1, 1, 6, 9, "poolw"], [16, 2, 5, 5, "poolw"]],
      props: [["monument", 11, 2], ["flare", 8, 9], ["flare", 14, 9], ["flask", 14, 11]],
      npcs: [
        npc("br_level7_boss_npc", null, "The Thing In Level 7", 11, 5, "br-nwr-d4", [
          "Ten miles below the foyer staircase, an ancient black abyssal whale turns slowly beneath shattered bathyspheres.",
        ], { art: "rockb", verb: "Face", boss: "br_thalasso_leviathan_boss" }),
        npc("br_trench_diver", "Diver", "Bathysphere Helmsman Cai", 8, 7, "br-almond-water", [
          "Use this weighted pressure spear—never step off the stone shelf into the open trench water.",
        ], { giveWeapon: "almond_steam_spear" }),
      ],
      doors: [{ x: 11, y: 12, to: "level7", tx: 16, ty: 1, label: "Surface back to Level 7 Foyer" }],
    },

    br_level_144: {
      name: "Level 144 · The White Quiet Office",
      room: 1,
      w: 21,
      h: 12,
      base: "white",
      bg: "#16181e",
      tint: "rgba(255,255,255,.06)",
      props: [["desk", 5, 2], ["desk", 15, 2], ["cabinet", 10, 2], ["crate", 5, 9], ["flask", 15, 9]],
      npcs: [
        npc("br_144_clerk", null, "Desk Quietist Vera-144", 10, 5, "br-inventory", [
          "No buzzing lamps on Floor 144—just empty white stationery desks facing either an after-hours superstore north or Shady Grey east.",
        ], { look: { c: "#c9d2e0", a: "#2a3540", st: 3, sk: 1, h: "#4b4d52", e: "#223", f: "coat" } }),
      ],
      doors: [
        { x: 0, y: 6, to: "level12", tx: 31, ty: 10, label: "Walk west back into Level 12" },
        { x: 10, y: 0, to: "br_level_44", tx: 10, ty: 10, label: "Push through the Shutters (Level 44)" },
        { x: 20, y: 6, to: "br_shady_grey", tx: 1, ty: 7, label: "Step out to Th3 Sh4dy Gr3y" },
      ],
    },

    br_level_44: {
      name: "Level 44 · Closed Superstore After Midnight",
      room: 1,
      w: 21,
      h: 12,
      base: "lino",
      bg: "#101218",
      props: [["shelf", 4, 2], ["shelf", 8, 2], ["shelf", 13, 2], ["shelf", 17, 2], ["booth", 5, 8], ["flask", 15, 8]],
      npcs: [
        npc("br_44_cashier", null, "Night Stockist Tariq-44", 10, 5, "br-inventory", [
          "Endcaps stacked with silent radios, clean socks, and bottled rainwater under half-lit skylights.",
        ], { look: { c: "#344e6c", a: "#e4ebf4", st: 4, sk: 2, h: "#1a1820", e: "#223", f: "apron" } }),
      ],
      doors: [{ x: 10, y: 11, to: "br_level_144", tx: 10, ty: 1, label: "Back south to White Office" }],
    },

    br_shady_grey: {
      name: "Th3 Sh4dy Gr3y · Monochrome Ruin",
      room: 1,
      w: 24,
      h: 14,
      base: "ash",
      bg: "#0b0b0e",
      tint: "rgba(180,180,195,.09)",
      monster: "smiler",
      hounds: [[8, 4], [16, 9]],
      houndLine: "Ashen static flickered through dead slate trees until your compass needle spun free.",
      props: [["deadtree", 5, 3], ["deadtree", 18, 3], ["rockb", 6, 10], ["rockb", 17, 10], ["flare", 12, 3]],
      npcs: [
        npc("br_shady_walker", "Kevin", "Grey Walker Owen", 12, 7, "br-corbenic", [
          "Color drains into fine ash along these broken highways, yet east opens onto an island hovering in clean black void.",
        ]),
      ],
      doors: [
        { x: 0, y: 7, to: "br_level_144", tx: 19, ty: 6, label: "Retreat west to Level 144" },
        { x: 23, y: 7, to: "br_level_999", tx: 1, ty: 6, label: "Cross onto Level 999 Void Island" },
      ],
    },

    br_level_999: {
      name: "Level 999 · The Island of the Void",
      room: 1,
      w: 20,
      h: 12,
      base: "void",
      bg: "#07070c",
      tint: "rgba(140,120,255,.08)",
      props: [["monument", 4, 2], ["monument", 15, 2], ["bench", 4, 9], ["bench", 15, 9], ["flask", 13, 6]],
      npcs: [
        npc("br_999_penitent", "Mae", "Void-Seat Pilgrim Helena", 10, 6, "br-sundays", [
          "Sit quiet long enough under the endless void and every mistake you carried turns light enough to step up the Infinite Spiral Stair.",
        ]),
      ],
      doors: [
        { x: 0, y: 6, to: "br_shady_grey", tx: 22, ty: 7, label: "Back west to Shady Grey" },
        { x: 10, y: 0, to: "br_spiral_stair", tx: 10, ty: 10, label: "Ascend the Infinite Spiral Stair" },
      ],
    },

    br_spiral_stair: {
      name: "Level 9223372036854775807 · The Infinite Spiral Stair",
      room: 1,
      w: 21,
      h: 12,
      base: "stone",
      bg: "#121216",
      tint: "rgba(255,245,215,.08)",
      props: [["lampost", 3, 2], ["lampost", 17, 2], ["keyhole", 4, 8], ["keyhole", 16, 8], ["flask", 14, 5]],
      npcs: [
        npc("br_spiral_guide", "Archivist", "Stair Climber Kaelen-922", 10, 6, "br-corbenic", [
          "Four thousand flights up into white cloudlight. Take this Promised Glass Sabre off the banister before facing the Crown Landing north.",
        ], { giveWeapon: "promised_glass_sabre" }),
      ],
      doors: [
        { x: 10, y: 11, to: "br_level_999", tx: 10, ty: 1, label: "Descend back to Void Island" },
        { x: 10, y: 0, to: "br_promised_land", tx: 10, ty: 10, label: "Step out onto the Promised Land Overlook" },
      ],
    },

    br_promised_land: {
      name: "The Promised Land · Summit Overlook",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#171412",
      tint: "rgba(255,220,145,.11)",
      props: [["monument", 3, 2], ["monument", 17, 2], ["flare", 4, 8], ["flare", 16, 8]],
      npcs: [
        npc("br_spiral_boss_npc", null, "The Summit Gatekeeper", 10, 4, "br-exit-sign", [
          "Built out of pale stair-stone and quiet sky, asking which door outside still waits for your return.",
        ], { art: "monument", verb: "Face", boss: "br_spiral_custodian_boss" }),
        npc("br_promised_witness", "Kevin", "Kevin (Top Step)", 5, 7, "br-sundays", [
          "Every stair finally ends somewhere warm if you keep walking uphill.",
        ]),
      ],
      doors: [{ x: 10, y: 11, to: "br_spiral_stair", tx: 10, ty: 1, label: "Back down the Spiral Stair" }],
    },

    br_personnel_annex: {
      name: "Level ! · Personnel Files Annex",
      room: 1,
      w: 19,
      h: 11,
      base: "office",
      bg: "#141016",
      props: [["cabinet", 3, 2], ["cabinet", 6, 2], ["cabinet", 12, 2], ["cabinet", 15, 2], ["printer", 9, 2], ["flask", 14, 8]],
      npcs: [
        npc("br_annex_archivist", null, "Records Clerk Mara-Annex", 9, 5, "br-base-beta", [
          "Eight hundred red folders marked TRANSFERRED — NONE MISSING. Nobody runs the red hall twice once their name moves to this cabinet.",
        ], { look: { c: "#3f7a5a", a: "#e4fff2", st: 4, sk: 1, h: "#4a3220", e: "#234", f: "smart" } }),
      ],
      doors: [{ x: 0, y: 5, to: "exitinterview", tx: 15, ty: 5, label: "Back to the Exit Interview" }],
    },
  });

  BR.relics.push(
    R("br_neg1_sconce", "br_level_neg1", 10, 8, "Monochrome Wall Sconce", "Emits soft charcoal light that casts two opposite shadows.", "br-spatial-shift"),
    R("br_neg2_skimmer", "br_level_neg2", 9, 7, "Silent Pool Skimmer", "Never ripples water no matter how quickly you sweep the basin.", "br-poolrooms"),
    R("br_37_2_towel", "br_level_37_2", 10, 7, "Warm Bathhouse Towel", "Dry, linen-scented, and warmer than Ohio July air.", "br-poolrooms"),
    R("br_attic_marble", "br_kitty_attic", 13, 6, "Kitty's Glass Cat's-Eye", "A pastel marble traded fairly for a pocket biscuit.", "br-kittys-house"),
    R("br_level7_pressure_bell", "br_level7_trench", 11, 8, "Shattered Bathysphere Bell", "Engraved at 10,000 fathoms inside an impossible indoor sea.", "br-nwr-d4"),
    R("br_144_blank_memo", "br_level_144", 13, 6, "Unprinted White Memo", "Completely blank paper that smells cleanly of cool rain.", "br-inventory"),
    R("br_44_night_receipt", "br_level_44", 13, 7, "Midnight Register Tape", "Prints TOTAL: 0 ITEMS OWED across five yards of white paper.", "br-inventory"),
    R("br_shady_ash_jar", "br_shady_grey", 12, 9, "Shady Grey Cinder Vial", "Rattles softly like old radio static from another century.", "br-corbenic"),
    R("br_999_compass", "br_level_999", 10, 8, "Void Island Star-Compass", "Points upward toward whichever door sits closest to home.", "br-sundays"),
    R("br_spiral_step_tally", "br_spiral_stair", 10, 8, "Notched Brass Handrail", "Stamped 9,223,372,036,854,775,807 on the underside.", "br-corbenic"),
    R("br_promised_feather", "br_promised_land", 14, 7, "Summit Sky Feather", "White as fresh copy paper under open Ohio sunlight.", "br-exit-sign"),
    R("br_annex_folder", "br_personnel_annex", 9, 8, "Folder #000 · Cleared", "Stamped HOME SAFE in emerald green ink.", "br-base-beta"),
  );

  BR.quest.push(
    { id: "br_neg_hall", title: "Monochrome Keyhole", who: "br_neg1_whisper", goal: "Step north-east from the Hub through the Grey Keyhole into Level -1 and Level -2.", say: "Mind the grey sconces—walk north to the Overflowing Pool and check how clean water drains without humming walls.", btn: "Trace the drain", story: "br-spatial-shift" },
    { id: "br_attic_trade", title: "Kitty's Attic", who: "br_attic_doll", goal: "Climb north out of Level 974 into Kitty's Dollhouse Attic.", say: "Leave a small pocket snack on the linen dresser—Kitty remembers every polite houseguest fondly.", btn: "Leave a biscuit", story: "br-kittys-house" },
    { id: "br_trench_beast", title: "Ten Miles Below Level 7", who: "br_trench_diver", goal: "Dive down the north stair of Level 7 into the Abyssal Bathysphere Trench.", say: "Grab the weighted spear from Cai and silence The Thing In Level 7 before returning toward the Poolrooms.", btn: "Take the spear", story: "br-nwr-d4" },
    { id: "br_144_white", title: "White Quiet Desk", who: "br_144_clerk", goal: "Walk east from Level 12 into Level 144 White Quiet Office.", say: "North leads into a peaceful closed superstore (Level 44); east crosses Th3 Sh4dy Gr3y toward Level 999.", btn: "Log white desk", story: "br-inventory" },
    { id: "br_999_pardon", title: "The Void Island", who: "br_999_penitent", goal: "Cross Th3 Sh4dy Gr3y east to Level 999 Island of the Void.", say: "Lay down whatever regret dragged you past the wallpaper and step north onto the Infinite Spiral Stair.", btn: "Climb upward", story: "br-sundays" },
    { id: "br_spiral_crown", title: "Top of the Spiral", who: "br_spiral_boss_npc", goal: "Climb the Infinite Spiral Stair to the Promised Land Summit Overlook.", say: "Defeat the Summit Gatekeeper with Kaelen's glass sabre and claim clean open sky above the Backrooms.", btn: "Ascend to summit", story: "br-exit-sign" },
    { id: "br_annex_clear", title: "Cleared Personnel File", who: "br_annex_archivist", goal: "Pass east out of the Exit Interview into the Personnel Files Annex.", say: "Pull Folder #000 and stamp HOME SAFE across every red-corridor shift you survived.", btn: "Stamp HOME SAFE", story: "br-base-beta" },
  );
}
