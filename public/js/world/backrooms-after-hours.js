// Backrooms expansion wing I: Backrooms: After Hours (ep01-04) and Classic Deep Levels (Levels 2, 5, 8, 9, 10, 14, 55, 667).
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addBackroomsAfterHours(BR) {
  const S = BR.scenes;
  if (S.br_ah_learning_floor) return;

  // Wire bidirectional connections to existing Backrooms wings
  (S.level4.doors ||= []).push({ x: 12, y: 0, to: "br_ah_learning_floor", tx: 12, ty: 12, label: "Push past the Fire Stairs (Floor 4.B)" });
  (S.level3.doors ||= []).push({ x: 33, y: 7, to: "br_level_2", tx: 1, ty: 6, label: "Crawl into the Steam Conduit (Level 2)" });
  (S.level11.doors ||= []).push({ x: 20, y: 0, to: "br_level_9", tx: 14, ty: 14, label: "Walk north past the streetlights to Level 9" });
  (S.level6.doors ||= []).push({ x: 12, y: 0, to: "br_level_667", tx: 10, ty: 10, label: "Descend into the Smiler Warren (Level 667)" });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });

  Object.assign(S, {
    br_ah_learning_floor: {
      name: "Floor 4.B · The Floor That Learns",
      room: 1,
      w: 24,
      h: 14,
      base: "concrete",
      bg: "#15171c",
      tint: "rgba(185,205,235,.08)",
      monster: "smiler",
      hounds: [[6, 5], [17, 5]],
      houndLine: "An unfiled desk lamp flickered straight above your ear and learned the rhythm of your footsteps.",
      props: [["desk", 4, 2], ["desk", 19, 2], ["crate", 5, 10], ["flask", 18, 10], ["keyhole", 12, 2]],
      npcs: [
        npc("br_ah_lead", "Archivist", "Night Supervisor Tessa", 12, 6, "backrooms-after-hours-ep01", [
          "The carpet remembers every pair of sneakers that crossed it between midnight and three.",
          "Don't take the same hallway twice in one breath or the ceiling tiles shuffle the break room door.",
        ]),
        npc("br_ah_intern", null, "Clock-In Clerk Dale", 8, 9, "backrooms-after-hours-ep01", [
          "Timecard says 12:04 a.m. since last November. West goes to the Copy Room; east leads to the Break Room.",
        ], { look: { c: "#434c5a", a: "#e4ebf4", st: 4, sk: 2, h: "#28221e", e: "#234", f: "coat" } }),
      ],
      doors: [
        { x: 12, y: 13, to: "level4", tx: 12, ty: 1, label: "Back down to Level 4 Office" },
        { x: 23, y: 7, to: "br_ah_break_room", tx: 1, ty: 5, label: "Enter the Break Room Below" },
        { x: 0, y: 7, to: "br_ah_copy_room", tx: 17, ty: 5, label: "Enter the Copy Room" },
        { x: 12, y: 0, to: "br_ah_night_shift", tx: 10, ty: 10, label: "Clock in for the Night Shift" },
      ],
    },

    br_ah_break_room: {
      name: "Floor 4.B · The Break Room Below",
      room: 1,
      w: 18,
      h: 11,
      base: "lino",
      bg: "#161412",
      props: [["fridgeb", 15, 2], ["booth", 4, 2], ["booth", 9, 2], ["couch", 4, 8], ["flask", 14, 8]],
      npcs: [
        npc("br_ah_break_cook", "Waitress", "Break-Room Mara-Two", 6, 5, "backrooms-after-hours-ep02", [
          "Almond Water goes in the bottom crisper beside somebody's labeled yogurt from 1994.",
          "Clip this sharpened janitor badge blade onto your sleeve if the copier static starts chasing you.",
        ], { giveWeapon: "after_hours_badge_blade" }),
        npc("br_ah_vending", null, "Unplugged Fridge #0", 15, 4, "backrooms-after-hours-ep02", [
          "Humming comfortably despite zero wire trailing to the baseboard.",
        ], { art: "crate", verb: "Open" }),
      ],
      doors: [{ x: 0, y: 5, to: "br_ah_learning_floor", tx: 22, ty: 7, label: "Back to Floor 4.B" }],
    },

    br_ah_copy_room: {
      name: "Floor 4.B · The Copy Room",
      room: 1,
      w: 19,
      h: 11,
      base: "office",
      bg: "#12151c",
      props: [["printer", 3, 2], ["printer", 15, 2], ["cabinet", 7, 2], ["cabinet", 11, 2], ["crate", 4, 8]],
      npcs: [
        npc("br_ah_copier_clerk", null, "Printrunner Yael-BR", 9, 5, "backrooms-after-hours-ep03", [
          "Every time you clear tray two, it spits out a floorplan of whichever house you miss most.",
          "Take the steel paper-trimmer blade before the Night Shift door unlatches.",
        ], { giveWeapon: "copier_paper_cleaver", look: { c: "#344a62", a: "#e4f2ff", st: 4, sk: 1, h: "#1c1824", e: "#234", f: "smart" } }),
        npc("br_ah_scanner", null, "Toner Cartridge Ghost", 14, 6, "backrooms-after-hours-ep03", [
          "9999 COPIES REQUESTED OF ONE BLANK HALLWAY.",
        ], { art: "spark", verb: "Inspect" }),
      ],
      doors: [{ x: 18, y: 5, to: "br_ah_learning_floor", tx: 1, ty: 7, label: "Back to Floor 4.B" }],
    },

    br_ah_night_shift: {
      name: "Floor 4.B · The Night Shift Corridor",
      room: 1,
      w: 21,
      h: 12,
      base: "blackout",
      bg: "#090a0e",
      tint: "rgba(95,140,210,.11)",
      props: [["siren", 3, 2], ["siren", 17, 2], ["desk", 5, 8], ["desk", 15, 8], ["flask", 14, 4]],
      npcs: [
        npc("br_night_boss_npc", null, "The Night Shift Overseer", 10, 4, "backrooms-after-hours-ep04", [
          "Holding a brass punch-clock spitting infinite overtime tickets across wet carpet.",
        ], { art: "flare", verb: "Face", boss: "br_night_shift_boss" }),
        npc("br_ah_guard", "Hays", "Watchman Vance-B", 6, 6, "backrooms-after-hours-ep04", [
          "North stairs past the time-clock open into a suburban cul-de-sac that only looks like yours until you open the pantry.",
        ]),
      ],
      doors: [
        { x: 10, y: 11, to: "br_ah_learning_floor", tx: 12, ty: 1, label: "Back to Floor 4.B" },
        { x: 10, y: 0, to: "br_level_55", tx: 9, ty: 8, label: "Step into Level 55" },
      ],
    },

    br_level_55: {
      name: "Level 55 · Home That Wasn't Mine",
      room: 1,
      w: 18,
      h: 10,
      base: "home",
      bg: "#181512",
      props: [["couch", 4, 2], ["tv", 9, 1], ["fridgeb", 15, 2], ["crate", 3, 7], ["flask", 13, 7]],
      npcs: [
        npc("br_55_resident", "Mae", "Window Watcher Mae-55", 9, 5, "br-spatial-shift", [
          "Wrong wallpaper in the hallway, right mugs on the rack. Do not tell the kitchen clock what year it is.",
        ]),
      ],
      doors: [{ x: 9, y: 9, to: "br_ah_night_shift", tx: 10, ty: 1, label: "Back to Night Shift" }],
    },

    br_level_2: {
      name: "Level 2 · Pipe Dreams",
      room: 1,
      w: 34,
      h: 13,
      base: "concrete",
      bg: "#16110e",
      tint: "rgba(210,120,55,.09)",
      monster: "clump",
      hounds: [[11, 5], [22, 8]],
      houndLine: "A hissing seam burst overheated steam onto your paws while something scraped inside Pipe Three.",
      r: [[4, 1, 12, 2, "pipe"], [19, 1, 11, 2, "pipe"], [4, 10, 26, 2, "pipe"]],
      props: [["spark", 8, 4], ["spark", 19, 8], ["spark", 27, 4], ["crate", 14, 8], ["flask", 23, 4]],
      npcs: [
        npc("br_pipe_runner", "Duke", "Steam Runner Pike", 9, 6, "br-fresh-meat", [
          "Follow the cold copper pipes to find M.E.G. air ducts; avoid the screaming pipes.",
          "Catch this insulated copper pipe wrench before you climb to Level 5.",
        ], { giveWeapon: "pipe_steam_wrench" }),
        npc("br_pipe_valve", null, "Main Valve #12", 25, 6, "br-inventory", [
          "Still warm from Level 3's turbine floor.",
        ], { art: "spark", verb: "Turn" }),
      ],
      doors: [
        { x: 0, y: 6, to: "level3", tx: 32, ty: 7, label: "Crawl back to Level 3" },
        { x: 33, y: 6, to: "br_level_8", tx: 1, ty: 7, label: "Drop into Level 8 (Cave System)" },
        { x: 17, y: 0, to: "br_level_5", tx: 12, ty: 12, label: "Climb the brass service ladder (Level 5)" },
      ],
    },

    br_level_8: {
      name: "Level 8 · Cave of Rust & Webs",
      room: 1,
      w: 25,
      h: 15,
      base: "stone",
      bg: "#0b090a",
      tint: "rgba(180,90,70,.08)",
      monster: "clump",
      hounds: [[8, 4], [17, 10], [19, 5]],
      houndLine: "Iron webs snapped taut across a stalagmite before you kicked yourself free.",
      props: [["rockb", 5, 3], ["rockb", 12, 11], ["rockb", 20, 4], ["deadtree", 16, 4], ["flask", 10, 8]],
      npcs: [
        npc("br_cave_miner", null, "Caver Torin (M.E.G.)", 9, 7, "br-nwr-d4", [
          "Flashlights last four hours in this cavern; Almond Water keeps your compass pointing down-slope.",
        ], { look: { c: "#54423a", a: "#e8d27a", st: 5, sk: 3, h: "#28221e", e: "#211", f: "coat" } }),
      ],
      doors: [{ x: 0, y: 7, to: "br_level_2", tx: 32, ty: 6, label: "Climb back up to Pipe Dreams" }],
    },

    br_level_5: {
      name: "Level 5 · The Terror Hotel",
      room: 1,
      w: 24,
      h: 14,
      base: "carpetRed",
      bg: "#1c0e12",
      tint: "rgba(215,155,70,.08)",
      props: [["teller", 5, 3], ["teller", 6, 3], ["couch", 17, 3], ["couch", 18, 3], ["lampost", 3, 10], ["lampost", 20, 10]],
      npcs: [
        npc("br_hotel_clerk", null, "Desk Bellhop Orson", 6, 5, "br-base-beta", [
          "Mahogany wallpaper stretched back to 1924. Don't check in at Desk Four unless you plan to gamble in the Beverly Room north.",
        ], { look: { c: "#641c28", a: "#ffe08a", st: 6, sk: 2, h: "#1a181c", e: "#211", f: "uniform" } }),
        npc("br_hotel_guest", "Sterling", "Check-In Guest Clara-5", 16, 9, "br-inventory", [
          "East corridor drops straight down into the Brass Boiler Wing.",
        ]),
      ],
      doors: [
        { x: 12, y: 13, to: "br_level_2", tx: 17, ty: 1, label: "Climb down to Pipe Dreams" },
        { x: 12, y: 0, to: "br_beverly_room", tx: 9, ty: 9, label: "Step into the Beverly Room" },
        { x: 23, y: 7, to: "br_boiler_wing", tx: 1, ty: 5, label: "Enter the Brass Boiler Wing" },
      ],
    },

    br_beverly_room: {
      name: "Level 5 · The Beverly Room & Ballroom",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#190c12",
      props: [["table", 4, 3], ["table", 14, 3], ["monument", 3, 7], ["monument", 15, 7], ["flask", 9, 8]],
      npcs: [
        npc("br_hotel_boss_npc", null, "The Velvet Concierge", 9, 4, "br-inventory", [
          "Three ivory brass room keys orbiting a floating chandelier.",
        ], { art: "mask", verb: "Face", boss: "br_hotel_concierge_boss" }),
      ],
      doors: [{ x: 9, y: 10, to: "br_level_5", tx: 12, ty: 1, label: "Back to Terror Hotel Lobby" }],
    },

    br_boiler_wing: {
      name: "Level 5 · Brass Boiler Wing",
      room: 1,
      w: 18,
      h: 10,
      base: "brick3",
      bg: "#160a08",
      props: [["spark", 3, 2], ["spark", 14, 2], ["pipe", 8, 2], ["crate", 5, 7], ["flask", 13, 7]],
      npcs: [
        npc("br_boiler_stoker", "Okonkwo", "Stoker Hale", 9, 5, "backrooms-after-hours-ep02", [
          "Every brass valve down here vents half a scream out of the Level ! hospital sprinklers.",
        ]),
      ],
      doors: [{ x: 0, y: 5, to: "br_level_5", tx: 22, ty: 7, label: "Back to Terror Hotel" }],
    },

    br_level_9: {
      name: "Level 9 · The Darkened Suburbs",
      room: 1,
      w: 28,
      h: 16,
      base: "street",
      bg: "#07090d",
      tint: "rgba(35,55,95,.14)",
      monster: "smiler",
      hounds: [[6, 5], [21, 5], [7, 12], [21, 12]],
      houndLine: "A Neighbourhood Watchbeam swept across the wet lawn and woke two Smilers behind the hedge.",
      r: [[1, 1, 26, 2, "sidewalk"], [1, 13, 26, 2, "sidewalk"], [2, 3, 5, 4, "homew"], [21, 3, 5, 4, "homew"]],
      props: [["lampost", 10, 4], ["lampost", 18, 4], ["deadtree", 10, 11], ["deadtree", 18, 11], ["civic", 14, 10]],
      npcs: [
        npc("br_suburb_scout", "Leo", "Scout Nia-9", 14, 6, "br-nwr-d4", [
          "Follow the arrows painted on the wet mailboxes north to the Wheat Field (Level 10)—never look back down the cul-de-sac.",
        ]),
      ],
      doors: [
        { x: 14, y: 15, to: "level11", tx: 20, ty: 1, label: "Back south to Endless City" },
        { x: 14, y: 0, to: "br_level_10", tx: 14, ty: 14, label: "Walk out past the fog wall to Level 10" },
      ],
    },

    br_level_10: {
      name: "Level 10 · The Bumper Crop",
      room: 1,
      w: 28,
      h: 16,
      base: "meadow",
      bg: "#1b1d12",
      tint: "rgba(220,210,130,.08)",
      props: [["crate", 4, 3], ["crate", 23, 3], ["deadtree", 6, 11], ["deadtree", 22, 11], ["flask", 14, 4]],
      npcs: [
        npc("br_field_farmer", null, "Harvest Keeper Seth", 14, 8, "br-inventory", [
          "Rain drips gently onto endless wheat rows; nothing inside this level bites unless you bring the noise yourself.",
          "Follow the dirt wagon rut east into Paradise Infirmary.",
        ], { look: { c: "#645832", a: "#fff0b2", st: 5, sk: 2, h: "#483a24", e: "#221", f: "coat" } }),
      ],
      doors: [
        { x: 14, y: 15, to: "br_level_9", tx: 14, ty: 1, label: "Back south to Darkened Suburbs" },
        { x: 27, y: 8, to: "br_level_14", tx: 1, ty: 5, label: "Step into Paradise Infirmary (Level 14)" },
      ],
    },

    br_level_14: {
      name: "Level 14 · Paradise Infirmary",
      room: 1,
      w: 20,
      h: 11,
      base: "linoG",
      bg: "#121a16",
      tint: "rgba(180,255,215,.07)",
      props: [["fridgeb", 3, 2], ["booth", 14, 2], ["crate", 4, 8], ["flask", 16, 8]],
      npcs: [
        npc("br_14_doctor", "M.E.G. Medic", "Nurse Lin-14", 10, 5, "br-corbenic", [
          "Clean linen sheets and calm rain outdoors—rest your sanity before heading down toward the red doors.",
        ]),
      ],
      doors: [{ x: 0, y: 5, to: "br_level_10", tx: 26, ty: 8, label: "Back west to the Wheat Field" }],
    },

    br_level_667: {
      name: "Level 667 · The Smiler Warren",
      room: 1,
      w: 21,
      h: 12,
      base: "blackout",
      bg: "#030305",
      tint: "rgba(255,255,255,.04)",
      monster: "smiler",
      hounds: [[5, 4], [15, 4], [6, 8], [15, 8]],
      houndLine: "Four pairs of floating crescent teeth close ranks in pitch dark.",
      props: [["spark", 3, 2], ["spark", 17, 2], ["flare", 10, 2], ["crate", 10, 8]],
      npcs: [
        npc("br_warren_scout", "Runner", "Flare-Runner Cole", 10, 5, "br-nwr-d4", [
          "Keep pressing R to burn Flares—Smilers can't stand magnesium sparks when their teeth glow too close.",
        ]),
      ],
      doors: [{ x: 10, y: 11, to: "level6", tx: 12, ty: 1, label: "Climb south back to Level 6" }],
    },
  });

  BR.relics.push(
    R("br_ah_keycard", "br_ah_learning_floor", 17, 9, "Magnetic Overtime Badge", "Becomes warmer near fluorescent ballasts tuned slightly flat.", "backrooms-after-hours-ep01"),
    R("br_ah_thermos", "br_ah_break_room", 12, 8, "Almond-Water Thermos", "Keeps cold rain water fresh across twelve floor shifts.", "backrooms-after-hours-ep02"),
    R("br_ah_copy_sheet", "br_ah_copy_room", 13, 8, "Warm Toner Floorplan", "Shows four doors along an empty corridor where only three exist.", "backrooms-after-hours-ep03"),
    R("br_ah_punchcard", "br_ah_night_shift", 15, 5, "Punched 3:00 A.M. Timecard", "Every punch leaves a clean crescent shaped like an exit key.", "backrooms-after-hours-ep04"),
    R("br_55_housekey", "br_level_55", 13, 4, "Wrong-Brass Porch Key", "Fits every front lock in Level 55 except your own.", "br-spatial-shift"),
    R("br_l2_pressure_gauge", "br_level_2", 18, 6, " Cracked Copper Gauge", "Needle trembling steadily inside the red steam band.", "br-fresh-meat"),
    R("br_l8_helmet_lamp", "br_level_8", 16, 10, "Caver's Salt-Battery Lamp", "Shines cleanly through rust mist inside Level 8.", "br-nwr-d4"),
    R("br_l5_roomkey", "br_level_5", 18, 9, "Room 237 Brass Tag", "Heavy enough to dent oak wallpaper from twenty paces.", "br-base-beta"),
    R("br_beverly_token", "br_beverly_room", 13, 6, "Gilded Ballroom Chip", "Warm to the touch even when every chandelier burns cold.", "br-inventory"),
    R("br_boiler_wrench_r", "br_boiler_wing", 9, 7, "1924 Bronze Boiler Tag", "Stamped LEVEL FIVE — KEEP PRESSURE UNDER NINE.", "backrooms-after-hours-ep02"),
    R("br_l9_mailbox_flag", "br_level_9", 16, 8, "Rusty Red Mailbox Flag", "Points north toward the open fog edge whenever no Smiler watches.", "br-nwr-d4"),
    R("br_l10_wheat_bundle", "br_level_10", 19, 8, "Rain-Washed Wheat Sheaf", "Smells like real Kansas morning air inside endless fog.", "br-inventory"),
    R("br_l14_bandage_tin", "br_level_14", 9, 8, "Paradise Mint Tin", "Cool clean gauze wrapped beside dry chamomile leaves.", "br-corbenic"),
    R("br_l667_magnesium_flare", "br_level_667", 14, 7, "Spent Magnesium Casing", "Warm silver hull that frightened three Smilers down an elevator shaft.", "br-nwr-d4"),
  );

  BR.quest.push(
    { id: "br_ah_q1", title: "Floor 4.B Orientation", who: "br_ah_lead", goal: "Go north from Level 4 into Floor 4.B (The Floor That Learns) and meet Night Supervisor Tessa.", say: "Nobody told M.E.G. about Floor 4.B because the elevator only hits that button after 1:00 a.m. Visit the Break Room east and Copy Room west before clocking into the Night Shift.", btn: "Sign the shift", story: "backrooms-after-hours-ep01" },
    { id: "br_ah_q2", title: "Crisper Stock", who: "br_ah_break_cook", goal: "Visit the Break Room Below east of Floor 4.B.", say: "Take this sharpened badge blade—Almond Water keeps your head clear, sharp steel keeps the hall quiet.", btn: "Take badge blade", story: "backrooms-after-hours-ep02" },
    { id: "br_ah_q3", title: "Tray Two Blueprint", who: "br_ah_copier_clerk", goal: "Visit the Copy Room west of Floor 4.B.", say: "Careful lifting the warm toner sheet—take the trimmer cleaver north into the Night Shift corridor.", btn: "Pocket blueprint", story: "backrooms-after-hours-ep03" },
    { id: "br_ah_q4", title: "Punch Out Past Midnight", who: "br_night_boss_npc", goal: "Confront the Night Shift Overseer at the north end of Floor 4.B.", say: "Break the punch-clock spell before 4:00 a.m. or your shift resets straight back to Desk One.", btn: "Punch out", story: "backrooms-after-hours-ep04" },
    { id: "br_l2_steam", title: "Cold Pipe Route", who: "br_pipe_runner", goal: "Head east from Level 3 through the Steam Conduit into Level 2 (Pipe Dreams).", say: "Never lean on the copper pipes below chest height. Grab the insulated wrench and climb north into the Terror Hotel.", btn: "Check pipes", story: "br-fresh-meat" },
    { id: "br_l5_ballroom", title: "Beverly Room Waltz", who: "br_hotel_boss_npc", goal: "Climb from Pipe Dreams into Level 5 and enter the Beverly Room.", say: "Return all three velvet room keys before the 1924 elevator drops you back to the Lobby.", btn: "Return keys", story: "br-inventory" },
    { id: "br_l9_suburbs", title: "Mailboxes in the Dark", who: "br_suburb_scout", goal: "Walk north out of Level 11 Endless City into Level 9 Darkened Suburbs.", say: "Stay off the dark lawns and push straight north into Level 10's endless golden wheat.", btn: "Follow streetlights", story: "br-nwr-d4" },
    { id: "br_l10_crop", title: "Rain on Real Wheat", who: "br_field_farmer", goal: "Cross Level 10 Bumper Crop to Paradise Infirmary (Level 14).", say: "Take a breath of clean wet straw—even down here, safe harvests still grow if nobody burns them.", btn: "Rest a minute", story: "br-inventory" },
  );
}
