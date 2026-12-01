// Blackwood University North Gate Extension: Hell's Peak Estates (Lux & Velvette HOA District).
// 14 scenes covering all 15 episodes of lux-velvette (lv-hp-ep01 through lv-hp-ep15).
export const HELLS_PEAK_QUAD = "bw_hp_culdesac";

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const HELLS_PEAK_RELICS = [
  { id: "bw_hp_please_fine", s: "bw_hp_culdesac", x: 35, y: 12, name: "a Polite-Speech Citation ($500)", text: "Issued because a freshman whispered 'please' while mowing near Velvette's hedge.", story: "lv-hp-ep01" },
  { id: "bw_hp_ruler", s: "bw_hp_boardroom", x: 15, y: 8, name: "the Two-Point-Five-Inch Grass Gauge", text: "Solid brass. Zero tolerance above 2.50 inches.", story: "lv-hp-ep04" },
  { id: "bw_hp_hydrant", s: "bw_hp_fire_lane", x: 14, y: 7, name: "Hell's Peak Fire Walk Clipboard", text: "Every violation checked twice in crimson highlighter.", story: "lv-hp-ep02" },
  { id: "bw_hp_emberbox", s: "bw_hp_covenant_hearth", x: 13, y: 6, name: "Covenant Fire Tinderbox", text: "Contains ash from four apocalypse contracts that tried to foreclose on the cul-de-sac.", story: "lv-hp-ep12" },
  { id: "bw_hp_quietkey", s: "bw_hp_quiet_unit", x: 14, y: 7, name: "Unit Zero Brass Deed", text: "Stamped OCCUPANCY ETERNAL while Lux poured tea.", story: "lv-hp-ep03" },
  { id: "bw_hp_brochure", s: "bw_hp_open_house", x: 15, y: 7, name: "Open House Cookie Plate", text: "Freshly baked to distract prospective ghosts from the basement wards.", story: "lv-hp-ep05" },
  { id: "bw_hp_movingtape", s: "bw_hp_moving_boxes", x: 13, y: 6, name: "Velvette's Packing Tape", text: "Labeled THIS HOUSE MOVES AT NOON.", story: "lv-hp-ep10" },
  { id: "bw_hp_chainlink", s: "bw_hp_chain_office", x: 15, y: 7, name: "Clause 7 Iron Chain Link", text: "Keeps the perimeter bound tighter than a wedding vow.", story: "lv-hp-ep07" },
  { id: "bw_hp_ballot", s: "bw_hp_lower_floor", x: 14, y: 7, name: "Resident Vote Ballot (100% Yes)", text: "All twelve homeowners voted unanimously while holding complimentary cocoa.", story: "lv-hp-ep08" },
  { id: "bw_hp_witnessseal", s: "bw_hp_witness_floor", x: 13, y: 6, name: "Witness Floor Brass Stamp", text: "Requires three knocks and one truthful signature before midnight.", story: "lv-hp-ep11" },
  { id: "bw_hp_threeknocks", s: "bw_hp_velvette_manor", x: 16, y: 8, name: "Three-Knocks Doorknocker", text: "Rings down both sides of the marriage contract.", story: "lv-hp-ep13" },
  { id: "bw_hp_signaturepen", s: "bw_hp_moving_building", x: 15, y: 7, name: "Lux's Signature Party Pen", text: "Signed at the closing toast as the whole cul-de-sac levitated two feet.", story: "lv-hp-ep15" },
];

export function addHellsPeak(world) {
  world.campus.doors.push({ x: 30, y: 0, to: HELLS_PEAK_QUAD, tx: 23, ty: 25, label: "North through Hell's Peak HOA Gate" });

  world[HELLS_PEAK_QUAD] = {
    name: "Hell's Peak Estates · HOA Cul-de-Sac",
    w: 46,
    h: 28,
    base: "lawn",
    bg: "#161820",
    tint: "rgba(255,210,150,.08)",
    r: [
      [22, 0, 2, 28, "path"],
      [4, 13, 38, 2, "road"],
      [18, 9, 10, 8, "stone"],
      [8, 9, 1, 4, "path"],
      [23, 8, 1, 5, "path"],
      [37, 9, 1, 4, "path"],
      [8, 15, 1, 4, "path"],
      [23, 15, 1, 4, "path"],
      [37, 15, 1, 4, "path"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "HOA Boardroom", to: "bw_hp_boardroom", c: "#3a2e46" },
      { x: 19, y: 4, w: 7, h: 4, name: "Fire Safety Walk", to: "bw_hp_fire_lane", c: "#5a2224" },
      { x: 34, y: 4, w: 7, h: 4, name: "The Quiet Unit", to: "bw_hp_quiet_unit", c: "#2c3a44" },
      { x: 4, y: 18, w: 7, h: 5, name: "Open House Unit", to: "bw_hp_open_house", c: "#4e3e32" },
      { x: 19, y: 18, w: 7, h: 5, name: "Chain Clause Annex", to: "bw_hp_chain_office", c: "#2a2838" },
      { x: 34, y: 18, w: 8, h: 5, name: "Velvette & Lux Manor", to: "bw_hp_velvette_manor", c: "#481c30" },
    ],
    props: [
      ["lampost", 18, 9], ["lampost", 27, 9], ["lampost", 18, 16], ["lampost", 27, 16],
      ["tree", 2, 10], ["tree", 43, 10], ["tree", 2, 24], ["tree", 43, 24],
      ["bench", 19, 13], ["bench", 26, 13],
    ],
    npcs: [
      npc("bw_hp_greeter", "Lux", "Lux (Cul-de-Sac Ruler)", 23, 12, "lv-hp-ep01", [
        "Two rules in Hell's Peak: trim the lawn to 2.5 inches, and NEVER say 'please' to a demon or the bylaw sirens wake the block.",
        "Board assessments are due in the northwest hall; the Chain Clause Annex is due south.",
      ], { verb: "Inspect HOA Rules" }),
      npc("bw_hp_inspector", "Velvette", "Velvette (Hedge Warden)", 25, 13, "lv-hp-ep06", [
        "Every deed here outlasts at least three apocalypses. Wipe your boots on the welcome mat.",
      ]),
    ],
    doors: [{ x: 23, y: 27, to: "campus", tx: 30, ty: 2, label: "South back to Blackwood Main Quad" }],
  };

  world.bw_hp_boardroom = {
    name: "HOA Boardroom & Assessment Desk",
    room: 1,
    w: 18,
    h: 11,
    base: "office",
    bg: "#16121c",
    tint: "rgba(255,210,160,.08)",
    props: [["table", 9, 4], ["seat", 5, 4], ["seat", 13, 4], ["cabinet", 3, 1]],
    npcs: [
      npc("bw_hp_treasurer", "Sasha", "Sasha (HOA Counsel)", 9, 6, "lv-hp-ep04", [
        "Special Assessment #04: every resident owes one apocalypse survival drill or forty-five mon in curb paint.",
      ]),
    ],
  };

  world.bw_hp_fire_lane = {
    name: "Fire Safety Walk Station",
    room: 1,
    w: 18,
    h: 11,
    base: "stone",
    bg: "#1a0e10",
    tint: "rgba(255,110,70,.09)",
    props: [["cabinet", 3, 1], ["desk", 9, 4], ["fire", 14, 2]],
    npcs: [
      npc("bw_hp_firewarden", null, "Bylaw Fire Marshal", 9, 5, "lv-hp-ep02", [
        "Exit width: clear. Hydrant paint: regulation scarlet. Covenant brazier: behind the north door.",
      ], { look: { c: "#5a2224", a: "#ffd27a", st: 6, sk: 2, h: "#222", e: "#222", f: "uniform" } }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_hp_covenant_hearth", tx: 8, ty: 8, label: "North to Covenant Hearth" }],
  };

  world.bw_hp_covenant_hearth = {
    name: "Covenant Fire Chamber (Ep. 12)",
    room: 1,
    w: 17,
    h: 10,
    base: "kiln",
    bg: "#180a08",
    tint: "rgba(255,90,40,.12)",
    props: [["kilnring", 8, 3], ["fire", 4, 3], ["fire", 12, 3]],
    npcs: [
      npc("bw_hp_covenant_boss_npc", null, "The HOA Covenant Warden", 8, 5, "lv-hp-ep12", [], { art: "armor", verb: "Face", boss: "hoa_covenant_warden" }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_hp_fire_lane", tx: 9, ty: 1, label: "South back to Fire Station" }],
  };

  world.bw_hp_quiet_unit = {
    name: "Unit Zero · The Quiet Unit",
    room: 1,
    w: 18,
    h: 11,
    base: "carpet",
    bg: "#10141c",
    tint: "rgba(140,180,220,.08)",
    props: [["sofa", 4, 3], ["table", 9, 4], ["shelf", 14, 1]],
    npcs: [
      npc("bw_hp_quiet_tenant", "Kevin", "Kevin (Subletting Unit 0)", 9, 5, "lv-hp-ep03", [
        "Deed of Occupancy came with free sparkling water and zero footsteps upstairs. Suspiciously peaceful.",
      ]),
    ],
  };

  world.bw_hp_open_house = {
    name: "Open House · Moving Day Lounge",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#18120c",
    tint: "rgba(255,200,140,.08)",
    props: [["table", 9, 4], ["sofa", 4, 5], ["desk", 14, 2]],
    npcs: [
      npc("bw_hp_realtor", "Madison", "Madison (Open House Co-Host)", 9, 5, "lv-hp-ep05", [
        "Fresh cookies on every kitchen island! Ask north about the Moving Day crates that keep unpacking themselves.",
      ]),
    ],
    doors: [{ x: 9, y: 0, to: "bw_hp_moving_boxes", tx: 8, ty: 8, label: "North to Moving Day Crates" }],
  };

  world.bw_hp_moving_boxes = {
    name: "Moving Day · Self-Unpacking Attic",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#14100c",
    tint: "rgba(210,170,120,.08)",
    props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 4]],
    npcs: [
      npc("bw_hp_mover", "Dot", "Dot (Moving Day Driver)", 8, 5, "lv-hp-ep10", [
        "Every box has Lux's return address written in two different centuries. Don't drop box #4.",
      ], { giveWeapon: "hoa_shear_blade" }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_hp_open_house", tx: 9, ty: 1, label: "South back to Open House" }],
  };

  world.bw_hp_chain_office = {
    name: "Chain Clause & Ballot Annex",
    room: 1,
    w: 18,
    h: 11,
    base: "stone",
    bg: "#12101a",
    tint: "rgba(180,140,255,.08)",
    props: [["desk", 9, 4], ["cabinet", 3, 2], ["cabinet", 14, 2]],
    npcs: [
      npc("bw_hp_chain_clerk", null, "Chain Clause Clerk", 9, 5, "lv-hp-ep07", [
        "Clause 7 binds the fence links and the resident vote together. Step through north to inspect the Lower & Witness Floors.",
      ], { verb: "Cast Vote", look: { c: "#2a2838", a: "#e8dcc0", st: 6, sk: 1, h: "#444", e: "#222", f: "smart" } }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_hp_lower_floor", tx: 9, ty: 8, label: "Descend to the Lower Floor (Ep. 9)" }],
  };

  world.bw_hp_lower_floor = {
    name: "HOA Sub-Basement · The Lower Floor",
    room: 1,
    w: 18,
    h: 10,
    base: "stone",
    bg: "#0e0c14",
    tint: "rgba(130,150,210,.09)",
    props: [["cabinet", 3, 1], ["cabinet", 14, 1], ["desk", 9, 4]],
    npcs: [
      npc("bw_hp_resident_voter", "Yuki", "Yuki (Resident Ballot Teller)", 9, 5, "lv-hp-ep09", [
        "Twelve out of twelve residents voted to stay bound to Blackwood rather than answer outside collectors.",
      ]),
    ],
    doors: [
      { x: 9, y: 9, to: "bw_hp_chain_office", tx: 9, ty: 1, label: "Up to Chain Clause Annex" },
      { x: 9, y: 0, to: "bw_hp_witness_floor", tx: 8, ty: 8, label: "Down to the Witness Floor (Ep. 11)" },
    ],
  };

  world.bw_hp_witness_floor = {
    name: "The Witness Floor · Notarized Sub-Vault",
    room: 1,
    w: 17,
    h: 10,
    base: "gold",
    bg: "#100a14",
    tint: "rgba(255,215,120,.09)",
    props: [["chair144", 8, 2], ["shelf", 3, 2], ["shelf", 13, 2]],
    npcs: [
      npc("bw_hp_witness_notary", null, "The Witness Notary", 8, 5, "lv-hp-ep11", [
        "Every vow audited here holds across both Platform Zero and Blackwood.",
      ], { look: { c: "#3a2418", a: "#ffd27a", st: 6, sk: 2, h: "#e8dcc0", e: "#222", f: "robe" } }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_hp_lower_floor", tx: 9, ty: 1, label: "Up to the Lower Floor" }],
  };

  world.bw_hp_velvette_manor = {
    name: "Velvette & Lux Manor · Three Knocks Parlor",
    room: 1,
    w: 20,
    h: 12,
    base: "carpet",
    bg: "#180a12",
    tint: "rgba(255,140,180,.09)",
    props: [["sofa", 4, 4], ["sofa", 15, 4], ["table", 10, 4], ["chair144", 10, 2]],
    npcs: [
      npc("bw_hp_velvette_host", "Velvette", "Velvette (Three Knocks Host)", 10, 5, "lv-hp-ep13", [
        "Three knocks means supper; four knocks means the building picked up its foundations to walk away again.",
        "Check the north terrace if the house starts moving on its own.",
      ]),
    ],
    doors: [{ x: 10, y: 0, to: "bw_hp_moving_building", tx: 9, ty: 8, label: "North to the Moving Foundation Deck (Ep. 14-15)" }],
  };

  world.bw_hp_moving_building = {
    name: "The Building That Left · Signature Terrace",
    room: 1,
    w: 19,
    h: 11,
    base: "stone",
    bg: "#0c0a14",
    tint: "rgba(180,140,255,.1)",
    props: [["statue", 4, 2], ["statue", 14, 2], ["table", 9, 4], ["lampost", 9, 2]],
    npcs: [
      npc("bw_hp_moving_boss_npc", null, "The Walking Building Sovereign", 9, 5, "lv-hp-ep14", [], { art: "statue", verb: "Face", boss: "moving_building_boss" }),
      npc("bw_hp_signature_host", "Lux", "Lux (Signature Party)", 5, 6, "lv-hp-ep15", [
        "Here's the Deed Stiletto if anyone tries to re-zone Hell's Peak back into ordinary daylight.",
      ], { giveWeapon: "deed_stiletto" }),
    ],
    doors: [{ x: 9, y: 9, to: "bw_hp_velvette_manor", tx: 10, ty: 1, label: "South back to Three Knocks Parlor" }],
  };
}

export function createHellsPeak(st, ctx) {
  const hp = (st.hellsPeak ||= { rulesChecked: false, voted: false });

  function interact(e) {
    if (e.id === "bw_hp_greeter" && !hp.rulesChecked) {
      ctx.say(e, "Two rules in Hell's Peak: trim the lawn to 2.5 inches, and NEVER say 'please' to a demon. Countersign the Cul-de-Sac Rider?", [
        ["Sign HOA Rider (+50 mon)", () => {
          hp.rulesChecked = true;
          ctx.reward(50);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "HOA Bylaws certified! Wipe your boots on the welcome mat. (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_hp_chain_clerk" && !hp.voted) {
      ctx.say(e, "Resident Vote #08 is open. Drop an affirmative ballot into Clause 7's box to bind the block?", [
        ["Cast Resident Ballot (+55 mon)", () => {
          hp.voted = true;
          ctx.reward(55);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Twelve out of twelve voted yes! Descend north to the Lower Floor. (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => hp };
}
