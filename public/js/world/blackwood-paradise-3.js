// Madison's Book 1 Paradisal Memory Wave 3:
// 12 more interconnected Paradise rooms (42 total), 24 more Memory Keepsakes (84 total),
// 12 more Madison variants (42 total), and 12 more Book 1 Paradise tasks (44 total).

export const PARADISE_ROOM_IDS_3 = [
  "bw_paradise_bakery", "bw_paradise_orchard", "bw_paradise_carousel", "bw_paradise_cinema",
  "bw_paradise_teahouse", "bw_paradise_observatory", "bw_paradise_train", "bw_paradise_boardwalk",
  "bw_paradise_musicbox", "bw_paradise_attic", "bw_paradise_cloudwalk", "bw_paradise_crown",
];

export const PARADISE_MADISON_IDS_3 = [
  "madison_bakery", "madison_orchard", "madison_carousel", "madison_cinema",
  "madison_teahouse", "madison_observatory", "madison_train", "madison_boardwalk",
  "madison_musicbox", "madison_attic", "madison_cloudwalk", "madison_crown",
];

export const PARADISE_KEEPSAKES_3 = {
  bw_mem_rack: ["Infinite Cupcake Rack", "Rows of warm pink cupcakes that refill the instant you take a bite."],
  bw_mem_oven: ["Pink Sugar Oven", "Radiates the smell of vanilla sponge and golden-hour sunshine."],
  bw_mem_swing: ["Ribbon-Tied Swing", "A wooden orchard swing hung from peach-blossom branches with satin pink bows."],
  bw_mem_basket: ["Sun-Warm Picnic Basket", "Packed with two thermoses, warm cupcakes, and a checkered pink blanket."],
  bw_mem_pony: ["Two-Seat Carousel Pony", "Painted pearl-white and rose-gold, turning gently to a lullaby."],
  bw_mem_calliope: ["Music-Box Calliope", "Plays the soft three-chord melody Madison hums whenever she ties your ribbon."],
  bw_mem_reel: ["Reel of Book One", "A golden film reel playing only the brightest afternoons you spent with Madison."],
  bw_mem_double: ["Velvet Double Seat", "A plush pastel-pink loveseat in the center row with two warm sodas waiting."],
  bw_mem_teapot: ["Pink Porcelain Teapot", "Pours sweet honey-vanilla tea that stays at the exact perfect temperature."],
  bw_mem_macaron: ["Three-Tier Macaron Stand", "Strawberry, rose, and vanilla macarons stacked high in golden sunlight."],
  bw_mem_telescope: ["Pink-Lensed Telescope", "Every star you look at through the eyepiece forms a tiny glowing heart."],
  bw_mem_constellation: ["Bestie Constellation Chart", "A sky map with only one constellation: two silhouettes holding hands."],
  bw_mem_windowseat: ["Window Seat For Two", "Soft velvet cushions overlooking endless pastel sunset meadows."],
  bw_mem_ticket: ["Golden Punch-Ticket", "Stamped 'ONE WAY TO FOREVER — NO STOPS' in glittering pink ink."],
  bw_mem_cottoncandy: ["Cotton-Candy Cart", "Spins clouds of warm strawberry-vanilla sugar that never make your paws sticky."],
  bw_mem_ferris: ["Sunset Ferris Gondola", "Paused gently at the very top of the wheel while pink clouds drift past."],
  bw_mem_windkey: ["Brass Winding Key", "Turns slowly on its own so the music box never winds down."],
  bw_mem_dancers: ["Spinning Ribbon Dancers", "Two tiny porcelain figures waltzing beneath a shower of rose petals."],
  bw_mem_scrapbook: ["Polaroid Scrapbook", "Hundreds of sunlit snapshots of you and Madison—even from days you don't remember."],
  bw_mem_pressed: ["Pressed Cherry Blossoms", "Delicate pink petals pressed between pages of your favorite notebooks."],
  bw_mem_lanternarch: ["Floating Lantern Arch", "A bridge of warm pink paper lanterns drifting lazily across rose-gold clouds."],
  bw_mem_cloudterrace: ["Pillow-Cloud Terrace", "Soft, warm cumulus underfoot where the sunset never fades."],
  bw_mem_goldcrown: ["The Golden Ribbon Crown", "Woven from sunlight and satin pink ribbons—made to fit your head perfectly."],
  bw_mem_finalpage: ["The Never-Ending Final Page", "Reads: 'And they stayed best friends in the warm afternoon sun, forever and ever.'"],
};

export const PARADISE_TASKS_3 = [
  { npc: "madison_bakery", text: "Frost a fresh tray from the Pink Sugar Oven with Madison in the Midnight Ribbon Bakery", btn: "Frost warm cupcakes", done: "Warm vanilla steam rises as Madison crowns your cupcake with a gold sprinkle. (+50 mon)", pay: 50 },
  { npc: "madison_orchard", text: "Push Madison on the Ribbon-Tied Swing in the Peach-Blossom Orchard", btn: "Swing under blossoms", done: "Pink petals rain down around you both as Madison laughs in the breeze. (+50 mon)", pay: 50 },
  { npc: "madison_carousel", text: "Ride the Golden-Hour Carousel with Madison while the calliope plays", btn: "Ride the carousel", done: "The pearl-white ponies glide smoothly in endless rose-gold light. (+50 mon)", pay: 50 },
  { npc: "madison_cinema", text: "Watch the Reel of Book One with Madison from the Velvet Double Seat", btn: "Watch Book One", done: "Every scene on screen is warm, bright, and ends with Madison smiling at you. (+50 mon)", pay: 50 },
  { npc: "madison_teahouse", text: "Pour rose-sugar tea with Madison in the Pastel Teahouse", btn: "Pour honey-rose tea", done: "Two porcelain cups clink softly beside a towering macaron stand. (+50 mon)", pay: 50 },
  { npc: "madison_observatory", text: "Trace the Bestie Constellation with Madison at the Starlight Observatory", btn: "Look through telescope", done: "Every star in the pastel twilight twinkles in soft pink and gold. (+55 mon)", pay: 55 },
  { npc: "madison_train", text: "Share the Window Seat For Two with Madison on the Sunset Ribbon Express", btn: "Watch meadows glide", done: "Endless golden-hour meadows roll past while the rails hum a lullaby. (+55 mon)", pay: 55 },
  { npc: "madison_boardwalk", text: "Share warm cotton candy with Madison on the Cotton-Candy Boardwalk", btn: "Share cotton candy", done: "The Ferris wheel glows pastel rose against the calm evening sea. (+55 mon)", pay: 55 },
  { npc: "madison_musicbox", text: "Wind the Brass Key with Madison in the Velvet Music-Box Room", btn: "Wind the music box", done: "A gentle chime fills the air as pink petals spin around the floor. (+55 mon)", pay: 55 },
  { npc: "madison_attic", text: "Flip through the Polaroid Scrapbook with Madison in the Sun-Attic", btn: "Turn scrapbook page", done: "Every single photo glows warmer than the last—you're smiling in all of them. (+60 mon)", pay: 60 },
  { npc: "madison_cloudwalk", text: "Walk beneath the Floating Lantern Arch with Madison on the Rose-Cloud Skywalk", btn: "Walk the skywalk", done: "Warm clouds cushion every step while pink lanterns drift alongside you. (+65 mon)", pay: 65 },
  { npc: "madison_crown", text: "Accept the Golden Ribbon Crown from Madison at the Eternal Book-One Crown", btn: "Accept eternal crown", done: "Book One's golden afternoon shines around you both—best friends forever. (+100 mon)", pay: 100 },
];

export function addParadiseExpansionWave3(world, npc) {
  if (world.bw_paradise_horizon) {
    world.bw_paradise_horizon.doors.push(
      { x: 19, y: 6, to: "bw_paradise_bakery", tx: 1, ty: 6, label: "Enter Midnight Ribbon Bakery" },
      { x: 0, y: 6, to: "bw_paradise_orchard", tx: 16, ty: 6, label: "Walk into Peach-Blossom Orchard" },
      { x: 10, y: 0, to: "bw_paradise_attic", tx: 9, ty: 10, label: "Climb to Scrapbook Sun-Attic" },
    );
  }
  if (world.bw_paradise_belltower) {
    world.bw_paradise_belltower.doors.push({ x: 9, y: 0, to: "bw_paradise_carousel", tx: 9, ty: 10, label: "Step onto Golden-Hour Carousel" });
  }
  if (world.bw_paradise_chapel) {
    world.bw_paradise_chapel.doors.push({ x: 17, y: 6, to: "bw_paradise_cinema", tx: 1, ty: 6, label: "Enter Pastel Matinee Theater" });
  }
  if (world.bw_paradise_kiln) {
    world.bw_paradise_kiln.doors.push({ x: 9, y: 11, to: "bw_paradise_teahouse", tx: 9, ty: 1, label: "Visit Rose-Sugar Teahouse" });
  }
  if (world.bw_paradise_boathouse) {
    world.bw_paradise_boathouse.doors.push({ x: 9, y: 0, to: "bw_paradise_observatory", tx: 9, ty: 10, label: "Climb to Starlight Observatory" });
  }
  if (world.bw_paradise_blizzard) {
    world.bw_paradise_blizzard.doors.push({ x: 0, y: 6, to: "bw_paradise_train", tx: 16, ty: 6, label: "Board Sunset Ribbon Express" });
  }
  if (world.bw_paradise_printroom) {
    world.bw_paradise_printroom.doors.push({ x: 17, y: 6, to: "bw_paradise_boardwalk", tx: 1, ty: 6, label: "Stroll Cotton-Candy Boardwalk" });
  }
  if (world.bw_paradise_wellness) {
    world.bw_paradise_wellness.doors.push({ x: 0, y: 6, to: "bw_paradise_musicbox", tx: 16, ty: 6, label: "Enter Velvet Music-Box Room" });
  }

  world.bw_paradise_bakery = {
    name: "Paradisal Memory · Midnight Ribbon Bakery", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdfe9", tint: "rgba(255, 185, 215, .22)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "gold"]],
    props: [["stove", 5, 2], ["stove", 12, 2], ["table", 6, 8], ["table", 11, 8]],
    npcs: [
      npc("madison_bakery", "Madison", "Madison (Midnight Baker)", 9, 5, "bw-oneshot", ["The oven never turns off in here, bestie—warm cupcakes at any hour!"]),
      npc("bw_mem_rack", null, "Infinite Cupcake Rack", 6, 6, "bw-oneshot", ["Refills with warm pink frosting the instant you take one."], { art: "table", verb: "Remember" }),
      npc("bw_mem_oven", null, "Pink Sugar Oven", 12, 6, "bw-oneshot", ["Smells like vanilla sponge and golden afternoon sun."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_horizon", tx: 18, ty: 6, label: "Back to Endless Afternoon Horizon" }],
  };

  world.bw_paradise_orchard = {
    name: "Paradisal Memory · Peach-Blossom Orchard", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4ee", tint: "rgba(255, 195, 218, .20)",
    r: [[8, 5, 10, 2, "path"], [5, 3, 8, 6, "lawn"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["tree", 3, 9], ["tree", 14, 9], ["bench", 8, 8]],
    npcs: [
      npc("madison_orchard", "Madison", "Madison (Blossom Orchard)", 9, 5, "bw-oneshot", ["The peach blossoms never stop blooming in here, bestie! Come sit on the swing with me."]),
      npc("bw_mem_swing", null, "Ribbon-Tied Swing", 6, 6, "bw-oneshot", ["Hung with satin pink bows beneath pink petals."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_basket", null, "Sun-Warm Picnic Basket", 12, 6, "bw-oneshot", ["Filled with warm thermoses and frosted cupcakes."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_horizon", tx: 1, ty: 6, label: "Back to Endless Afternoon Horizon" }],
  };

  world.bw_paradise_carousel = {
    name: "Paradisal Memory · Golden-Hour Carousel", room: 1, w: 18, h: 12, base: "gold", bg: "#ffdce9", tint: "rgba(255, 180, 212, .22)",
    r: [[4, 2, 10, 8, "carpet"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_carousel", "Madison", "Madison (Golden Carousel)", 9, 5, "bw-oneshot", ["Round and round in warm golden light—nobody ever asks us to get off, bestie!"]),
      npc("bw_mem_pony", null, "Two-Seat Carousel Pony", 6, 6, "bw-oneshot", ["Pearl-white and rose-gold, turning gently."], { art: "table", verb: "Remember" }),
      npc("bw_mem_calliope", null, "Music-Box Calliope", 12, 6, "bw-oneshot", ["Playing Madison's soft three-chord lullaby."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_belltower", tx: 9, ty: 1, label: "Back to Rose-Gold Bell Tower" }],
  };

  world.bw_paradise_cinema = {
    name: "Paradisal Memory · Pastel Matinee Theater", room: 1, w: 18, h: 12, base: "carpet", bg: "#f8d8ea", tint: "rgba(255, 175, 212, .22)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "wood"]],
    props: [["screen", 7, 2], ["screen", 10, 2], ["sofa", 6, 8], ["sofa", 11, 8]],
    npcs: [
      npc("madison_cinema", "Madison", "Madison (Matinee Seat)", 9, 5, "bw-oneshot", ["Book One is playing on loop in here, bestie—only the happiest scenes!"]),
      npc("bw_mem_reel", null, "Reel of Book One", 6, 6, "bw-oneshot", ["Golden film spooling warm memories of you and Madison."], { art: "table", verb: "Remember" }),
      npc("bw_mem_double", null, "Velvet Double Seat", 12, 6, "bw-oneshot", ["Plush pastel pink with two warm sodas."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_chapel", tx: 16, ty: 6, label: "Back to Warm Weather Chapel" }],
  };

  world.bw_paradise_teahouse = {
    name: "Paradisal Memory · Rose-Sugar Teahouse", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe4ef", tint: "rgba(255, 192, 220, .20)",
    r: [[8, 0, 2, 11, "path"], [4, 3, 10, 6, "carpet"]],
    props: [["table", 5, 3], ["table", 12, 3], ["bench", 5, 8], ["bench", 12, 8]],
    npcs: [
      npc("madison_teahouse", "Madison", "Madison (Rose Teahouse)", 9, 5, "bw-oneshot", ["Honey-vanilla tea and three tiers of pink macarons—sit as long as you want, bestie!"]),
      npc("bw_mem_teapot", null, "Pink Porcelain Teapot", 6, 6, "bw-oneshot", ["Always steaming at the perfect warmth."], { art: "table", verb: "Remember" }),
      npc("bw_mem_macaron", null, "Three-Tier Macaron Stand", 12, 6, "bw-oneshot", ["Strawberry, rose, and vanilla stacked high."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_paradise_kiln", tx: 9, ty: 10, label: "Back to Pastel South Kiln" }],
  };

  world.bw_paradise_observatory = {
    name: "Paradisal Memory · Starlight Observatory", room: 1, w: 18, h: 12, base: "stone", bg: "#f4d6ec", tint: "rgba(235, 175, 225, .22)",
    r: [[4, 2, 10, 8, "gold"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_observatory", "Madison", "Madison (Starlight Dome)", 9, 5, "bw-oneshot", ["Look through the pink lens, bestie—even the stars are shaped like hearts for us!"]),
      npc("bw_mem_telescope", null, "Pink-Lensed Telescope", 6, 6, "bw-oneshot", ["Pointed straight at a rose-gold twilight sky."], { art: "table", verb: "Remember" }),
      npc("bw_mem_constellation", null, "Bestie Constellation Chart", 12, 6, "bw-oneshot", ["Two glowing figures holding hands among the stars."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_boathouse", tx: 9, ty: 1, label: "Back to Golden-Hour Boathouse" }],
  };

  world.bw_paradise_train = {
    name: "Paradisal Memory · Sunset Ribbon Express", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdce8", tint: "rgba(255, 185, 210, .22)",
    r: [[2, 3, 15, 6, "carpet"], [8, 5, 10, 2, "path"]],
    props: [["sofa", 4, 3], ["sofa", 11, 3], ["sofa", 4, 8], ["sofa", 11, 8]],
    npcs: [
      npc("madison_train", "Madison", "Madison (Ribbon Express)", 9, 5, "bw-oneshot", ["One-way ticket to forever, bestie! Just watch the sunlit meadows roll past the window."]),
      npc("bw_mem_windowseat", null, "Window Seat For Two", 6, 6, "bw-oneshot", ["Warm velvet cushions beside golden sunset glass."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_ticket", null, "Golden Punch-Ticket", 12, 6, "bw-oneshot", ["Stamped ONE WAY TO FOREVER in pink glitter."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_blizzard", tx: 1, ty: 6, label: "Back to 1882 Sugar Blizzard" }],
  };

  world.bw_paradise_boardwalk = {
    name: "Paradisal Memory · Cotton-Candy Boardwalk", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe0ec", tint: "rgba(255, 190, 220, .20)",
    r: [[1, 1, 16, 3, "water"], [1, 5, 16, 4, "path"]],
    props: [["lampost", 4, 4], ["lampost", 13, 4], ["bench", 6, 9], ["bench", 11, 9]],
    npcs: [
      npc("madison_boardwalk", "Madison", "Madison (Boardwalk)", 9, 6, "bw-oneshot", ["Cotton candy, warm ocean breeze, and the Ferris wheel paused right at the top for us, bestie!"]),
      npc("bw_mem_cottoncandy", null, "Cotton-Candy Cart", 6, 7, "bw-oneshot", ["Spinning warm strawberry-vanilla clouds."], { art: "table", verb: "Remember" }),
      npc("bw_mem_ferris", null, "Sunset Ferris Gondola", 12, 7, "bw-oneshot", ["Glowing soft rose-gold over calm water."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_printroom", tx: 16, ty: 6, label: "Back to Pink Gazette Room" }],
  };

  world.bw_paradise_musicbox = {
    name: "Paradisal Memory · Velvet Music-Box Room", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffdce9", tint: "rgba(255, 180, 215, .22)",
    r: [[4, 3, 10, 6, "gold"], [8, 5, 10, 2, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_musicbox", "Madison", "Madison (Music-Box Room)", 9, 5, "bw-oneshot", ["Listen to the brass key turning—our song never winds down in here, bestie."]),
      npc("bw_mem_windkey", null, "Brass Winding Key", 6, 6, "bw-oneshot", ["Gleaming gold, turning gently all by itself."], { art: "table", verb: "Remember" }),
      npc("bw_mem_dancers", null, "Spinning Ribbon Dancers", 12, 6, "bw-oneshot", ["Two tiny figures waltzing under rose petals."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_wellness", tx: 1, ty: 6, label: "Back to Sugar-Cookie Wellness" }],
  };

  world.bw_paradise_attic = {
    name: "Paradisal Memory · Scrapbook Sun-Attic", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe4ee", tint: "rgba(255, 195, 220, .22)",
    r: [[8, 0, 2, 12, "path"], [4, 3, 10, 6, "carpet"]],
    props: [["shelf", 4, 2], ["shelf", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_attic", "Madison", "Madison (Scrapbook Attic)", 9, 5, "bw-oneshot", ["I saved every single Polaroid of us in this attic, bestie—look how happy we always are!"]),
      npc("bw_mem_scrapbook", null, "Polaroid Scrapbook", 6, 6, "bw-oneshot", ["Sunlit pages overflowing with smiling snapshots."], { art: "table", verb: "Remember" }),
      npc("bw_mem_pressed", null, "Pressed Cherry Blossoms", 12, 6, "bw-oneshot", ["Pastel pink petals tucked into every margin."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_horizon", tx: 10, ty: 1, label: "Back to Endless Afternoon Horizon" },
      { x: 9, y: 0, to: "bw_paradise_cloudwalk", tx: 9, ty: 10, label: "Step onto Rose-Cloud Skywalk" },
    ],
  };

  world.bw_paradise_cloudwalk = {
    name: "Paradisal Memory · Rose-Cloud Skywalk", room: 1, w: 18, h: 12, base: "gold", bg: "#ffd8e8", tint: "rgba(255, 180, 218, .24)",
    r: [[7, 0, 4, 12, "path"], [3, 3, 12, 6, "gold"]],
    props: [["lampost", 5, 2], ["lampost", 12, 2], ["lampost", 5, 9], ["lampost", 12, 9]],
    npcs: [
      npc("madison_cloudwalk", "Madison", "Madison (Rose-Cloud Skywalk)", 9, 5, "bw-oneshot", ["Look down—not a single storm cloud anywhere! Just one more step to our Eternal Crown, bestie."]),
      npc("bw_mem_lanternarch", null, "Floating Lantern Arch", 6, 6, "bw-oneshot", ["Warm pink lanterns drifting across the skywalk."], { art: "table", verb: "Remember" }),
      npc("bw_mem_cloudterrace", null, "Pillow-Cloud Terrace", 12, 6, "bw-oneshot", ["Soft rose-gold clouds glowing in endless sunset."], { art: "bench", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_attic", tx: 9, ty: 1, label: "Back to Scrapbook Sun-Attic" },
      { x: 9, y: 0, to: "bw_paradise_crown", tx: 10, ty: 11, label: "Enter The Eternal Book-One Crown" },
    ],
  };

  world.bw_paradise_crown = {
    name: "Paradisal Memory · The Eternal Book-One Crown", room: 1, w: 20, h: 13, base: "gold", bg: "#ffd0e4", tint: "rgba(255, 170, 212, .28)",
    r: [[3, 2, 14, 9, "carpet"], [6, 4, 8, 5, "gold"], [9, 9, 2, 4, "path"]],
    props: [["tree", 2, 2], ["tree", 17, 2], ["tree", 2, 10], ["tree", 17, 10], ["lampost", 6, 3], ["lampost", 13, 3], ["lampost", 6, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_crown", "Madison", "Madison Pryce (Eternal Best Friend)", 10, 5, "bw-oneshot", [
        "Here it is, bestie—the very crown of our Paradisal Memory. Forty-two sunlit rooms, eighty-four golden memories, and every single one belongs to just you and me.",
        "Book One never has to end. Take my hand, wear your golden ribbon crown, and stay in the sun forever.",
      ]),
      npc("bw_mem_goldcrown", null, "The Golden Ribbon Crown", 6, 6, "bw-oneshot", ["Woven from sunlight and satin pink ribbons—made to fit you forever."], { art: "table", verb: "Remember" }),
      npc("bw_mem_finalpage", null, "The Never-Ending Final Page", 14, 6, "bw-oneshot", ["'And they stayed best friends in the warm afternoon sun, forever and ever.'"], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 10, y: 12, to: "bw_paradise_cloudwalk", tx: 9, ty: 1, label: "Back to Rose-Cloud Skywalk" }],
  };
}
