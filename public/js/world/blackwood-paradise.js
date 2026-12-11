// Madison's Book 1 Paradisal Memory Mega-Expansion:
// 66 interconnected Paradise rooms, 132 Memory Keepsakes,
// 66 Madison Memory variants, 14 Milestone ranks, and 68 Book 1 Paradise tasks.
import { PARADISE_ROOM_IDS_2, PARADISE_MADISON_IDS_2, PARADISE_KEEPSAKES_2, PARADISE_TASKS_2, addParadiseExpansionWave2 } from "./blackwood-paradise-2.js";
import { PARADISE_ROOM_IDS_3, PARADISE_MADISON_IDS_3, PARADISE_KEEPSAKES_3, PARADISE_TASKS_3, addParadiseExpansionWave3 } from "./blackwood-paradise-3.js";
import { PARADISE_ROOM_IDS_4, PARADISE_MADISON_IDS_4, PARADISE_KEEPSAKES_4, PARADISE_TASKS_4, addParadiseExpansionWave4 } from "./blackwood-paradise-4.js";
import { PARADISE_ROOM_IDS_5, PARADISE_MADISON_IDS_5, PARADISE_KEEPSAKES_5, PARADISE_TASKS_5, addParadiseExpansionWave5 } from "./blackwood-paradise-5.js";

export const PARADISE_ROOM_IDS = [
  "bw_paradisal_memory", "bw_paradise_rooftop", "bw_paradise_pond", "bw_paradise_festival",
  "bw_paradise_stairwell", "bw_paradise_choir", "bw_paradise_birthday", "bw_paradise_rain",
  "bw_paradise_library", "bw_paradise_cafe", "bw_paradise_bridge", "bw_paradise_studio",
  "bw_paradise_bakeoff", "bw_paradise_market", "bw_paradise_lawn", "bw_paradise_vending",
  "bw_paradise_zerob", "bw_paradise_sanctum",
  ...PARADISE_ROOM_IDS_2,
  ...PARADISE_ROOM_IDS_3,
  ...PARADISE_ROOM_IDS_4,
  ...PARADISE_ROOM_IDS_5,
];

export const PARADISE_MADISON_IDS = [
  "madison_memory", "madison_rooftop", "madison_pond", "madison_festival",
  "madison_stairwell", "madison_choir", "madison_birthday", "madison_rain",
  "madison_library", "madison_cafe", "madison_bridge", "madison_studio",
  "madison_bakeoff", "madison_market", "madison_lawn", "madison_vending",
  "madison_zerob", "madison_sanctum",
  ...PARADISE_MADISON_IDS_2,
  ...PARADISE_MADISON_IDS_3,
  ...PARADISE_MADISON_IDS_4,
  ...PARADISE_MADISON_IDS_5,
];

export const PARADISE_KEEPSAKES = {
  bw_mem_stairwell: ["The East Stairwell", "Madison caught your collar before the east stairwell closed, smiling like nothing in Blackwood could touch you."],
  bw_mem_pond: ["The Duck Pond Picnic", "Her pink ribbon upside down against a cloudless sky as she pulled you onto the sunlit grass."],
  bw_mem_crown: ["Paper Crown & Frosting", "Madison's paper crown tilted over her curls while she let you lick the pink frosting spoon on the rooftop."],
  bw_mem_thermos: ["Two-Thermos Sunset", "Two warm thermoses at the bakery railing while the campus lights turned soft rose-gold below."],
  bw_mem_ribbon: ["Upside-Down Pink Ribbon", "Bright satin pink framed against dandelion fluff while you caught your breath beside the pond."],
  bw_mem_clover: ["Clover Crown Bench", "Madison braiding clover stems into your fur while the ducks paddled in slow golden circles."],
  bw_mem_choir: ["Choir Loft Ribbon Stand", "Baskets of satin pink ribbons Madison handed out so nobody would ever forget the chorus."],
  bw_mem_snowglobe: ["Unbroken Snowglobe", "A glass snowglobe filled with pink confetti that never settles, etched 'BESTIES FOREVER'."],
  bw_mem_collar: ["Step Four Handprint", "Madison's grip on your collar, pulling you out of the dark straight into golden sunlight."],
  bw_mem_canoe: ["1952 Dean's Sunlit Canoe", "Madison promising the 1952 Dean a bigger canoe while laughing with you on the landing."],
  bw_mem_hymn: ["Pink-Ribbon Hymnbook", "Every page of the hymnbook rewritten in pink ink to say 'BEST FRIEND FOREVER'."],
  bw_mem_walkout: ["Choir Loft Banner", "Satin ribbons fluttering from the loft railing while Madison cheered your name."],
  bw_mem_cake: ["Unblown Birthday Cake", "Pink buttercream roses and warm candlelight that never drips onto the tablecloth."],
  bw_mem_iou: ["Four-Hundred-Dollar IOU", "A folded receipt for $400 stamped 'FORGIVEN WITH LOVE — M.P.' in pink glitter."],
  bw_mem_umbrella: ["Shared Pink Umbrella", "Warm summer rain pattering against a bright pink umbrella while she shared her thermos."],
  bw_mem_firstribbon: ["The First Pink Ribbon", "A nine-year-old's satin ribbon tied carefully around your wrist so you wouldn't get lost."],
  bw_mem_pen: ["Question Four Pen", "Madison's glittery gel pen tucked into your paw during Question Four—and somehow you aced the exam."],
  bw_mem_review: ["Five-Star Existence Review", "A framed five-star review of your existence Madison wrote so Poppy could never shrink you."],
  bw_mem_tray: ["Shaking-Paws Tray", "Madison lifting your heavy cafeteria tray with a wink when your paws were shaking after first period."],
  bw_mem_toaster: ["Complimented Toaster", "The Sentient Toaster purring happily and toasting your rye to perfect gold after Madison complimented its chrome."],
  bw_mem_cushion: ["Front-Row Velvet Cushion", "A plush pink cushion Madison saved right beside her on the Two-Way Bridge while the chimes rang."],
  bw_mem_chimes: ["Golden Bridge Chimes", "Soft rose-gold bells ringing across the sunset span in a melody only you and Madison know."],
  bw_mem_static: ["Two-Hour Static Tape", "A cassette labeled 'WBRK 13.5 — TWO HOURS OF FRIENDSHIP STATIC' spinning in warm pink light."],
  bw_mem_mic: ["Rose-Gold Broadcast Mic", "Still warm from Madison dedicating the entire evening broadcast to her favorite best friend."],
  bw_mem_sponge: ["Twelve-Tier Friendship Sponge", "Twelve towering layers of pink sponge cake glowing softly while the smoke alarm chimes like a music box."],
  bw_mem_judge: ["Unanimous Blue Ribbon", "A satin blue ribbon pinned to a cupcake tray—every judge clapping in synchronized tempo."],
  bw_mem_alderman: ["Cupcake Collateral Receipt", "Stamped PAID IN SPRINKLES by the Night Market Alderman so you never owed a single Tuesday."],
  bw_mem_mugs: ["Six Exit-Shaped Mugs", "Six ceramic mugs from the Gift Shop lined up on a tray so neither of you ever leaves alone."],
  bw_mem_scissors: ["2.500-Inch Eyebrow Scissors", "Tiny silver scissors gleaming beside a perfectly manicured rose-gold meadow."],
  bw_mem_gargoyle: ["Gargoyle-Proof Bench", "The sunlit stone bench where Madison pushed you clear of a falling gargoyle and never once bragged about it."],
  bw_mem_quarters: ["Coil B4 Quarter Jar", "A sparkling glass jar of extra quarters Madison brought to Vending Machine #4's memorial."],
  bw_mem_vendback: ["The Returned Shoe Pedestal", "Proof of the afternoon Madison politely talked the vending machine into giving you right back."],
  bw_mem_lease: ["1636 Frosted Lease", "Blackwood's 1636 founding lease co-signed in thick vanilla-pink buttercream frosting."],
  bw_mem_guardian: ["Parents' Night Guardian Form", "A neatly folded slip naming Sasha your emergency guardian while Madison brought cupcakes for the lounge."],
  bw_mem_mirror: ["The Unforgetting Mirror", "A tall golden-framed mirror that reflects only you and Madison laughing in endless afternoon light."],
  bw_mem_fountain: ["Eternal Cupcake Fountain", "Warm shimmering pink frosting cascading over golden tiers in the heart of Madison's forever."],
  ...PARADISE_KEEPSAKES_2,
  ...PARADISE_KEEPSAKES_3,
  ...PARADISE_KEEPSAKES_4,
  ...PARADISE_KEEPSAKES_5,
};

export const PARADISE_TASKS = [
  { npc: "madison_memory", text: "Join Madison in the Paradisal Memory picnic—just you and her in the sun like Book 1", btn: "Sit together in the sun", done: "Warm petals drift around you and Madison as she smiles and hands you another cupcake. (+45 mon)", pay: 45 },
  { npc: "madison_rooftop", text: "Share a tray of sunset cupcakes with Madison on the Golden Bakery Rooftop", btn: "Share rooftop cupcake", done: "The sky glows rose-gold while Madison adjusts your paper crown. (+45 mon)", pay: 45 },
  { npc: "madison_pond", text: "Sit beside the Sunlit Duck Pond with Madison where she 'saved your life' in week one", btn: "Rest by the pond", done: "The water reflects only you and Madison smiling in the afternoon sun. (+45 mon)", pay: 45 },
  { npc: "madison_festival", text: "Light the Eternal Friendship Festival lanterns with Madison", btn: "Light festival lanterns", done: "A hundred pink lanterns rise into the warm sky above just the two of you. (+45 mon)", pay: 45 },
  { npc: "madison_stairwell", text: "Hold Madison's hand on Step Four of the Sunlit East Stairwell", btn: "Take her hand", done: "The sunlit steps feel solid and warm beneath your paws. (+45 mon)", pay: 45 },
  { npc: "madison_choir", text: "Sing the Golden Choir Loft chorus with Madison in matching pink ribbons", btn: "Sing together", done: "Your voices ring out in warm harmony across the sunlit loft. (+45 mon)", pay: 45 },
  { npc: "madison_birthday", text: "Blow out the four hundred birthday candles with Madison in the Candlelit Parlor", btn: "Make a wish", done: "Every candle relights in pink sparkles as Madison claps for you. (+50 mon)", pay: 50 },
  { npc: "madison_rain", text: "Sit under the Summer Rain Gazebo with nine-year-old Madison's pink ribbon", btn: "Listen to the rain", done: "Warm rain drums softly on the roof while she ties her ribbon around your wrist. (+50 mon)", pay: 50 },
  { npc: "madison_library", text: "Borrow Madison's glittery Question Four pen in the Sunlit Ribbon Library", btn: "Sign in pink ink", done: "Every answer turns into a five-star review of your friendship. (+45 mon)", pay: 45 },
  { npc: "madison_cafe", text: "Let Madison carry your tray in the Warm Frosting Cafeteria", btn: "Share toasted rye", done: "The Sentient Toaster chimes happily as Madison sets down two warm cupcakes. (+45 mon)", pay: 45 },
  { npc: "madison_bridge", text: "Watch the sunset from the front-row cushion on the Two-Way Sunset Bridge", btn: "Listen to the chimes", done: "Golden chimes ring softly while Madison rests her chin on your shoulder. (+45 mon)", pay: 45 },
  { npc: "madison_studio", text: "Broadcast two hours of warm pink static with Madison at WBRK 13.5", btn: "Dedicate the static", done: "The whole memory hums in cozy pink static across every speaker. (+45 mon)", pay: 45 },
  { npc: "madison_bakeoff", text: "Cut the first slice of Madison's 12-Tier Friendship Sponge at the Eternal Bake-Off", btn: "Taste the frosting", done: "Confetti drifts down like warm snow while every judge applauds. (+50 mon)", pay: 50 },
  { npc: "madison_market", text: "Trade sprinkles for six exit-shaped mugs at the Cupcake Night Market", btn: "Collect six mugs", done: "Six warm mugs clink together—neither of you will ever leave alone. (+45 mon)", pay: 45 },
  { npc: "madison_lawn", text: "Trim one golden blade of grass to 2.500 inches beside Madison in the Sunlit Meadow", btn: "Measure 2.500 inches", done: "Perfect to the thousandth of an inch—Madison beams and hands you a ribbon. (+45 mon)", pay: 45 },
  { npc: "madison_vending", text: "Drop memorial quarters into the Golden Vending Courtyard with Madison", btn: "Toss lucky quarters", done: "The machine hums warmly and dispenses two frosted cupcakes. (+45 mon)", pay: 45 },
  { npc: "madison_zerob", text: "Co-sign the 1636 lease in pink frosting with Madison in Frosted Room Zero-B", btn: "Sign in buttercream", done: "The wax seal sets into a perfect pink rosebud. (+50 mon)", pay: 50 },
  { npc: "madison_sanctum", text: "Look into the Unforgetting Mirror with Madison in the Forever Crown Conservatory", btn: "Stay in forever", done: "Golden petals swirl around you both—nobody else in Blackwood exists here. (+60 mon)", pay: 60 },
  { npc: "bw_mem_crown", text: "Relive the Paper Crown & Frosting memory on the Golden Bakery Rooftop", btn: "Remember together", done: "You taste sweet vanilla frosting and hear Madison laughing in the sun. (+40 mon)", pay: 40 },
  { npc: "bw_mem_fountain", text: "Dip a cupcake into the Eternal Cupcake Fountain in the Forever Conservatory", btn: "Taste eternal frosting", done: "Warm sugar-light fills your paws—you've never felt safer. (+55 mon)", pay: 55 },
  ...PARADISE_TASKS_2,
  ...PARADISE_TASKS_3,
  ...PARADISE_TASKS_4,
  ...PARADISE_TASKS_5,
];

export const PARADISE_MILESTONES = [
  { at: 4, reward: 100, label: "Sunlit Picnic", title: "" },
  { at: 8, reward: 150, label: "Keeper of the Ribbon", title: "Keeper of the Ribbon" },
  { at: 12, reward: 225, label: "Candlelit Forever", title: "" },
  { at: 18, reward: 350, label: "Madison's Forever Bestie", title: "Madison's Forever Bestie" },
  { at: 26, reward: 500, label: "Golden Memory Archivist", title: "" },
  { at: 36, reward: 750, label: "Sovereign of the Conservatory", title: "Sovereign of Madison's Paradise" },
  { at: 48, reward: 1200, label: "Keeper of the Endless Afternoon", title: "Keeper of the Endless Afternoon" },
  { at: 60, reward: 2000, label: "Empress of the Endless Afternoon", title: "Empress of the Endless Afternoon" },
  { at: 72, reward: 3200, label: "Arch-Sovereign of Book One", title: "Arch-Sovereign of Book One" },
  { at: 84, reward: 5000, label: "Eternal Crown of Madison's Paradise", title: "Eternal Crown of Madison's Paradise" },
  { at: 96, reward: 7500, label: "Radiant Heart of Forever", title: "Radiant Heart of Forever" },
  { at: 108, reward: 10000, label: "Eternal Architect of Book One", title: "Eternal Architect of Book One" },
  { at: 120, reward: 13500, label: "Forevermore Ribbon Sovereign", title: "Forevermore Ribbon Sovereign" },
  { at: 132, reward: 20000, label: "ALL 132 PARADISAL MEMORIES CHERISHED", title: "Immortal Bestie of Book One" },
];

export function addParadiseExpansion(world, npc) {
  // Link new wings onto existing Paradise rooms
  if (world.bw_paradise_rooftop) {
    world.bw_paradise_rooftop.doors.push({ x: 9, y: 0, to: "bw_paradise_library", tx: 9, ty: 10, label: "Enter Sunlit Ribbon Library" });
  }
  if (world.bw_paradise_stairwell) {
    world.bw_paradise_stairwell.doors.push(
      { x: 17, y: 6, to: "bw_paradise_cafe", tx: 1, ty: 6, label: "Walk to Warm Frosting Cafeteria" },
      { x: 9, y: 11, to: "bw_paradise_market", tx: 9, ty: 1, label: "Stroll to Cupcake Night Market" },
    );
  }
  if (world.bw_paradise_birthday) {
    world.bw_paradise_birthday.doors.push({ x: 0, y: 6, to: "bw_paradise_bridge", tx: 16, ty: 6, label: "Step onto Two-Way Sunset Bridge" });
  }
  if (world.bw_paradise_choir) {
    world.bw_paradise_choir.doors.push({ x: 9, y: 0, to: "bw_paradise_studio", tx: 9, ty: 10, label: "Enter WBRK 13.5 Pink Static Booth" });
  }
  if (world.bw_paradise_rain) {
    world.bw_paradise_rain.doors.push({ x: 9, y: 0, to: "bw_paradise_lawn", tx: 9, ty: 10, label: "Walk into 2.500-Inch Meadow" });
  }

  world.bw_paradise_library = {
    name: "Paradisal Memory · Sunlit Ribbon Library", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe5ee", tint: "rgba(255, 195, 220, .20)",
    r: [[3, 2, 12, 8, "carpet"], [8, 0, 2, 12, "path"]],
    props: [["shelf", 3, 2], ["shelf", 4, 2], ["shelf", 13, 2], ["shelf", 14, 2], ["lampost", 5, 8], ["lampost", 12, 8]],
    npcs: [
      npc("madison_library", "Madison", "Madison (Ribbon Library)", 9, 5, "bw-oneshot", [
        "Remember Question Four? I lent you my glittery pink pen and you passed with flying colors, bestie!",
        "I also left a five-star review of your existence on every shelf so Poppy can never touch you.",
      ]),
      npc("bw_mem_pen", null, "Question Four Gel Pen", 6, 5, "bw-oneshot", ["A bright memory: pink ink gliding effortlessly across Question Four."], { art: "table", verb: "Remember" }),
      npc("bw_mem_review", null, "Five-Star Existence Review", 12, 5, "bw-oneshot", ["A glowing memory: five golden stars framed beside your name."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_rooftop", tx: 9, ty: 1, label: "Back to Golden Bakery Rooftop" },
      { x: 9, y: 0, to: "bw_paradise_sanctum", tx: 9, ty: 10, label: "Enter Forever Crown Conservatory" },
    ],
  };

  world.bw_paradise_cafe = {
    name: "Paradisal Memory · Warm Frosting Cafeteria", room: 1, w: 18, h: 12, base: "lino", bg: "#ffdfe8", tint: "rgba(255, 190, 210, .20)",
    r: [[1, 5, 16, 2, "path"], [5, 3, 8, 6, "gold"]],
    props: [["stove", 4, 2], ["stove", 13, 2], ["table", 6, 8], ["table", 11, 8], ["lampost", 3, 9], ["lampost", 14, 9]],
    npcs: [
      npc("madison_cafe", "Madison", "Madison (Cafeteria Memory)", 9, 4, "bw-oneshot", [
        "Your paws were shaking so hard that morning, bestie—so I carried your tray and complimented the Sentient Toaster for you!",
        "Only warm cupcakes and golden rye toast in here. Nobody's ever hungry.",
      ]),
      npc("bw_mem_tray", null, "Shaking-Paws Tray", 6, 5, "bw-oneshot", ["A warm memory: Madison balancing two trays effortlessly while smiling at you."], { art: "table", verb: "Remember" }),
      npc("bw_mem_toaster", null, "Complimented Toaster", 12, 5, "bw-oneshot", ["A cheerful memory: the chrome toaster humming happily after Madison's compliment."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 0, y: 6, to: "bw_paradise_stairwell", tx: 16, ty: 6, label: "Back to Sunlit Stairwell" },
      { x: 17, y: 6, to: "bw_paradise_bakeoff", tx: 1, ty: 6, label: "Enter Eternal Bake-Off Pavilion" },
    ],
  };

  world.bw_paradise_bridge = {
    name: "Paradisal Memory · Two-Way Sunset Bridge", room: 1, w: 18, h: 12, base: "stone", bg: "#ffd8e4", tint: "rgba(255, 175, 200, .22)",
    r: [[1, 4, 16, 4, "wood"], [1, 1, 16, 2, "water"], [1, 9, 16, 2, "water"]],
    props: [["lampost", 4, 3], ["lampost", 13, 3], ["lampost", 4, 8], ["lampost", 13, 8], ["bench", 8, 4]],
    npcs: [
      npc("madison_bridge", "Madison", "Madison (Sunset Bridge)", 9, 6, "bw-oneshot", [
        "I saved you the front-row cushion on the Two-Way Bridge before the chimes even started, bestie!",
        "Listen to the sunset bells—every single one rings just for us.",
      ]),
      npc("bw_mem_cushion", null, "Front-Row Velvet Cushion", 6, 6, "bw-oneshot", ["A plush memory: pink velvet warmed by late afternoon sun."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_chimes", null, "Golden Bridge Chimes", 12, 6, "bw-oneshot", ["A melodic memory: sunset chimes swaying softly over calm pink water."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 17, y: 6, to: "bw_paradise_birthday", tx: 1, ty: 6, label: "Back to Birthday Parlor" },
      { x: 0, y: 6, to: "bw_paradise_vending", tx: 16, ty: 6, label: "Walk to Golden Vending Courtyard" },
    ],
  };

  world.bw_paradise_studio = {
    name: "Paradisal Memory · WBRK 13.5 Pink Static Booth", room: 1, w: 18, h: 12, base: "carpet", bg: "#f8d8ec", tint: "rgba(255, 165, 215, .20)",
    r: [[4, 3, 10, 6, "wood"], [8, 9, 2, 3, "path"]],
    props: [["desk", 6, 3], ["desk", 11, 3], ["screen", 4, 4], ["screen", 13, 4], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_studio", "Madison", "Madison (WBRK 13.5 DJ)", 9, 5, "bw-oneshot", [
        "I bribed the WBRK DJ to dedicate two whole hours of warm pink static to our friendship, bestie!",
        "Tune in anytime—every frequency in here plays my voice telling you how safe you are.",
      ]),
      npc("bw_mem_static", null, "Two-Hour Static Tape", 6, 6, "bw-oneshot", ["A warm memory: magnetic tape purring with soft rose-gold static."], { art: "table", verb: "Remember" }),
      npc("bw_mem_mic", null, "Rose-Gold Broadcast Mic", 12, 6, "bw-oneshot", ["A glowing memory: ON AIR blinking in soft pastel pink."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_choir", tx: 9, ty: 1, label: "Back to Golden Choir Loft" }],
  };

  world.bw_paradise_bakeoff = {
    name: "Paradisal Memory · Eternal Bake-Off Pavilion", room: 1, w: 18, h: 12, base: "lino", bg: "#ffe0ea", tint: "rgba(255, 180, 210, .22)",
    r: [[1, 5, 16, 2, "path"], [5, 2, 8, 8, "carpet"]],
    props: [["stove", 3, 2], ["stove", 14, 2], ["table", 5, 8], ["table", 12, 8], ["lampost", 3, 9], ["lampost", 14, 9]],
    npcs: [
      npc("madison_bakeoff", "Madison", "Madison (Bake-Off Champion)", 9, 4, "bw-ep38", [
        "Twelve tiers of friendship sponge and unanimous blue ribbons, bestie! Even the smoke alarm sings in tune here.",
        "Have another slice—there's always a fresh layer waiting for you.",
      ]),
      npc("bw_mem_sponge", null, "Twelve-Tier Friendship Sponge", 6, 5, "bw-ep38", ["A towering memory: twelve tiers of pink frosting shimmering under golden banners."], { art: "table", verb: "Remember" }),
      npc("bw_mem_judge", null, "Unanimous Blue Ribbon", 12, 5, "bw-ep38", ["A proud memory: every judge clapping in synchronized tempo for Madison."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 0, y: 6, to: "bw_paradise_cafe", tx: 16, ty: 6, label: "Back to Warm Frosting Cafeteria" },
      { x: 17, y: 6, to: "bw_paradise_zerob", tx: 1, ty: 6, label: "Enter Frosted Room Zero-B" },
    ],
  };

  world.bw_paradise_market = {
    name: "Paradisal Memory · Cupcake Night Market", room: 1, w: 18, h: 12, base: "stone", bg: "#f4d8e8", tint: "rgba(245, 175, 215, .20)",
    r: [[8, 0, 2, 11, "path"], [3, 4, 12, 4, "carpet"]],
    props: [["lampost", 3, 2], ["lampost", 14, 2], ["lampost", 3, 9], ["lampost", 14, 9], ["table", 4, 4], ["table", 13, 4]],
    npcs: [
      npc("madison_market", "Madison", "Madison (Night Market)", 9, 5, "bw-oneshot", [
        "I offered the Night Market Alderman a cupcake instead of collateralized Tuesdays—and bought six exit-shaped mugs so we never leave alone!",
      ]),
      npc("bw_mem_alderman", null, "Cupcake Collateral Receipt", 6, 6, "bw-oneshot", ["A clever memory: stamped PAID IN SPRINKLES in shiny pink wax."], { art: "table", verb: "Remember" }),
      npc("bw_mem_mugs", null, "Six Exit-Shaped Mugs", 12, 6, "bw-oneshot", ["A cozy memory: six warm mugs clinking happily in a satin tote."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_paradise_stairwell", tx: 9, ty: 10, label: "Back to Sunlit Stairwell" }],
  };

  world.bw_paradise_lawn = {
    name: "Paradisal Memory · 2.500-Inch Meadow", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4ef", tint: "rgba(255, 200, 220, .18)",
    r: [[8, 6, 2, 6, "path"], [5, 3, 8, 4, "gold"]],
    props: [["tree", 2, 2], ["tree", 15, 2], ["tree", 2, 9], ["tree", 15, 9], ["bench", 5, 8], ["bench", 12, 8]],
    npcs: [
      npc("madison_lawn", "Madison", "Madison (Sunlit Meadow)", 9, 4, "bw-oneshot", [
        "Every single blade of grass out here is trimmed to 2.500 inches with eyebrow scissors—just so we have the softest place to sit, bestie!",
        "And no gargoyle could ever fall on you while I'm right here.",
      ]),
      npc("bw_mem_scissors", null, "2.500-Inch Eyebrow Scissors", 6, 5, "bw-oneshot", ["A fond memory: gleaming silver scissors resting on clover."], { art: "table", verb: "Remember" }),
      npc("bw_mem_gargoyle", null, "Gargoyle-Proof Bench", 12, 5, "bw-oneshot", ["A grateful memory: Madison pushing you clear and brushing the dust off with a smile."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_rain", tx: 9, ty: 1, label: "Back to Summer Rain Gazebo" }],
  };

  world.bw_paradise_vending = {
    name: "Paradisal Memory · Golden Vending Courtyard", room: 1, w: 18, h: 12, base: "stone", bg: "#ffe0ea", tint: "rgba(255, 185, 210, .20)",
    r: [[5, 3, 8, 6, "gold"], [8, 5, 10, 2, "path"]],
    props: [["vend", 5, 3], ["vend", 12, 3], ["lampost", 3, 2], ["lampost", 14, 2], ["bench", 6, 8], ["bench", 11, 8]],
    npcs: [
      npc("madison_vending", "Madison", "Madison (Vending Courtyard)", 9, 5, "bw-ep04", [
        "Remember when I talked the vending machine into giving you right back? You remember it clearly. You remember it very clearly.",
        "I even brought extra quarters for Coil B4's funeral director!",
      ]),
      npc("bw_mem_quarters", null, "Coil B4 Quarter Jar", 6, 6, "bw-ep04", ["A sparkling memory: a jar of golden quarters chiming softly."], { art: "table", verb: "Remember" }),
      npc("bw_mem_vendback", null, "Returned Shoe Pedestal", 12, 6, "bw-ep04", ["A vivid memory: the vending slot clicking open with a pink ribbon tied around it."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_bridge", tx: 1, ty: 6, label: "Back to Two-Way Sunset Bridge" }],
  };

  world.bw_paradise_zerob = {
    name: "Paradisal Memory · Frosted Room Zero-B", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffe2ec", tint: "rgba(255, 190, 215, .20)",
    r: [[1, 5, 8, 2, "path"], [6, 3, 8, 6, "wood"]],
    props: [["desk", 9, 3], ["shelf", 4, 2], ["shelf", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_zerob", "Madison", "Madison (Room Zero-B)", 9, 5, "bw-oneshot", [
        "I testified in Room Zero-B that I co-signed the 1636 lease in pink frosting—so this whole campus belongs to our friendship, bestie!",
      ]),
      npc("bw_mem_lease", null, "1636 Frosted Lease", 6, 6, "bw-oneshot", ["A sweet memory: centuries-old parchment sealed with pink buttercream."], { art: "table", verb: "Remember" }),
      npc("bw_mem_guardian", null, "Parents' Night Guardian Form", 12, 6, "bw-oneshot", ["A funny memory: Sasha's signature right next to a frosting thumbprint."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_bakeoff", tx: 16, ty: 6, label: "Back to Eternal Bake-Off" }],
  };

  world.bw_paradise_sanctum = {
    name: "Paradisal Memory · Forever Crown Conservatory", room: 1, w: 20, h: 13, base: "gold", bg: "#ffdae8", tint: "rgba(255, 180, 215, .24)",
    r: [[4, 2, 12, 9, "carpet"], [9, 9, 2, 4, "path"], [7, 4, 6, 4, "gold"]],
    props: [["tree", 2, 2], ["tree", 17, 2], ["tree", 2, 10], ["tree", 17, 10], ["lampost", 5, 3], ["lampost", 14, 3], ["lampost", 5, 9], ["lampost", 14, 9]],
    npcs: [
      npc("madison_sanctum", "Madison", "Madison Pryce (Sovereign of Forever)", 10, 5, "bw-oneshot", [
        "Welcome to the very heart of our Paradisal Memory, bestie. Every single golden afternoon we've ever shared lives right here.",
        "You don't ever have to remember anyone before me. It's just you and me, forever in the sun.",
      ]),
      npc("bw_mem_mirror", null, "The Unforgetting Mirror", 6, 6, "bw-oneshot", ["A radiant memory: the mirror reflects only you and Madison laughing under pink petals."], { art: "table", verb: "Remember" }),
      npc("bw_mem_fountain", null, "Eternal Cupcake Fountain", 14, 6, "bw-oneshot", ["A dazzling memory: warm pink buttercream shimmering like liquid sunlight."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 10, y: 12, to: "bw_paradise_library", tx: 9, ty: 1, label: "Back to Sunlit Ribbon Library" }],
  };

  addParadiseExpansionWave2(world, npc);
  addParadiseExpansionWave3(world, npc);
  addParadiseExpansionWave4(world, npc);
  addParadiseExpansionWave5(world, npc);
}
