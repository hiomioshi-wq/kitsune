// Blackwood University South Campus Expansion: 17 scenes covering the Ceremonial Gate, Room Tone Auditorium,
// Unfinished Choir Loft, Print Room, Substitute's History Room, Vane's Office Hours, Memory Midterm,
// Club Fair & Hidden Society, Old Infirmary & Zero-B, Dinner Theatre, Vending Machine #4's Wake, Bake-Off, and Orientation Loop.
export const SOUTH_QUAD = "bw_south_quad";

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const SOUTH_CAMPUS_RELICS = [
  { id: "bw_sc_eggsandwich", s: "bw_south_quad", x: 25, y: 6, name: "the Bus Driver's Egg Sandwich", text: "Half-eaten on the curb outside the ceremonial gate. Still smells faintly of commencement practice.", story: "bw-ep44" },
  { id: "bw_sc_roomtone", s: "bw_auditorium", x: 15, y: 8, name: "a Room Tone Cassette", text: "Kevin recorded forty minutes of empty auditorium silence. At minute thirty, the seats cleared their throats.", story: "bw-ep43" },
  { id: "bw_sc_choirscore", s: "bw_choir_loft", x: 4, y: 7, name: "the Unfinished Alto Score", text: "Measure forty-two is blank where the entire choir walked out mid-chord.", story: "bw-ep52" },
  { id: "bw_sc_moongalley", s: "bw_print_room", x: 13, y: 7, name: "a Red-Ink Galley Proof", text: "Corrected at the bottom in shaky red ink: THE MOON IS NOT OUT.", story: "bw-ep41" },
  { id: "bw_sc_rollsheet", s: "bw_history_13", x: 14, y: 7, name: "a Three-Century Attendance Sheet", text: "Every student since 1711 is marked TARDY. Sasha Vale is checked PRESENT · PLATFORM ZERO.", story: "bw-ep47" },
  { id: "bw_sc_stoppedwatch", s: "bw_vane_office", x: 4, y: 7, name: "Professor Vane's Stopped Watch", text: "The gears haven't moved since Tuesday, yet it ticks louder every second.", story: "bw-ep42" },
  { id: "bw_sc_memorykey", s: "bw_midterm_hall", x: 15, y: 8, name: "Question Seven's Answer Key", text: "All the bubble answers spell PLATFORM ZERO in neat pencil.", story: "bw-ep49" },
  { id: "bw_sc_cursedbanner", s: "bw_club_pavilion", x: 16, y: 8, name: "Booth 47's Sign-Up Card", text: "Signed at the bottom before you even held the pen: AFTER-SCHOOL ACTIVITY — PLATFORM ZERO.", story: "bw-ep48" },
  { id: "bw_sc_whistletag", s: "bw_secret_society", x: 14, y: 8, name: "the Armor's Open House Whistle", text: "Brass, six centuries old, loud enough to summon sophomores from 1994.", story: "bw-ep50" },
  { id: "bw_sc_infirmchart", s: "bw_old_infirmary", x: 14, y: 8, name: "Patient Chart #000", text: "Every discharged patient re-admitted on the back page: STAY UNTIL BETTER.", story: "bw-ep73" },
  { id: "bw_sc_plastersample", s: "bw_infirmary_deep", x: 16, y: 8, name: "a Jar of Warm Mortar", text: "It still remembers the pulse of whoever bumped into the corridor wall.", story: "bw-ep73" },
  { id: "bw_sc_zeroblease", s: "bw_zero_b", x: 13, y: 7, name: "Leasehold Zero-B", text: "Signed six years before the 1642 bricklayer laid the first threshold.", story: "bw-ep72" },
  { id: "bw_sc_playbill", s: "bw_dinner_theatre", x: 15, y: 8, name: "a Bloodstained Dinner Playbill", text: "Act II: Nobody Breaks Character Until Dessert.", story: "bw-ep53" },
  { id: "bw_sc_vendcoil", s: "bw_vending_wake", x: 13, y: 7, name: "Coil B4's Final Quarter", text: "Vending Machine #4 held onto one last unspoken apology instead of a bag of chips.", story: "bw-ep55" },
  { id: "bw_sc_lasttape", s: "bw_last_words_vault", x: 13, y: 7, name: "a Pocket Reel of Last Words", text: "Whispered softly behind glass in the machine's coin return tray.", story: "bw-ep55" },
  { id: "bw_sc_spatulapink", s: "bw_bakeoff_tent", x: 14, y: 8, name: "a Pink-Glazed Pastry Knife", text: "Velvette insists it's for frosting. Madison insists it's for friendship.", story: "bw-ep38" },
];

export function addSouthCampus(world) {
  world.campus.doors.push({ x: 20, y: 51, to: SOUTH_QUAD, tx: 22, ty: 2, label: "Through the Ceremonial Gate to South Quad" });

  world[SOUTH_QUAD] = {
    name: "Blackwood South Quad · The Ceremonial Gate",
    w: 44,
    h: 28,
    base: "lawn",
    bg: "#c9cdd0",
    tint: "rgba(30,20,60,.15)",
    gargoyles: true,
    monster: "mini",
    hounds: [[12, 14], [32, 14], [22, 20], [16, 22]],
    houndLine: "A South Quad Mini-Madison offered you a commencement cupcake.",
    r: [
      [21, 0, 2, 27, "path"],
      [3, 12, 38, 2, "path"],
      [3, 22, 38, 2, "path"],
      [18, 10, 8, 6, "stone"],
      [8, 9, 1, 3, "path"],
      [19, 7, 1, 5, "path"],
      [29, 7, 1, 5, "path"],
      [37, 9, 1, 3, "path"],
      [8, 20, 1, 2, "path"],
      [18, 20, 1, 2, "path"],
      [28, 20, 1, 2, "path"],
      [37, 20, 1, 2, "path"],
    ],
    b: [
      { x: 4, y: 4, w: 8, h: 5, name: "Auditorium", to: "bw_auditorium", c: "#3f2e44" },
      { x: 16, y: 3, w: 6, h: 4, name: "Print Room", to: "bw_print_room", c: "#3c3c46" },
      { x: 26, y: 3, w: 6, h: 4, name: "Vane's Office", to: "bw_vane_office", c: "#342a3a" },
      { x: 34, y: 4, w: 7, h: 5, name: "Club Pavilion", to: "bw_club_pavilion", c: "#4a3242" },
      { x: 4, y: 15, w: 8, h: 5, name: "Old Infirmary", to: "bw_old_infirmary", c: "#4c545c" },
      { x: 15, y: 15, w: 7, h: 5, name: "Dinner Theatre", to: "bw_dinner_theatre", c: "#5a2836" },
      { x: 25, y: 15, w: 7, h: 5, name: "Vending Chapel", to: "bw_vending_wake", c: "#48222a" },
      { x: 34, y: 15, w: 7, h: 5, name: "Bake-Off Tent", to: "bw_bakeoff_tent", c: "#6a344e" },
    ],
    props: [
      ["lampost", 18, 10], ["lampost", 25, 10], ["lampost", 18, 15], ["lampost", 25, 15],
      ["bench", 17, 13], ["bench", 26, 13], ["tree", 2, 10], ["tree", 42, 10], ["tree", 2, 24], ["tree", 42, 24],
    ],
    npcs: [
      npc("bw_ceremonial_driver", null, "Bus Driver (Egg Sandwich)", 24, 5, "bw-ep44", [
        "The ceremonial gate locked right before commencement practice. Three rows of graduates inside, egg sandwich out here.",
        "I told them the last bus leaves whenever someone admits none of us finished senior seminar.",
      ], { look: { c: "#3a4452", a: "#ffd27a", st: 6, sk: 2, h: "#5a422a", e: "#222", f: "uniform" } }),
      npc("bw_tour_armor", null, "Centuries-Old Tour Armor", 19, 13, "bw-ep50", [
        "*LOUD BRASS WHISTLE.* Open House Tour Group C! Mind the choir loft on your left and the haunted vending machine chapel on your right!",
        "That three-year-old at the front gate swore he saw a train underneath the bleachers.",
      ], { art: "armor", verb: "Blow whistle" }),
      npc("bw_grad_row", null, "Commencement Graduate", 25, 13, "bw-ep44", [
        "We've marched across this stone plaza nineteen times today. Every diploma reads PROBABLY ACCREDITED.",
      ], { look: { c: "#231c2e", a: "#ffd84d", st: 4, sk: 2, h: "#2a2020", e: "#222", f: "robe" } }),
    ],
    doors: [
      { x: 22, y: 0, to: "campus", tx: 20, ty: 49, label: "Back to Main Quad" },
      { x: 43, y: 13, to: "bw_loop_quad", tx: 1, ty: 6, label: "East into Orientation Loop (Verse 4)" },
    ],
  };

  world.bw_auditorium = {
    name: "Blackwood Auditorium · Room Tone",
    room: 1,
    w: 20,
    h: 12,
    base: "carpet",
    bg: "#120c18",
    tint: "rgba(180,140,255,.08)",
    props: [["seat", 4, 7], ["seat", 7, 7], ["seat", 12, 7], ["seat", 15, 7], ["desk", 10, 3], ["lampost", 3, 2], ["lampost", 16, 2]],
    npcs: [
      npc("bw_kevin_mic", "Kevin", "Kevin (Room Tone Mic)", 10, 5, "bw-ep43", [
        "I only swiveled the condenser mic toward the balcony for clean room tone! Then the entire balcony cleared its throat and walked toward the orchestra pit.",
        "Sorry! Did that peak on channel two?",
      ]),
      npc("bw_choir_alto", null, "Resigned Choir Alto", 5, 6, "bw-ep52", [
        "Halfway through the third chorus we realized the sheet music was opening doors in the floor. We stacked our binders and walked out.",
        "If you climb into the choir loft, bring a sharp weapon—the unfinished melody doesn't like critics.",
      ], { look: { c: "#3a284c", a: "#ffd84d", st: 4, sk: 1, h: "#4a3220", e: "#222", f: "robe" } }),
    ],
    doors: [{ x: 10, y: 0, to: "bw_choir_loft", tx: 9, ty: 9, label: "Climb to The Choir Loft" }],
  };

  world.bw_choir_loft = {
    name: "The Choir Loft · Unfinished Harmony",
    room: 1,
    w: 19,
    h: 11,
    base: "wood",
    bg: "#120c1c",
    tint: "rgba(180,120,255,.11)",
    monster: "follower",
    hounds: [[5, 3], [13, 3], [9, 7]],
    houndLine: "An unfinished chord pulled the breath straight out of your lungs.",
    props: [["bench", 4, 2], ["bench", 14, 2], ["lampost", 3, 7], ["lampost", 15, 7]],
    npcs: [
      npc("bw_choir_boss", null, "The Unfinished Harmony", 9, 4, "bw-ep52", [], { art: "kilnring", verb: "Face", boss: "choir_conductor", giveWeapon: "choir_baton" }),
    ],
    doors: [{ x: 9, y: 10, to: "bw_auditorium", tx: 10, ty: 1, label: "Down to Auditorium" }],
  };

  world.bw_print_room = {
    name: "Campus Print Room · Correction in Red",
    room: 1,
    w: 17,
    h: 10,
    base: "office",
    bg: "#16181c",
    props: [["printer", 4, 2], ["printer", 12, 2], ["table", 8, 5], ["cabinet", 2, 7]],
    npcs: [
      npc("bw_becca_press", null, "Becca Quill (Print Room)", 6, 4, "bw-ep41", [
        "Every issue we print tonight comes off the rollers with red marginalia predicting tomorrow's missing stars.",
        "Take this Proofreader's Red Fountain Pen—if a wall tries to quote itself, cross out the adjective.",
      ], { giveWeapon: "red_proof_pen", look: { c: "#7a5a9a", a: "#efe0ff", st: 4, sk: 1, h: "#7a3f22", e: "#2a4a6a", f: "hoodie" } }),
      npc("bw_red_press", null, "Press #2 (THE MOON IS NOT OUT)", 12, 4, "bw-ep41", [
        "*CLACK-WHIRR.* CORRECTION LINE 14: THE MOON IS NOT OUT. THE BELL TOWER IS ONLY THREE QUARTERS PRESENT.",
      ], { art: "printer", verb: "Inspect" }),
    ],
    doors: [{ x: 16, y: 5, to: "bw_history_13", tx: 1, ty: 5, label: "East to History Room 13" }],
  };

  world.bw_history_13 = {
    name: "History Room 13 · The Substitute",
    room: 1,
    w: 18,
    h: 10,
    base: "wood",
    bg: "#161210",
    props: [["board", 8, 1], ["desk", 9, 3], ["seat", 4, 6], ["seat", 9, 6], ["seat", 14, 6]],
    npcs: [
      npc("bw_sub_teacher", null, "The Substitute Teacher", 9, 4, "bw-ep47", [
        "The bell rang thirteen times. Nobody left. Shall I call the 1642–2026 attendance roster?",
      ], { bwRollCall: true, look: { c: "#2e2c36", a: "#e8dcc0", st: 6, sk: 2, h: "#8a8a8e", e: "#222", f: "smart" } }),
      npc("bw_sasha_hist", "Sasha", "Sasha Vale (Roll Call)", 5, 6, "bw-ep47", [
        "Explain why Blackwood's ledger marked my attendance as PRESENT — PLATFORM ZERO before I even boarded a train.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_print_room", tx: 15, ty: 5, label: "Back to Print Room" }],
  };

  world.bw_vane_office = {
    name: "Professor Vane's Office · Office Hours",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#14101a",
    props: [["shelf", 3, 1], ["shelf", 13, 1], ["desk", 8, 3], ["chair144", 12, 7]],
    npcs: [
      npc("bw_vane_clock", null, "Professor Vane (Office Hours)", 8, 5, "bw-ep42", [
        "Office hours are three to four. That clock stopped four semesters ago, which means it is always three forty-five and getting louder.",
        "I am holding a confession in my coat pocket that belongs to whoever signed the First Charter.",
      ], { look: { c: "#2b2434", a: "#d9a84e", st: 5, sk: 1, h: "#3a3844", e: "#222", f: "smart" } }),
      npc("bw_stopped_clock", null, "The Louder Clock", 13, 3, "bw-ep42", [
        "*TICK. TICK. TICK.* Every stopped second echoes slightly louder down the hall into Memory Midterm Room 2C.",
      ], { art: "kilnring", verb: "Listen" }),
    ],
    doors: [{ x: 16, y: 5, to: "bw_midterm_hall", tx: 1, ty: 5, label: "Into Memory Midterm Hall" }],
  };

  world.bw_midterm_hall = {
    name: "Memory Midterm Hall · Answer Key",
    room: 1,
    w: 19,
    h: 11,
    base: "lino",
    bg: "#16181c",
    monster: "mini",
    hounds: [[6, 4], [13, 7]],
    houndLine: "A Bubble-Sheet Mini-Madison deducted ten points for breathing.",
    props: [["desk", 4, 2], ["desk", 14, 2], ["board", 9, 1], ["table", 9, 6]],
    npcs: [
      npc("bw_midterm_proctor", null, "Memory Proctor", 9, 3, "bw-ep49", [
        "Part I: Name three childhood birthdays you are willing to waive for extra credit.",
        "Do NOT flip to the back page of the answer key—it's just a rail map to Platform Zero.",
      ], { look: { c: "#3a3844", a: "#e8dcc0", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "smart" } }),
      npc("bw_answer_key", null, "Platform Zero Answer Key", 14, 4, "bw-ep49", [
        "Line 1 through 40: TRANSFER AT SUB-FLOOR B. ASK FOR HARU AFTER MIDNIGHT.",
      ], { art: "book", verb: "Read" }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_vane_office", tx: 15, ty: 5, label: "Back to Vane's Office" }],
  };

  world.bw_club_pavilion = {
    name: "The Club Fair Pavilion · 47 Tables",
    room: 1,
    w: 20,
    h: 11,
    base: "lino",
    bg: "#1a1420",
    props: [["table", 4, 2], ["table", 9, 2], ["table", 14, 2], ["table", 4, 7], ["table", 14, 7]],
    npcs: [
      npc("bw_club_recruiter", null, "Aggressive Club Recruiter", 6, 5, "bw-ep48", [
        "Forty-seven tables, three cursed banners, and yes—the Beekeeping & Necromancy mixers share punch!",
      ], { look: { c: "#7a2c5a", a: "#ffd84d", st: 3, sk: 2, h: "#2a2020", e: "#222", f: "hoodie" } }),
      npc("bw_sasha_club", "Sasha", "Sasha (Platform Zero Booth)", 14, 5, "bw-ep48", [
        "Somebody registered PLATFORM ZERO COMMUTER SOCIETY as an approved freshman extracurricular. I have three binders of injunctions.",
      ]),
    ],
    doors: [{ x: 19, y: 5, to: "bw_secret_society", tx: 1, ty: 5, label: "Behind the 3rd Cursed Banner" }],
  };

  world.bw_secret_society = {
    name: "The Hidden Society Crypt",
    room: 1,
    w: 19,
    h: 11,
    base: "stone",
    bg: "#09070f",
    tint: "rgba(130,90,220,.11)",
    monster: "follower",
    hounds: [[6, 3], [13, 3], [9, 7], [14, 8]],
    houndLine: "A hooded recruiter tried to pledge you into next Tuesday.",
    props: [["lampost", 3, 2], ["lampost", 15, 2], ["armor", 15, 7], ["table", 9, 5]],
    npcs: [
      npc("bw_society_archivist", null, "Society Archivist", 10, 4, "bw-ep48", [
        "Here—the Tour Armor's spare Open House whistle. Blow it whenever a Banner tries to recruit your shadow.",
      ], { giveWeapon: "armor_whistle", look: { c: "#262038", a: "#d8c4ff", st: 6, sk: 1, h: "#c8c8d0", e: "#222", f: "robe" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_club_pavilion", tx: 18, ty: 5, label: "Back to Club Fair Pavilion" }],
  };

  world.bw_old_infirmary = {
    name: "The Old Infirmary · Ward Zero",
    room: 1,
    w: 19,
    h: 11,
    base: "linoG",
    bg: "#0e1214",
    tint: "rgba(180,40,60,.09)",
    props: [["mattress", 3, 2], ["mattress", 15, 2], ["cabinet", 9, 1], ["desk", 9, 6]],
    npcs: [
      npc("bw_yuki_ward", "Yuki", "Yuki (Ward Zero)", 6, 5, "bw-ep73", [
        "The brickwork's regrowing around the beds. Every patient inside these walls is still living through their worst night.",
        "If the plaster seals behind us, use Violet's shears on the seam.",
      ]),
      npc("bw_violet_ward", "Violet", "Violet (Cauterizing)", 13, 5, "bw-ep73", [
        "Take these surgical shears. Half these walls count as scar tissue at this point, so cut fast.",
      ], { giveWeapon: "infirmary_shears" }),
    ],
    doors: [
      { x: 18, y: 5, to: "bw_infirmary_deep", tx: 1, ty: 5, label: "Down into the Growing Corridor" },
      { x: 0, y: 5, to: "bw_zero_b", tx: 15, ty: 5, label: "Squeeze through the Plaster Seam (Room Zero-B)" },
    ],
  };

  world.bw_infirmary_deep = {
    name: "The Old Infirmary · Growing Corridor",
    room: 1,
    w: 20,
    h: 11,
    base: "flesh",
    bg: "#100408",
    tint: "rgba(210,30,50,.13)",
    monster: "clump",
    hounds: [[7, 4], [13, 7]],
    houndLine: "The plaster walls closed around your ankle like an extra cast.",
    props: [["tank", 4, 2], ["tank", 15, 2], ["mattress", 4, 8], ["mattress", 15, 8]],
    npcs: [
      npc("bw_ward_boss", null, "The Building That Wouldn't Let Go", 11, 5, "bw-ep73", [], { art: "kilnring", verb: "Face", boss: "growing_ward" }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_old_infirmary", tx: 17, ty: 5, label: "Back to Ward Zero" }],
  };

  world.bw_zero_b = {
    name: "Room Zero-B · No Door",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#0b090c",
    tint: "rgba(200,150,90,.1)",
    props: [["desk", 4, 2], ["mattress", 12, 2], ["lampost", 3, 7], ["chair144", 12, 6]],
    npcs: [
      npc("bw_madison_0b", "Madison", "Madison (Housing Inspector)", 5, 5, "bw-ep72", [
        "First housing inspection since Blackwood closed, bestie, and there's an occupied room with no door and a lease older than 1642!",
      ]),
      npc("bw_zero_b_warden", null, "Leaseholder Zero-B", 11, 5, "bw-ep72", [], { art: "chair144", verb: "Face", boss: "leaseholder_0b" }),
    ],
    doors: [{ x: 16, y: 5, to: "bw_old_infirmary", tx: 1, ty: 5, label: "Back through the Plaster Seam" }],
  };

  world.bw_dinner_theatre = {
    name: "The Dining Hall · Dinner Theatre",
    room: 1,
    w: 19,
    h: 11,
    base: "gold",
    bg: "#160d14",
    props: [["table", 5, 3], ["table", 13, 3], ["lampost", 3, 2], ["lampost", 15, 2], ["sofa", 9, 2]],
    npcs: [
      npc("bw_imani_dinner", "Imani", "Imani (Dinner Service)", 6, 4, "bw-ep53", [
        "The murder-mystery troupe murdered someone in Act One and won't break character until we solve it.",
      ], { bwDinnerHost: true }),
      npc("bw_kevin_waiter", "Kevin", "Kevin (Waiter in Character)", 13, 4, "bw-ep53", [
        "Sorry! The prop dagger isn't prop anymore and somebody swapped the soup ladle!",
      ], { bwDinnerClue: "tray" }),
      npc("bw_dinner_suspect", null, "Lord Aubergine (In Character)", 10, 7, "bw-ep53", [
        "*Twirls fake moustache.* You will never prove it was Saffron's imported aubergine reduction, detective!",
      ], { bwDinnerClue: "poison", look: { c: "#5a2468", a: "#ffd84d", st: 5, sk: 2, h: "#1a1414", e: "#222", f: "coat" } }),
    ],
  };

  world.bw_vending_wake = {
    name: "Chapel of Vending Machine #4",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#120c14",
    props: [["vend", 8, 3], ["bench", 4, 6], ["bench", 12, 6], ["lampost", 3, 2], ["lampost", 13, 2]],
    npcs: [
      npc("bw_vend4_coffin", null, "Vending Machine #4 (At Rest)", 8, 4, "bw-ep55", [
        "*Silent glass.* Inside tray C2 sits a row of folded confessions, unopened since orientation.",
      ], { art: "vend", verb: "Pay respects" }),
      npc("bw_eulogist", null, "Grieving Sophomore", 4, 6, "bw-ep55", [
        "It kept everyone's last words inside B4 when nobody else wanted to carry them.",
      ], { look: { c: "#3a3844", a: "#e8dcc0", st: 3, sk: 2, h: "#4a3220", e: "#222", f: "hoodie" } }),
    ],
    doors: [{ x: 8, y: 0, to: "bw_last_words_vault", tx: 8, ty: 8, label: "Open the Vault of Last Words" }],
  };

  world.bw_last_words_vault = {
    name: "Vault of Last Words",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#09080e",
    props: [["cabinet", 4, 2], ["cabinet", 12, 2], ["screen", 8, 2], ["bench", 4, 6]],
    npcs: [
      npc("bw_last_words_tape", null, "Cassette of Unspoken Goodbyes", 8, 4, "bw-ep55", [
        "Play the reel recovered from Coil B4?",
      ], { art: "screen", verb: "Play", bwLastWords: true }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_vending_wake", tx: 8, ty: 1, label: "Back to Vending Chapel" }],
  };

  world.bw_bakeoff_tent = {
    name: "Student Union Bake-Off Tent",
    room: 1,
    w: 18,
    h: 10,
    base: "lino",
    bg: "#1c1218",
    tint: "rgba(255,150,190,.08)",
    props: [["stove", 3, 2], ["stove", 14, 2], ["table", 5, 6], ["table", 12, 6]],
    npcs: [
      npc("bw_bake_judge", null, "Bake-Off Steward", 9, 3, "bw-ep38", [
        "Sample today's finalists and cast the tie-breaking vote!",
      ], { bwBakeJudge: true, look: { c: "#5a3248", a: "#ffe8b0", st: 5, sk: 2, h: "#8a867c", e: "#222", f: "apron" } }),
      npc("bw_saffron_bake", "Saffron", "Saffron (Contestant #1)", 4, 6, "bw-ep38", [
        "Real butter, three-day sourdough tart, zero mind-control icing. Eat this first, sweet pea.",
      ]),
      npc("bw_madison_bake", "Madison", "Madison (Contestant #2)", 13, 6, "bw-ep38", [
        "I baked a twelve-tier friendship sponge! Ignore the pink smoke alarm going off inside it, bestie!",
      ]),
    ],
  };

  world.bw_loop_quad = {
    name: "Freshman Orientation Loop · Verse 4",
    room: 1,
    w: 22,
    h: 13,
    base: "lawn",
    bg: "#161420",
    tint: "rgba(255,90,140,.1)",
    monster: "mini",
    hounds: [[6, 4], [16, 4], [11, 9], [17, 9]],
    houndLine: "The welcome chorus looped back to Verse 1 and dragged you onto the risers.",
    props: [["lampost", 4, 2], ["lampost", 17, 2], ["bench", 5, 9], ["bench", 16, 9]],
    npcs: [
      npc("bw_loop_singer", null, "Looped Freshman", 11, 5, "bw-ep54", [
        "We've been singing Welcome to Blackwood since nine o'clock because someone cut Verse 4 out of the program!",
      ], { bwLoopVerse: true, look: { c: "#5a3d6e", a: "#ffe8b0", st: 3, sk: 2, h: "#3a2820", e: "#222", f: "hoodie" } }),
    ],
    doors: [{ x: 0, y: 6, to: SOUTH_QUAD, tx: 42, ty: 13, label: "Back to South Quad" }],
  };
}

export function createSouthCampus(state, ctx) {
  const get = () => (state.southCampus ||= { rollCall: false, dinnerClues: [], dinnerSolved: false, lastWords: false, bakeWinner: "", loopBroken: false });
  const interact = (node) => {
    const s = get();
    if (node.bwRollCall) {
      if (s.rollCall) {
        ctx.say(node, "All three centuries accounted for. Sasha Vale still refuses to accept detention for boarding Platform Zero early.");
        return true;
      }
      ctx.say(node, "The Substitute opens the 1711 leather ledger: 'Sasha Vale?' Sasha raises two fingers and produces a Platform Zero transfer stub.", [
        ["Certify Attendance Roster (+140 mon)", () => {
          s.rollCall = true;
          ctx.save();
          ctx.reward(140);
          ctx.ping("done");
          ctx.say(node, "The chalk stops squeaking. Attendance certified across three centuries. (+140 mon)");
        }, 1],
      ]);
      return true;
    }
    if (node.bwDinnerClue) {
      if (!s.dinnerClues.includes(node.bwDinnerClue)) {
        s.dinnerClues.push(node.bwDinnerClue);
        ctx.save();
        ctx.reward(35);
        ctx.ping("choice");
      }
      const msg = node.bwDinnerClue === "tray"
        ? "CLUE FOUND: Kevin dropped the silverware tray at 8:14 p.m.—right when the prop knife turned to sharp iron."
        : "CLUE FOUND: Lord Aubergine's cape pocket holds a half-empty vial labeled SAFFRON'S NO-AUBERGINE STOCK.";
      ctx.say(node, `${msg} (${s.dinnerClues.length}/2 clues collected)`);
      return true;
    }
    if (node.bwDinnerHost) {
      if (s.dinnerSolved) {
        ctx.say(node, "Service closed cleanly—even Lord Aubergine broke character to wash the gravy boats.");
        return true;
      }
      if (s.dinnerClues.length < 2) {
        ctx.say(node, `Imani checks her pocketwatch: 'We've only got one course left. Gather both clues from Kevin and Lord Aubergine first (${s.dinnerClues.length}/2).'`);
        return true;
      }
      ctx.say(node, "You have both clues! Who swapped the prop dagger before Act Two?", [
        ["Accuse Lord Aubergine (+180 mon)", () => {
          s.dinnerSolved = true;
          ctx.save();
          ctx.reward(180);
          ctx.ping("done");
          ctx.say(node, "Lord Aubergine drops his monocle into the soup and applauds. Mystery solved during main service! (+180 mon)");
        }, 1],
      ]);
      return true;
    }
    if (node.bwLastWords) {
      if (!s.lastWords) {
        s.lastWords = true;
        ctx.save();
        ctx.reward(150);
        ctx.ping("done");
        ctx.say(node, "Every last word in Vending Machine #4 plays once—quiet, honest, and returned to its owner. (+150 mon)");
      } else {
        ctx.say(node, "The cassette sits peacefully at zero. Coil B4 rests easy.");
      }
      return true;
    }
    if (node.bwBakeJudge) {
      if (s.bakeWinner) {
        ctx.say(node, `You awarded the Blue Ribbon to ${s.bakeWinner}.`);
        return true;
      }
      ctx.say(node, "Finalists on the table: Saffron's Savory Rye Tart vs. Madison's 12-Tier Pink Sponge. Cast the deciding vote?", [
        ["Crown Saffron's Tart (+140 mon)", () => {
          s.bakeWinner = "Saffron";
          ctx.save();
          ctx.reward(140);
          ctx.ping("done");
          ctx.say(node, "Saffron beams and slips you a warm rye roll. Bestie sugar-magic fizzles out harmlessly. (+140 mon)");
        }, 1],
        ["Accept Madison's Cake (+140 mon)", () => {
          s.bakeWinner = "Madison";
          ctx.save();
          ctx.reward(140);
          ctx.ping("done");
          ctx.say(node, "Confetti explodes from the icing! Even the Steward claps in synchronized tempo. (+140 mon)");
        }],
      ]);
      return true;
    }
    if (node.bwLoopVerse) {
      if (s.loopBroken) {
        ctx.say(node, "Verse 4 is printed in the program now—nobody's stuck singing welcome orientation anymore.");
        return true;
      }
      ctx.say(node, "Sing the redacted fourth verse to end the orientation chorus?", [
        ["Sing Verse 4 (+150 mon)", () => {
          s.loopBroken = true;
          ctx.save();
          ctx.reward(150);
          ctx.ping("done");
          ctx.say(node, "The quad exhales. The risers fold flat and every trapped freshman steps down to solid ground. (+150 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  };
  return { interact, journal: () => get() };
}
