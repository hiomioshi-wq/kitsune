// Sub-Blackwood & Sasha/Velvette Expansion: 12 scenes covering the Appeal Window, Guest List Parlor,
// Sasha & Velvette Portrait Gallery & House Rules Study, Resident Elevator & Resident Floor,
// Brass Key Station, Last Bell Platform, Classroom Train Car Zero, Convergence Vestibule, and 1642 Original Bargain Vault.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const UNDER_CAMPUS_RELICS = [
  { id: "bw_uc_coffeewin", s: "bw_appeal_window", x: 13, y: 7, name: "a Frosted Appeals Slam-Sash", text: "Cold drip coffee splattered evenly down both panes of Yuki's window.", story: "bw-ep39" },
  { id: "bw_uc_soupbowl", s: "bw_wedding_parlor", x: 13, y: 7, name: "Lux's One-Portion Soup Ladle", text: "Big enough to bathe an anxious retriever.", story: "bw-ep40" },
  { id: "bw_uc_gildedframe", s: "bw_sasha_gallery", x: 13, y: 7, name: "an Unfinished Charcoal Sketch", text: "Velvette crossed out three of Sasha's clauses with lipstick and kept the wedding date.", story: "orig-blackwood-sasha-velvette-7" },
  { id: "bw_uc_houseruletag", s: "bw_house_rules_study", x: 13, y: 7, name: "Clause One (No Knives at Table)", text: "Immediately struck out by Velvette's red pen: TEASPOONS EXEMPT.", story: "orig-blackwood-sasha-velvette-8" },
  { id: "bw_uc_brassbutton", s: "bw_resident_elevator", x: 11, y: 7, name: "Elevator Button B-RESIDENT", text: "Pried off the panel in 1979 so freshmen couldn't take the lift home.", story: "bw-ep45" },
  { id: "bw_uc_sealplate", s: "bw_resident_floor", x: 17, y: 8, name: "Tumbler Stamp #03", text: "Heavy brass cylinder locking the sub-campus rail tunnel.", story: "bw-ep45" },
  { id: "bw_uc_brasskey", s: "bw_brass_key_station", x: 17, y: 9, name: "a Warm Convergence Brass Key", text: "Cuts cleanly through Blackwood dry-wall into Platform Zero.", story: "bw-ep46" },
  { id: "bw_uc_bellticket", s: "bw_classroom_station", x: 16, y: 9, name: "a Punched Last-Bell Pass", text: "Valid for one midnight departure out of Mortality Services.", story: "bw-ep51" },
  { id: "bw_uc_carzerochalk", s: "bw_night_train_car", x: 15, y: 8, name: "a Bolted Desk Inkwell", text: "Velvet seat cushion numbered 144-B.", story: "bw-ep51" },
  { id: "bw_uc_charterverse", s: "bw_bargain_vault", x: 16, y: 9, name: "the 1642 Chorus Manuscript", text: "Original ink, signed before anybody asked the Choir what they wanted.", story: "bw-ep71" },
];

export function addUnderCampus(world) {
  world.mortality.doors.push({ x: 2, y: 11, to: "bw_appeal_window", tx: 8, ty: 1, label: "Step to The Appeal Window" });
  world.admin.doors.push({ x: 13, y: 10, to: "bw_resident_elevator", tx: 7, ty: 1, label: "Take the Resident Elevator Down" });
  world.penthouse.doors.push({ x: 0, y: 2, to: "bw_wedding_parlor", tx: 15, ty: 4, label: "Enter Guest List & Portrait Parlor" });

  world.bw_appeal_window = {
    name: "Mortality Services · The Appeal Window",
    room: 1,
    w: 17,
    h: 10,
    base: "office",
    bg: "#12151a",
    props: [["desk", 4, 3], ["desk", 12, 3], ["screen", 8, 1], ["bench", 4, 7]],
    npcs: [
      npc("bw_appeal_clerk", null, "Appeals Window Clerk", 6, 4, "bw-ep39", [
        "Notice of Closure appeals take forty minutes per vowel. Please hold your iced coffee clear of the automatic guillotine sash.",
      ], { look: { c: "#2e323c", a: "#e8dcc0", st: 6, sk: 1, h: "#8a867c", e: "#222", f: "smart" } }),
      npc("bw_yuki_appeal", "Yuki", "Yuki (Spilled Coffee)", 12, 5, "bw-ep39", [
        "The glass slammed shut on my latte again. Take the service hall east if you're heading down to the Resident Floor.",
      ]),
    ],
    doors: [
      { x: 8, y: 0, to: "mortality", tx: 2, ty: 10, label: "Back to Mortality Services" },
      { x: 16, y: 5, to: "bw_resident_elevator", tx: 1, ty: 5, label: "Through Service Door to Resident Elevator" },
    ],
  };

  world.bw_wedding_parlor = {
    name: "Penthouse Annex · Guest List & Soup Pot",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#1b101c",
    tint: "rgba(255,150,200,.08)",
    props: [["table", 8, 4], ["stove", 13, 2], ["sofa", 4, 7], ["lampost", 3, 2]],
    npcs: [
      npc("bw_velvette_rules", "Velvette", "Velvette (Crossing Names)", 6, 4, "bw-ep40", [
        "I just crossed off four deans, two horsemen, and my cousin-in-law who brought sourdough.",
        "If Lux adds one more potato to that dog-sized soup pot we're catering an army.",
      ]),
      npc("bw_lux_soup", "Lux", "Lux (Dog-Sized Soup Pot)", 11, 4, "bw-ep40", [
        "Darling, it is ONE modest portion of soup for two people and maybe Sasha's legal team.",
      ]),
      npc("bw_sasha_cake", "Sasha", "Sasha (Two-Handed Cake Box)", 8, 7, "bw-ep40", [
        "I am holding a three-tier almond-vanilla cake box with both hands and zero tolerance for stairwells.",
      ]),
    ],
    doors: [
      { x: 16, y: 4, to: "penthouse", tx: 1, ty: 2, label: "Back to Penthouse" },
      { x: 0, y: 4, to: "bw_sasha_gallery", tx: 15, ty: 4, label: "Into Sasha & Velvette's Portrait Gallery" },
      { x: 8, y: 0, to: "bw_house_rules_study", tx: 8, ty: 8, label: "Into The House Rules Study" },
    ],
  };

  world.bw_sasha_gallery = {
    name: "Sasha & Velvette's Portrait Gallery",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#160e16",
    props: [["screen", 4, 2], ["screen", 8, 2], ["screen", 12, 2], ["sofa", 8, 7]],
    npcs: [
      npc("bw_unfinished_portrait", null, "The Unfinished Portrait", 8, 3, "orig-blackwood-sasha-velvette-7", [
        "Oil canvas of Velvette sharpening Gerald while Sasha audits the frame molding.",
      ], { art: "screen", verb: "Examine" }),
      npc("bw_velvette_gal", "Velvette", "Velvette (Holding a Knife)", 5, 6, "orig-blackwood-sasha-velvette-7", [
        "Take this braided chain from our third anniversary rehearsal. Don't drop it on Lux's silk rug.",
      ], { giveWeapon: "house_rules_chain" }),
    ],
    doors: [{ x: 16, y: 4, to: "bw_wedding_parlor", tx: 1, ty: 4, label: "Back to Guest List Parlor" }],
  };

  world.bw_house_rules_study = {
    name: "The House Rules Study",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#140e18",
    props: [["desk", 8, 3], ["shelf", 3, 1], ["shelf", 13, 1], ["lampost", 3, 7]],
    npcs: [
      npc("bw_house_rules_ledger", null, "House Rules Ledger", 8, 4, "orig-blackwood-sasha-velvette-8", [
        "Co-sign Sasha, Lux, and Velvette's House Rules Agreement?",
      ], { art: "book", verb: "Sign", bwHouseRules: true }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_wedding_parlor", tx: 8, ty: 1, label: "Back to Guest List Parlor" }],
  };

  world.bw_resident_elevator = {
    name: "The Resident Elevator · Sub-Floor B",
    room: 1,
    w: 15,
    h: 10,
    base: "stone",
    bg: "#0a0a12",
    tint: "rgba(180,150,255,.08)",
    props: [["screen", 7, 2], ["lampost", 3, 2], ["lampost", 11, 2]],
    npcs: [
      npc("bw_elevator_panel", null, "Floor Panel (B1–B9–RESIDENT)", 7, 3, "bw-ep45", [
        "*Ding.* Next stop: The Resident Floor. Please hold onto your mortal paperwork and your shoes.",
      ], { art: "screen", verb: "Press" }),
    ],
    doors: [
      { x: 7, y: 0, to: "admin", tx: 13, ty: 9, label: "Up to Administration" },
      { x: 0, y: 5, to: "bw_appeal_window", tx: 15, ty: 5, label: "West to Appeal Window" },
      { x: 7, y: 9, to: "bw_resident_floor", tx: 10, ty: 1, label: "Descend to The Resident Floor" },
    ],
  };

  world.bw_resident_floor = {
    name: "The Resident Floor · Corridor of Brass Locks",
    room: 1,
    w: 21,
    h: 12,
    base: "stone",
    bg: "#090a10",
    tint: "rgba(180,140,80,.1)",
    monster: "follower",
    hounds: [[5, 4], [15, 4], [10, 8]],
    houndLine: "A night resident locked your hall pass in a brass tumbler.",
    props: [["cabinet", 3, 2], ["cabinet", 17, 2], ["lampost", 4, 9], ["lampost", 16, 9]],
    npcs: [
      npc("bw_lock_0", null, "Brass Lock Alpha", 6, 3, "bw-ep45", ["First tumbler of the Convergence seal."], { art: "kilnring", verb: "Turn", bwBrassLock: 0 }),
      npc("bw_lock_1", null, "Brass Lock Beta", 10, 3, "bw-ep45", ["Second tumbler of the Convergence seal."], { art: "kilnring", verb: "Turn", bwBrassLock: 1 }),
      npc("bw_lock_2", null, "Brass Lock Gamma", 14, 3, "bw-ep45", ["Third tumbler of the Convergence seal."], { art: "kilnring", verb: "Turn", bwBrassLock: 2 }),
    ],
    doors: [
      { x: 10, y: 0, to: "bw_resident_elevator", tx: 7, ty: 8, label: "Back up to Elevator" },
      { x: 20, y: 6, to: "bw_brass_key_station", tx: 1, ty: 6, label: "East to The Brass Key Station" },
    ],
  };

  world.bw_brass_key_station = {
    name: "Sub-Blackwood · The Brass Key Station",
    room: 1,
    w: 22,
    h: 13,
    base: "glass",
    bg: "#070b14",
    tint: "rgba(90,170,255,.1)",
    r: [[2, 5, 18, 2, "line"]],
    props: [["lampost", 4, 2], ["lampost", 17, 2], ["bench", 6, 9], ["bench", 15, 9]],
    npcs: [
      npc("bw_conv_madison", "Madison", "Madison (First Convergence Door)", 7, 5, "bw-ep46", [
        "I brought Lux, Velvette, Dot, and Yuki straight through the basement wall, bestie! Turns out Blackwood sits right over Platform Zero.",
      ]),
      npc("bw_conv_dot", null, "Dot (Checking the Key)", 11, 5, "bw-ep46", [
        "Heavy brass teeth, stamped CONVERGENCE DOOR 01. Fits half the stations on the map.",
      ], { look: { c: "#6a4528", a: "#ffe8b0", st: 6, sk: 2, h: "#b9b6b0", e: "#222", f: "apron" } }),
      npc("bw_conv_yuki", "Yuki", "Yuki (Brass Key)", 15, 5, "bw-ep46", [
        "Keep the spare Brass Key Blade. Nothing underground locks cleanly anyway.",
      ], { giveWeapon: "brass_key_blade" }),
    ],
    doors: [
      { x: 0, y: 6, to: "bw_resident_floor", tx: 19, ty: 6, label: "West to Resident Floor" },
      { x: 21, y: 6, to: "bw_classroom_station", tx: 1, ty: 6, label: "East to The Last Bell Platform" },
      { x: 11, y: 12, to: "bw_convergence_vestibule", tx: 9, ty: 1, label: "South to Convergence Vestibule" },
    ],
  };

  world.bw_classroom_station = {
    name: "Sub-Blackwood · The Last Bell Platform",
    room: 1,
    w: 21,
    h: 12,
    base: "stone",
    bg: "#080812",
    r: [[1, 5, 19, 2, "line"]],
    props: [["lampost", 3, 2], ["lampost", 17, 2], ["bench", 10, 8], ["screen", 10, 2]],
    npcs: [
      npc("bw_lastbell_sasha", "Sasha", "Sasha (Boarding Platform)", 6, 3, "bw-ep51", [
        "The last bell turned Classroom 1 into an express platform. Every passenger has an incomplete class credit.",
      ]),
      npc("bw_lastbell_mina", "Mina", "Mina (Timetable Script)", 14, 3, "bw-ep51", [
        "Take this Last-Bell Bronze Clapper. My timetable script crashed twice trying to reroute around tomorrow.",
      ], { giveWeapon: "last_bell_clapper" }),
    ],
    doors: [
      { x: 0, y: 6, to: "bw_brass_key_station", tx: 20, ty: 6, label: "Back to Brass Key Station" },
      { x: 20, y: 6, to: "bw_night_train_car", tx: 1, ty: 5, label: "Board Classroom Train · Car Zero" },
    ],
  };

  world.bw_night_train_car = {
    name: "Classroom Train · Car Zero",
    room: 1,
    w: 21,
    h: 11,
    base: "wood",
    bg: "#0c0a12",
    monster: "follower",
    hounds: [[6, 3, "shoot"], [14, 3, "shoot"], [10, 7, "charge"]],
    houndLine: "A bolted desk proctor handed you a pop quiz on your own obituary.",
    props: [["seat", 4, 2], ["seat", 16, 2], ["desk", 10, 5], ["lampost", 18, 8]],
    npcs: [
      npc("bw_train_proctor", null, "Car Zero Proctor", 16, 5, "bw-ep51", [
        "Final rail examination: answer one question honestly to pass Car Zero.",
      ], { bwTrainQuiz: true, look: { c: "#1c2438", a: "#ffd27a", st: 6, sk: 1, h: "#8a8a8e", e: "#222", f: "uniform" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_classroom_station", tx: 19, ty: 6, label: "Step off onto Last Bell Platform" }],
  };

  world.bw_convergence_vestibule = {
    name: "The Convergence Vestibule",
    room: 1,
    w: 19,
    h: 11,
    base: "lattice",
    bg: "#05060e",
    tint: "rgba(255,200,100,.09)",
    props: [["lampost", 4, 2], ["lampost", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
    npcs: [
      npc("bw_conv_signpost", null, "Convergence Signpost (Blackwood ↔ Platform Zero)", 9, 5, "bw-ep46", [
        "EAST TRACK: PLATFORM ZERO · HALF-MOON EXPRESS. SOUTH STAIR: THE 1642 ORIGINAL BARGAIN.",
      ], { art: "lampost", verb: "Read" }),
    ],
    doors: [
      { x: 9, y: 0, to: "bw_brass_key_station", tx: 11, ty: 11, label: "North to Brass Key Station" },
      { x: 9, y: 10, to: "bw_bargain_stair", tx: 11, ty: 1, label: "Descend Stair of the Original Bargain" },
    ],
  };

  world.bw_bargain_stair = {
    name: "Stair of the Original Bargain",
    room: 1,
    w: 22,
    h: 11,
    base: "stone",
    bg: "#07040a",
    tint: "rgba(180,30,60,.16)",
    toothLine: "The 1642 steps sang a fourth-part harmony and bit clean through your boots.",
    teeth: [5, 9, 13, 17].flatMap((x) => [2, 3, 4, 5, 6, 7, 8].map((y) => [x, y])),
    doors: [
      { x: 11, y: 0, to: "bw_convergence_vestibule", tx: 9, ty: 9, label: "Up to Convergence Vestibule" },
      { x: 11, y: 10, to: "bw_bargain_vault", tx: 10, ty: 1, label: "Enter The Original Bargain Vault (1642)" },
    ],
  };

  world.bw_bargain_vault = {
    name: "The Original Bargain Vault · 1642",
    room: 1,
    w: 21,
    h: 13,
    base: "gold",
    bg: "#0d060a",
    tint: "rgba(255,140,80,.12)",
    props: [["kilnring", 10, 4], ["lampost", 4, 2], ["lampost", 16, 2], ["chair144", 10, 9]],
    npcs: [
      npc("bw_bargain_boss", null, "The 1642 Charter Choir", 10, 6, "bw-ep71", [], { art: "statue", verb: "Face", boss: "original_bargain" }),
    ],
    doors: [{ x: 10, y: 0, to: "bw_bargain_stair", tx: 11, ty: 9, label: "Back up the Bargain Stair" }],
  };
}

export function createUnderCampus(state, ctx) {
  const get = () => (state.underCampus ||= { houseRules: false, locks: [], trainQuiz: false });
  const interact = (node) => {
    const s = get();
    if (node.bwHouseRules) {
      if (s.houseRules) {
        ctx.say(node, "Counter-signed in triplicate. Rule 1 remains: nobody asks about the toaster.");
        return true;
      }
      ctx.say(node, "Co-sign the House Rules Ledger for Lux, Velvette, and Sasha's penthouse truce?", [
        ["Co-sign House Rules (+140 mon)", () => {
          s.houseRules = true;
          ctx.save();
          ctx.reward(140);
          ctx.ping("done");
          ctx.say(node, "Velvette signs with Gerald's ruler, Lux applauds, and Sasha bills a clean flat fee. (+140 mon)");
        }, 1],
      ]);
      return true;
    }
    if (node.bwBrassLock != null) {
      if (s.locks.includes(node.bwBrassLock)) {
        ctx.say(node, `Tumbler ${node.bwBrassLock + 1}/3 is already turned.`);
        return true;
      }
      s.locks.push(node.bwBrassLock);
      ctx.save();
      ctx.ping("choice");
      if (s.locks.length >= 3) {
        ctx.reward(180);
        ctx.ping("done");
        ctx.say(node, "All three Brass Locks click open at once! The Brass Key Station track ahead hums with blue light. (+180 mon)");
      } else {
        ctx.say(node, `Brass Lock turned! (${s.locks.length}/3 tumblers set)`);
      }
      return true;
    }
    if (node.bwTrainQuiz) {
      if (s.trainQuiz) {
        ctx.say(node, "Credit awarded: PASSED WITH HONORS · CLASSROOM TRAIN ZERO.");
        return true;
      }
      ctx.say(node, "Final Question: Where does the Last Bell Platform actually connect?", [
        ["Platform Zero (+160 mon)", () => {
          s.trainQuiz = true;
          ctx.save();
          ctx.reward(160);
          ctx.ping("done");
          ctx.say(node, "The Proctor stamps PASSED across your palm in gold ink. (+160 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  };
  return { interact, journal: () => get() };
}
