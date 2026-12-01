// Blackwood University East Campus & Under-Quad Night Market Expansion:
// 25 scenes covering East Quad, the Gift Shop (Ep. 74), Second Shift (Ep. 75), Last Audition (Ep. 76),
// Weather Chapel (Ep. 77), Finals for the Dead (Ep. 78), Two-Way Bridge (Ep. 79), WBRK Dead Air (Ep. 80),
// Dormitory of Borrowed Beds (Ep. 81), Under-Quad Night Market (Ep. 82), Mandatory Orientation (Ep. 6),
// Eleven Seconds, The Darwin Awards, Fire Drill (Ep. 26), Parents' Night (Ep. 28), and Snow Day (Ep. 29).
export const EAST_QUAD = "bw_east_quad";
export const NIGHT_MARKET_QUAD = "bw_quad_night_market";

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const EAST_CAMPUS_RELICS = [
  { id: "bw_ec_brigbridge", s: "bw_east_quad", x: 35, y: 12, name: "a Brass East-Quad Token", text: "Stamped BRIDGE OPENS BOTH WAYS when the mist clears between classes.", story: "bw-ep79" },
  { id: "bw_ec_receipt_0", s: "bw_gift_shop", x: 14, y: 8, name: "an Endless Gift Shop Receipt", text: "Item 1: Cupcake Keychain. Item 2: The door you walked in through.", story: "bw-ep74" },
  { id: "bw_ec_moptag", s: "bw_second_shift", x: 14, y: 7, name: "Second Shift Timecard #02:00", text: "Clocked in at 2:00 a.m. Clocked out: never, pending stair cooperation.", story: "bw-ep75" },
  { id: "bw_ec_boilerkey", s: "bw_boiler_night_annex", x: 13, y: 6, name: "Night Shift Grease Rag", text: "Embroidered KEVIN DO NOT WASH IN HOLY WATER.", story: "bw-ep75" },
  { id: "bw_ec_auditionno", s: "bw_audition_stage", x: 16, y: 8, name: "Contestant Sticker #145", text: "Stuck onto the footlight after everybody else went upstairs.", story: "bw-ep76" },
  { id: "bw_ec_backstage_wig", s: "bw_backstage_wings", x: 14, y: 7, name: "Velvette's Standby Bow", text: "Waiting in the wing dressing mirror in case an understudy forgets the steps.", story: "bw-ep76" },
  { id: "bw_ec_rainumbrella", s: "bw_weather_chapel", x: 15, y: 8, name: "an Indoor Sanctuary Umbrella", text: "Only rains inside pews 3 through 9 whenever someone breaks a promise.", story: "bw-ep77" },
  { id: "bw_ec_barometer", s: "bw_chapel_steeple", x: 12, y: 6, name: "Brass Chapel Barometer", text: "Reads: CHANCE OF TEARS / 40% HAIL AT VESPERS.", story: "bw-ep77" },
  { id: "bw_ec_bluebook", s: "bw_dead_finals", x: 16, y: 8, name: "Bluebook Serial #1794", text: "Graded A+ in pale violet crayon by an examiner without a pulse.", story: "bw-ep78" },
  { id: "bw_ec_archive_stamp", s: "bw_bluebook_archive", x: 13, y: 7, name: "Posthumous Curve Stamp", text: "READMITTED PENDING EXTRA CREDIT.", story: "bw-ep78" },
  { id: "bw_ec_bridgeplank", s: "bw_two_way_bridge", x: 14, y: 8, name: "Reversible Bridge Rivet", text: "Points both into Blackwood and back out toward Platform Zero at dusk.", story: "bw-ep79" },
  { id: "bw_ec_tollticket", s: "bw_far_shore_gatehouse", x: 14, y: 8, name: "Round-Trip Bridge Fare", text: "Good for one crossing back if you still remember your first name.", story: "bw-ep79" },
  { id: "bw_ec_wbrkcassette", s: "bw_wbrk_studio", x: 16, y: 8, name: "WBRK Dead-Air Reel", text: "Thirteen hours of static punctuated by an owl reading campus lunch specials.", story: "bw-ep80" },
  { id: "bw_ec_antennaglass", s: "bw_transmitter_mast", x: 12, y: 6, name: "Silver Radio Tube", text: "Glows warm whenever someone broadcasts the truth at 13.5 FM.", story: "bw-ep80" },
  { id: "bw_ec_pillowslip", s: "bw_borrowed_dorms", x: 15, y: 8, name: "Pillowcase of 1924", text: "Stitched with three different freshmen initials from three different decades.", story: "bw-ep81" },
  { id: "bw_ec_dreamkey", s: "bw_pillow_vault", x: 13, y: 7, name: "Brass Bed-Key #81", text: "Unlocks whichever dream the bed next door left behind at dawn.", story: "bw-ep81" },
  { id: "bw_ec_elevenwatch", s: "bw_orientation_hall", x: 16, y: 8, name: "Eleven-Second Stopwatch", text: "Stopped cleanly on 00:11 with zero explanation and five witnesses.", story: "bw-eleven" },
  { id: "bw_ec_darwinribbon", s: "bw_parents_lounge", x: 15, y: 7, name: "Darwin Honorable Ribbon", text: "Awarded to Kevin for surviving an orientation binder explosion.", story: "bw-darwin-awards" },
  { id: "bw_ec_firedrillbell", s: "bw_fire_drill_stair", x: 14, y: 7, name: "Step 13½ Brass Extinguisher Pin", text: "Pulled only when the stairwell insists on evacuating the building.", story: "bw-ep26" },
  { id: "bw_ec_snowgreg", s: "bw_snow_courtyard", x: 16, y: 8, name: "Greg Junior's Carrot Button", text: "A polite blizzard spirit wearing a tiny Blackwood lanyard.", story: "bw-ep29" },
  { id: "bw_ec_pawnvoucher", s: "bw_debt_pawnshop", x: 13, y: 7, name: "Collateral Slip · Two Aprils", text: "Pawned in exchange for a warm coat and quiet sleep before midterms.", story: "bw-ep82" },
  { id: "bw_ec_marketsigil", s: "bw_covenant_vault", x: 15, y: 7, name: "Under-Quad Stall Permit", text: "Countersigned by Sasha Vale and an owl in velvet spectacles.", story: "bw-ep82" },
];

export function addEastCampus(world) {
  world.campus.doors.push({ x: 59, y: 25, to: EAST_QUAD, tx: 2, ty: 15, label: "East to Bridge & Chapel Quad (East Campus)" });

  world[EAST_QUAD] = {
    name: "Blackwood East Campus · Bridge & Chapel Lawn",
    w: 48,
    h: 30,
    base: "lawn",
    bg: "#161a24",
    tint: "rgba(90,140,210,.12)",
    gargoyles: true,
    monster: "mini",
    hounds: [[12, 13], [36, 13], [24, 21]],
    houndLine: "An East Quad patrol hound mistook you for an overdue library card.",
    r: [
      [0, 14, 48, 2, "path"],
      [23, 0, 2, 30, "path"],
      [7, 8, 1, 6, "path"],
      [17, 8, 1, 6, "path"],
      [31, 8, 1, 6, "path"],
      [41, 8, 1, 6, "path"],
      [10, 16, 1, 7, "path"],
      [23, 16, 1, 7, "path"],
      [37, 16, 1, 7, "path"],
      [20, 11, 8, 7, "stone"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "Campus Gift Shop", to: "bw_gift_shop", c: "#6a2034" },
      { x: 14, y: 4, w: 7, h: 4, name: "Second Shift Bay", to: "bw_second_shift", c: "#34444e" },
      { x: 28, y: 4, w: 7, h: 4, name: "Audition Stage", to: "bw_audition_stage", c: "#4e2a4a" },
      { x: 38, y: 4, w: 7, h: 4, name: "Weather Chapel", to: "bw_weather_chapel", c: "#2a384e" },
      { x: 6, y: 18, w: 8, h: 5, name: "Dead Finals Hall", to: "bw_dead_finals", c: "#3a3244" },
      { x: 19, y: 18, w: 8, h: 5, name: "WBRK 13.5 Studio", to: "bw_wbrk_studio", c: "#222e3c" },
      { x: 33, y: 18, w: 9, h: 5, name: "Borrowed Dorms", to: "bw_borrowed_dorms", c: "#44342e" },
    ],
    props: [
      ["lampost", 20, 11], ["lampost", 27, 11], ["lampost", 20, 17], ["lampost", 27, 17],
      ["bench", 19, 14], ["bench", 28, 14], ["tree", 2, 10], ["tree", 45, 10], ["tree", 2, 24], ["tree", 45, 24],
    ],
    npcs: [
      npc("bw_orient_herald", "Kevin", "Kevin (Orientation Clipboard)", 22, 6, "bw-ep06", [
        "Welcome to East Campus! Mandatory Orientation takes eleven seconds, unless somebody pulls the fire alarm.",
        "Also: do NOT go into the Gift Shop unless you plan on buying a mug shaped like the exit.",
      ]),
      npc("bw_east_porter", null, "Bridge Lamplighter", 42, 13, "bw-ep79", [
        "Every evening at dusk the Two-Way Bridge opens both east and west—meaning even ghosts can walk home for dinner if they pay the toll.",
      ], { look: { c: "#28344a", a: "#ffd27a", st: 6, sk: 2, h: "#d8d8e0", e: "#222", f: "coat" } }),
    ],
    doors: [
      { x: 0, y: 15, to: "campus", tx: 57, ty: 25, label: "West back to Main Quad" },
      { x: 24, y: 0, to: "bw_orientation_hall", tx: 10, ty: 10, label: "North into Orientation & Specials Hall" },
      { x: 47, y: 15, to: "bw_two_way_bridge", tx: 1, ty: 6, label: "East onto the Two-Way Bridge" },
      { x: 24, y: 29, to: NIGHT_MARKET_QUAD, tx: 22, ty: 2, label: "South down to the Under-Quad Night Market" },
    ],
  };

  world.bw_gift_shop = {
    name: "The Blackwood Gift Shop · No Exit",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#1c1018",
    tint: "rgba(255,140,170,.08)",
    props: [["rack", 3, 2], ["rack", 14, 2], ["desk", 9, 4], ["vend", 15, 6]],
    npcs: [
      npc("bw_gift_cashier_npc", null, "The Gift Shop Clerk", 7, 5, "bw-ep74", [
        "All exits convert into postcard turnstiles past 5:00 p.m. Ring up three souvenirs or challenge me at the register!",
      ], { verb: "Browse counter", look: { c: "#6a2034", a: "#ffd8e8", st: 4, sk: 1, h: "#221820", e: "#222", f: "uniform" } }),
      npc("bw_gift_boss_npc", null, "The Turnstile Cashier", 11, 5, "bw-ep74", [], { art: "armor", verb: "Challenge", boss: "giftshop_cashier" }),
    ],
  };

  world.bw_second_shift = {
    name: "Second Shift Custodial Bay",
    room: 1,
    w: 18,
    h: 11,
    base: "lino",
    bg: "#121a20",
    tint: "rgba(120,200,220,.08)",
    props: [["cabinet", 3, 1], ["washer", 14, 2], ["bench", 5, 7], ["table", 12, 7]],
    npcs: [
      npc("bw_shift_foreman", null, "Foreman Hollis (Second Shift)", 9, 5, "bw-ep75", [
        "Day crew sweeps up confetti and grading rubrics. Second Shift sweeps up loose Tuesdays and misplaced shadow linings.",
        "Take the service door north if you want to help inspect the after-hours boiler line.",
      ], { look: { c: "#34444e", a: "#ffd27a", st: 6, sk: 2, h: "#8a8a90", e: "#222", f: "uniform" } }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_boiler_night_annex", tx: 8, ty: 8, label: "North to Night Boiler Bay" }],
  };

  world.bw_boiler_night_annex = {
    name: "Second Shift · 2 A.M. Boiler Bay",
    room: 1,
    w: 17,
    h: 10,
    base: "kiln",
    bg: "#101418",
    tint: "rgba(255,140,80,.08)",
    props: [["kilnring", 8, 3], ["cabinet", 3, 2], ["cabinet", 13, 2]],
    npcs: [
      npc("bw_night_custodian", "Kevin", "Kevin (Night Shift Mop)", 8, 6, "bw-ep75", [
        "Every time the midnight whistle blows, an empty locker hands me another bucket of warm creek water. Weirdly relaxing!",
      ]),
    ],
    doors: [{ x: 8, y: 9, to: "bw_second_shift", tx: 9, ty: 1, label: "South back to Custodial Bay" }],
  };

  world.bw_audition_stage = {
    name: "Grand Amphitheatre · Last Audition",
    room: 1,
    w: 20,
    h: 12,
    base: "carpet",
    bg: "#18101c",
    tint: "rgba(210,120,255,.08)",
    props: [["seat", 4, 8], ["seat", 7, 8], ["seat", 12, 8], ["seat", 15, 8], ["desk", 10, 3]],
    npcs: [
      npc("bw_audition_director", "Lux", "Lux (Casting Desk)", 10, 5, "bw-ep76", [
        "Blackwood's Last Audition is open to anyone who can keep a straight face while a chandelier asks for notes.",
        "Go through the velvet curtains north if you want the standby wardrobe.",
      ]),
    ],
    doors: [{ x: 10, y: 0, to: "bw_backstage_wings", tx: 9, ty: 8, label: "North behind the Curtain" }],
  };

  world.bw_backstage_wings = {
    name: "Backstage Wings & Dressing Mirror",
    room: 1,
    w: 18,
    h: 10,
    base: "wood",
    bg: "#1a121c",
    tint: "rgba(255,160,210,.08)",
    props: [["rack", 3, 2], ["rack", 14, 2], ["table", 9, 5]],
    npcs: [
      npc("bw_backstage_stagehand", "Velvette", "Velvette (Wing Mirror)", 9, 4, "bw-ep76", [
        "Every cast change leaves a bow pinned in the mirror. Don't look at your reflection when the overture starts.",
      ]),
    ],
    doors: [{ x: 9, y: 9, to: "bw_audition_stage", tx: 10, ty: 1, label: "South onto the Stage" }],
  };

  world.bw_weather_chapel = {
    name: "St. Unaccredited · Weather Chapel",
    room: 1,
    w: 20,
    h: 12,
    base: "stone",
    bg: "#0e1622",
    tint: "rgba(100,170,255,.12)",
    props: [["bench", 4, 5], ["bench", 4, 8], ["bench", 15, 5], ["bench", 15, 8], ["statue", 10, 2]],
    npcs: [
      npc("bw_chapel_verger", "Mina", "Mina (Chapel Drizzle)", 10, 6, "bw-ep77", [
        "Notice how it only rains over the fourth pew? Whenever someone lies during vespers, the rafters thunder cleanly over their shoes.",
      ]),
    ],
    doors: [{ x: 10, y: 0, to: "bw_chapel_steeple", tx: 8, ty: 8, label: "Climb to the Weather Belfry" }],
  };

  world.bw_chapel_steeple = {
    name: "Barometric Belfry Loft",
    room: 1,
    w: 16,
    h: 10,
    base: "wood",
    bg: "#0a1220",
    tint: "rgba(130,190,255,.1)",
    props: [["kilnring", 8, 3], ["window", 4, 1], ["window", 11, 1]],
    npcs: [
      npc("bw_steeple_ringer", "Becca", "Becca (Thunder Rope)", 8, 6, "bw-ep77", [
        "Every bell cord toggles another indoor forecast: drizzle, barometric fog, or sudden organ solo.",
      ]),
    ],
    doors: [{ x: 8, y: 9, to: "bw_weather_chapel", tx: 10, ty: 1, label: "Descend to the Chapel" }],
  };

  world.bw_dead_finals = {
    name: "Finals Hall for the Dead · Proctoring Desk",
    room: 1,
    w: 20,
    h: 12,
    base: "office",
    bg: "#16141e",
    tint: "rgba(160,150,200,.08)",
    props: [["desk", 4, 4], ["desk", 4, 8], ["desk", 15, 4], ["desk", 15, 8]],
    npcs: [
      npc("bw_dead_proctor", "Yuki", "Yuki (Bluebook Proctor)", 10, 5, "bw-ep78", [
        "Class of 1794, Class of 1882, and two skeletons in letterman jackets all showed up for Finals Week. Nobody brought a #2 pencil.",
        "Pass through the east door if you're hunting unclaimed exam scripts.",
      ]),
    ],
    doors: [{ x: 19, y: 6, to: "bw_bluebook_archive", tx: 1, ty: 5, label: "East into the Bluebook Vault" }],
  };

  world.bw_bluebook_archive = {
    name: "Unclaimed Bluebook Archive",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#101018",
    tint: "rgba(140,140,220,.08)",
    props: [["shelf", 3, 1], ["shelf", 13, 1], ["cabinet", 8, 2]],
    npcs: [
      npc("bw_bluebook_clerk", null, "Posthumous Curve Clerk", 8, 5, "bw-ep78", [
        "Even ghosts complain about multiple-choice phrasing. All C answers remain legally binding in Mortality Services.",
      ], { look: { c: "#3a3244", a: "#e8dcc0", st: 6, sk: 2, h: "#d8d8e0", e: "#222", f: "robe" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_dead_finals", tx: 18, ty: 6, label: "West back to Finals Hall" }],
  };

  world.bw_two_way_bridge = {
    name: "The Bridge That Opens Both Ways",
    room: 1,
    w: 28,
    h: 12,
    base: "stone",
    bg: "#0a101a",
    tint: "rgba(100,200,255,.1)",
    r: [[1, 4, 26, 4, "wood"], [1, 3, 26, 1, "void"], [1, 8, 26, 1, "void"]],
    props: [["lampost", 5, 4], ["lampost", 13, 4], ["lampost", 22, 4], ["bench", 10, 7]],
    npcs: [
      npc("bw_bridge_watcher", "Imani", "Imani (Span Warden)", 14, 5, "bw-ep79", [
        "For four centuries Blackwood bridges only swung inward. Tonight the hinges unlocked in both directions.",
        "Cross east to inspect the Far-Shore Tollhouse.",
      ]),
    ],
    doors: [
      { x: 0, y: 6, to: EAST_QUAD, tx: 45, ty: 15, label: "West back to East Campus" },
      { x: 27, y: 6, to: "bw_far_shore_gatehouse", tx: 1, ty: 5, label: "East into the Far-Shore Gatehouse" },
    ],
  };

  world.bw_far_shore_gatehouse = {
    name: "Far-Shore Tollhouse",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#0c141c",
    tint: "rgba(120,210,255,.08)",
    props: [["desk", 9, 4], ["cabinet", 3, 2], ["cabinet", 14, 2]],
    npcs: [
      npc("bw_toll_collector", null, "Bridge Tollkeeper", 9, 6, "bw-ep79", [
        "Toll is one true memory or three Campus Tokens. And if you came from Hollow Pine—mind the draft coming up from Platform Zero.",
      ], { look: { c: "#1f2c44", a: "#9fe8ff", st: 6, sk: 1, h: "#e8e8e8", e: "#222", f: "coat" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_two_way_bridge", tx: 26, ty: 6, label: "West onto the Two-Way Bridge" }],
  };

  world.bw_wbrk_studio = {
    name: "WBRK 13.5 FM · Dead Air Studio",
    room: 1,
    w: 20,
    h: 12,
    base: "carpet",
    bg: "#0c121a",
    tint: "rgba(90,220,255,.09)",
    props: [["screen", 4, 2], ["screen", 15, 2], ["desk", 10, 4], ["rack", 3, 6]],
    npcs: [
      npc("bw_wbrk_dj", "Luna", "Luna (Late-Night Booth)", 10, 5, "bw-ep80", [
        "Every mic in this booth is turned off, yet 13.5 FM keeps broadcasting complaints from dead alumni.",
        "Tune the Frequency Console or take the roof ladder north to the Transmitter Mast.",
      ], { verb: "Tune 13.5 FM" }),
    ],
    doors: [{ x: 10, y: 0, to: "bw_transmitter_mast", tx: 8, ty: 8, label: "Climb to the Transmitter Mast" }],
  };

  world.bw_transmitter_mast = {
    name: "WBRK Roof · Dead Air Antenna Mast",
    room: 1,
    w: 16,
    h: 10,
    base: "ash",
    bg: "#080c14",
    tint: "rgba(73,208,255,.1)",
    props: [["tower", 8, 3], ["screen", 3, 3], ["screen", 12, 3]],
    npcs: [
      npc("bw_wbrk_boss_npc", null, "The Dead Air Broadcast", 8, 5, "bw-ep80", [], { art: "screen", verb: "Tune down", boss: "wbrk_dead_air" }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_wbrk_studio", tx: 10, ty: 1, label: "Down into WBRK Studio" }],
  };

  world.bw_borrowed_dorms = {
    name: "Dormitory of Borrowed Beds",
    room: 1,
    w: 20,
    h: 12,
    base: "wood",
    bg: "#16100c",
    tint: "rgba(255,190,120,.08)",
    props: [["mattress", 4, 4], ["mattress", 15, 4], ["mattress", 4, 8], ["mattress", 15, 8], ["table", 10, 5]],
    npcs: [
      npc("bw_dorm_borrower", "Saffron", "Saffron (Borrowed Dorms)", 10, 6, "bw-ep81", [
        "Bunk 4 belongs to a sophomore from 1899; Bunk 7 is rented by someone who hasn't enrolled yet. Don't fold the blankets wrong.",
        "The Dream Key Rack is north if you want a souvenir pillowcase.",
      ]),
    ],
    doors: [{ x: 10, y: 0, to: "bw_pillow_vault", tx: 8, ty: 8, label: "North into the Dream Key Rack" }],
  };

  world.bw_pillow_vault = {
    name: "Dorm Key & Dream Ledger Vault",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#140e16",
    tint: "rgba(180,150,255,.08)",
    props: [["cabinet", 3, 1], ["cabinet", 13, 1], ["desk", 8, 4]],
    npcs: [
      npc("bw_bed_matron", null, "Night Matron", 8, 5, "bw-ep81", [
        "All borrowed hours settle at 7:00 a.m. Take this Dormitory Bedpost if anyone wakes you mid-dream.",
      ], { giveWeapon: "borrowed_bedpost", look: { c: "#4a3242", a: "#ffe8b0", st: 6, sk: 1, h: "#c8c8d0", e: "#222", f: "robe" } }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_borrowed_dorms", tx: 10, ty: 1, label: "South back to Borrowed Dorms" }],
  };

  world.bw_orientation_hall = {
    name: "Orientation, Eleven Seconds & Darwin Hall",
    room: 1,
    w: 20,
    h: 12,
    base: "office",
    bg: "#14121c",
    tint: "rgba(255,215,120,.08)",
    props: [["board", 5, 2], ["board", 14, 2], ["desk", 10, 4], ["seat", 5, 8], ["seat", 14, 8]],
    npcs: [
      npc("bw_darwin_mc", "Madison", "Madison (Darwin Awards Podium)", 10, 6, "bw-darwin-awards", [
        "Kevin got nominated three times while technically breathing! Sign the Orientation Binder or inspect the wing doors around the hall.",
      ], { verb: "Inspect Podium" }),
      npc("bw_eleven_clerk", null, "Eleven-Second Timer", 6, 6, "bw-eleven", [
        "Eleven seconds is either enough time to sign a waiver or miss an entire century at Blackwood.",
      ], { look: { c: "#3a3744", a: "#ffd84d", st: 4, sk: 2, h: "#2a2420", e: "#222", f: "smart" } }),
    ],
    doors: [
      { x: 10, y: 11, to: EAST_QUAD, tx: 24, ty: 2, label: "South back to East Quad" },
      { x: 0, y: 6, to: "bw_fire_drill_stair", tx: 16, ty: 5, label: "West into Fire Drill Landing (Ep. 26)" },
      { x: 10, y: 0, to: "bw_parents_lounge", tx: 9, ty: 8, label: "North into Parents' Night Punch Lounge (Ep. 28)" },
      { x: 19, y: 6, to: "bw_snow_courtyard", tx: 2, ty: 6, label: "East out to the 1882 Snow Courtyard (Ep. 29)" },
    ],
  };

  world.bw_fire_drill_stair = {
    name: "East Stairwell · Step 13½ Fire Drill",
    room: 1,
    w: 18,
    h: 10,
    base: "stone",
    bg: "#1c1010",
    tint: "rgba(255,100,60,.1)",
    props: [["kilnring", 9, 3], ["vend", 15, 2], ["lampost", 3, 2]],
    npcs: [
      npc("bw_fire_violet", "Violet", "Violet (Standing in the Rain)", 9, 5, "bw-ep26", [
        "Blackwood's baritone fire alarm insisted on an outdoor drill during thunderstorms, and Kevin tried to carry Step 13½ out on a stretcher.",
      ]),
    ],
    doors: [{ x: 17, y: 5, to: "bw_orientation_hall", tx: 2, ty: 6, label: "East back to Orientation Hall" }],
  };

  world.bw_parents_lounge = {
    name: "Faculty Lounge · Parents' Night",
    room: 1,
    w: 19,
    h: 10,
    base: "carpet",
    bg: "#1a1218",
    tint: "rgba(255,180,140,.08)",
    props: [["table", 9, 4], ["sofa", 4, 4], ["sofa", 14, 4], ["fridge", 3, 1]],
    npcs: [
      npc("bw_parents_sasha", "Sasha", "Sasha (Emergency Guardian)", 9, 6, "bw-ep28", [
        "Lux and Velvette forged me as their emergency contact on sixteen permission slips. Meanwhile Kevin's dad brought three bowls of pasta salad and complimented the stair teeth.",
      ]),
    ],
    doors: [{ x: 9, y: 9, to: "bw_orientation_hall", tx: 10, ty: 1, label: "South back to Orientation Hall" }],
  };

  world.bw_snow_courtyard = {
    name: "1882 Blizzard Courtyard · Snow Day",
    room: 1,
    w: 20,
    h: 12,
    base: "frost",
    bg: "#101c28",
    tint: "rgba(180,220,255,.12)",
    props: [["tree", 4, 3], ["tree", 15, 3], ["bench", 10, 4], ["fire", 10, 7]],
    npcs: [
      npc("bw_snow_greg", "Kevin", "Kevin & Greg Junior", 10, 5, "bw-ep29", [
        "The stairwell froze shut, classes were cancelled for the first time in two centuries, and yes—the snowman did ask for a student ID.",
      ]),
    ],
    doors: [{ x: 0, y: 6, to: "bw_orientation_hall", tx: 18, ty: 6, label: "West back to Orientation Hall" }],
  };

  world[NIGHT_MARKET_QUAD] = {
    name: "The Night Market Under the Quad (Ep. 82)",
    w: 44,
    h: 26,
    base: "stone",
    bg: "#090812",
    tint: "rgba(255,130,60,.1)",
    r: [
      [21, 0, 2, 25, "path"],
      [4, 12, 36, 2, "path"],
      [9, 8, 1, 4, "path"],
      [33, 8, 1, 4, "path"],
      [9, 14, 1, 3, "path"],
      [33, 14, 1, 3, "path"],
    ],
    b: [
      { x: 6, y: 4, w: 7, h: 4, name: "Pawnshop of Hours", to: "bw_debt_pawnshop", c: "#4a2434" },
      { x: 30, y: 4, w: 7, h: 4, name: "Smuggled Stalls", to: "bw_lantern_stalls", c: "#3a3052" },
      { x: 6, y: 17, w: 7, h: 4, name: "Night Canteen", to: "bw_mercenary_tea", c: "#2e4238" },
      { x: 30, y: 17, w: 7, h: 4, name: "Sub-Quad Alderman Vault", to: "bw_covenant_vault", c: "#5a1a2a" },
    ],
    props: [
      ["lampost", 18, 10], ["lampost", 25, 10], ["lampost", 18, 15], ["lampost", 25, 15],
      ["vend", 20, 6], ["vend", 24, 6], ["bench", 15, 12], ["bench", 28, 12],
    ],
    npcs: [
      npc("bw_market_broker", "Sasha", "Sasha (Market Broker)", 22, 9, "bw-ep82", [
        "Every night between 1:00 and 3:00 a.m., the quad flagstones lift on brass hinges and let students pawn extra Wednesdays and forgotten test answers.",
        "Spend carefully—the Alderman in the southeast vault still holds half the Freshman class as collateral.",
      ], { verb: "Negotiate" }),
    ],
    doors: [{ x: 22, y: 0, to: EAST_QUAD, tx: 24, ty: 27, label: "Climb back up to East Campus" }],
  };

  world.bw_debt_pawnshop = {
    name: "Pawnshop of Borrowed Hours",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#180e14",
    tint: "rgba(255,150,90,.09)",
    props: [["desk", 8, 4], ["cabinet", 3, 2], ["cabinet", 13, 2], ["lampost", 5, 2]],
    npcs: [
      npc("bw_pawnbroker", null, "Hour-Glass Pawnbroker", 8, 5, "bw-ep82", [
        "One slightly worn April goes for twenty mon. Three overdue Thursdays buy a very sharp fountain pen.",
      ], { look: { c: "#4a2434", a: "#ffd27a", st: 6, sk: 2, h: "#888", e: "#222", f: "smart" } }),
    ],
  };

  world.bw_lantern_stalls = {
    name: "Smuggled Cupcakes & Unstamped Diplomas",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#12101a",
    tint: "rgba(180,140,255,.09)",
    props: [["table", 5, 4], ["table", 11, 4], ["rack", 3, 1], ["rack", 13, 1]],
    npcs: [
      npc("bw_smuggler_vendor", "Poppy", "Poppy (Night Stall #9)", 8, 5, "bw-ep82", [
        "Hot-glued gargoyle feathers, unscented contraband frostings, and diplomas printed on toaster paper! No questions past 2:00 a.m.!",
      ]),
    ],
  };

  world.bw_mercenary_tea = {
    name: "Under-Quad Kettle & Midnight Soup",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#101814",
    tint: "rgba(120,230,170,.08)",
    props: [["stove", 3, 2], ["fridge", 13, 2], ["table", 8, 5]],
    npcs: [
      npc("bw_night_soup_chef", "Lunch Lady", "The Lunch Lady (2 A.M. Pot)", 8, 4, "bw-ep82", [
        "Sugar-free tomato soup for anyone trading under the quad. Don't pay the Alderman in your own name, baby.",
      ]),
    ],
  };

  world.bw_covenant_vault = {
    name: "Under-Quad Alderman's Charter Vault",
    room: 1,
    w: 19,
    h: 11,
    base: "gold",
    bg: "#160a10",
    tint: "rgba(255,90,110,.1)",
    props: [["kilnring", 9, 3], ["cabinet", 3, 2], ["cabinet", 15, 2], ["chair144", 9, 2]],
    npcs: [
      npc("bw_alderman_boss_npc", null, "The Night Market Alderman", 9, 5, "bw-ep82", [], { art: "kilnring", verb: "Audit", boss: "market_alderman" }),
      npc("bw_alderman_scribe", "Velvette", "Velvette (Market Auditor)", 4, 6, "bw-ep82", [
        "Take this Blackwood Gift Receipt Blade once you knock that overpriced Alderman out of his chair.",
      ], { giveWeapon: "receipt_blade" }),
    ],
  };
}

export function createEastCampus(st, ctx) {
  const ec = (st.eastCampus ||= { wbrkTuned: false, darwinSigned: false, giftCode: false, voucher: false });

  function interact(e) {
    if (e.id === "bw_gift_cashier_npc" && !ec.giftCode) {
      ctx.say(e, "All Gift Shop doors lock after 5:00 p.m. Ring up a FREE EXIT KEYCHAIN to unlock the turnstile latch.", [
        ["Print Free Exit Receipt (+45 mon)", () => {
          ec.giftCode = true;
          ctx.reward(45);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Exit receipt printed! Now confront the Turnstile Cashier at the counter. (+45 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_wbrk_dj" && !ec.wbrkTuned) {
      ctx.say(e, "Static floods every monitor in the booth. Lock the carrier onto 13.5 FM to ground the rooftop signal.", [
        ["Lock onto 13.5 FM (+50 mon)", () => {
          ec.wbrkTuned = true;
          ctx.reward(50);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "13.5 FM calibrated! Climb north to the Transmitter Mast. (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_darwin_mc" && !ec.darwinSigned) {
      ctx.say(e, "Kevin's nomination card is still sitting next to the helium tank. Co-sign the Darwin Awards waiver?", [
        ["Co-sign Darwin Podium (+45 mon)", () => {
          ec.darwinSigned = true;
          ctx.reward(45);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Darwin Awards waiver certified! Even the punch bowl bowed politely. (+45 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_market_broker" && !ec.voucher) {
      ctx.say(e, "Need a Night Market Charter Stamp before auditing the Alderman? Trade 0 mon—Sasha already billed it to Lux.", [
        ["Claim Under-Quad Stamp (+60 mon)", () => {
          ec.voucher = true;
          ctx.reward(60);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Night Market Charter stamped! All four under-quad stalls are yours to browse. (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => ec };
}
