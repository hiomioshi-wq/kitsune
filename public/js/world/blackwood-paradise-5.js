// Madison's Book 1 Paradisal Memory Wave 5:
// 12 more interconnected Paradise rooms (66 total), 24 more Memory Keepsakes (132 total),
// 12 more Madison variants (66 total), and 12 more Book 1 Paradise tasks (68 total).

export const PARADISE_ROOM_IDS_5 = [
  "bw_paradise_conservatory", "bw_paradise_carillon", "bw_paradise_icecream", "bw_paradise_pier",
  "bw_paradise_gazebo", "bw_paradise_reading", "bw_paradise_theater", "bw_paradise_fountain",
  "bw_paradise_starlight", "bw_paradise_terrace", "bw_paradise_archive", "bw_paradise_forevermore",
];

export const PARADISE_MADISON_IDS_5 = [
  "madison_conservatory", "madison_carillon", "madison_icecream", "madison_pier",
  "madison_gazebo", "madison_reading", "madison_theater", "madison_fountain",
  "madison_starlight", "madison_terrace", "madison_archive", "madison_forevermore",
];

export const PARADISE_KEEPSAKES_5 = {
  bw_mem_rosewater: ["Rosewater Fountain Basin", "Warm rose-scented mist drifting softly over sunlit ferns."],
  bw_mem_glassarch: ["Sunlit Glass Archway", "Rainbow prisms dancing along spotless Victorian panes."],
  bw_mem_carillon: ["Twenty-Four Pink Bells", "Every bell tuned to Madison's favorite afternoon lullaby."],
  bw_mem_ribbonchord: ["Satin Carillon Chord", "Play any note and golden sparkles chime back."],
  bw_mem_sundae: ["Two-Spoon Berry Sundae", "Layered with warm fudge, strawberries, and pink sprinkles."],
  bw_mem_wafflecone: ["Sugar-Cone Counter", "Smells like fresh vanilla waffle cones right off the iron."],
  bw_mem_pierlantern: ["Floating Harbor Lantern", "Bobs gently beside the dock, reflecting twin golden moons."],
  bw_mem_shellbench: ["Seashell Bench", "Sun-warmed driftwood inlaid with pastel mother-of-pearl."],
  bw_mem_dandelion: ["Dandelion Wish Jar", "A glass jar full of glowing dandelion puffs that never blow away."],
  bw_mem_teatray: ["Lace-Doily Tea Tray", "Two tiny porcelain plates piled with heart-shaped sugar cookies."],
  bw_mem_pillowfort: ["Velvet Pillow Fort", "Soft rose-pink cushions stacked high beneath fairy lights."],
  bw_mem_comic: ["Bestie Adventure Comic", "Every panel drawn in pastel ink showing you and Madison saving the day."],
  bw_mem_marionette: ["Smiling Ribbon Puppet", "A tiny satin-dressed marionette that always waves hello."],
  bw_mem_velvetcurtain: ["Rose-Velvet Curtain", "Sweeps open to reveal a sunlit painted backdrop of Blackwood."],
  bw_mem_cherryfizz: ["Cherry-Vanilla Float", "Two striped straws in one tall frosty glass of pink cream soda."],
  bw_mem_jukebox: ["Pastel 1950s Jukebox", "Plays nothing but soft, upbeat best-friend duets."],
  bw_mem_comet: ["Pink-Tail Comet", "Glides across the twilight ceiling trailing warm glitter."],
  bw_mem_starbridge: ["Stardust Handrail", "Cool rose-quartz railing humming softly under your paws."],
  bw_mem_balcony: ["Golden-Hour Balustrade", "Overlooks an endless sea of pink cherry blossoms."],
  bw_mem_windribbon: ["Dancing Satin Streamer", "Streams lazily in the warm evening breeze without ever tangling."],
  bw_mem_goldledger: ["Book One Memory Ledger", "Every page lists a time Madison was right there when you needed her."],
  bw_mem_waxseal: ["Heart-Shaped Wax Seal", "Stamped in warm rose-gold wax: 'KEPT SAFE FOREVER — M.P.'"],
  bw_mem_cloverfield: ["Infinite Clover Meadow", "Soft four-leaf clovers stretching to every horizon."],
  bw_mem_foreverbook: ["The Forevermore Binding", "An open golden volume glowing with sixty-six rooms of sunlit memories."],
};

export const PARADISE_TASKS_5 = [
  { npc: "madison_conservatory", text: "Breathe in the warm rosewater mist with Madison in the Rosewater Glass Conservatory", btn: "Stroll glasshouse", done: "Rainbow prisms dance across your paws while Madison smiles beside the ferns. (+60 mon)", pay: 60 },
  { npc: "madison_carillon", text: "Play the Twenty-Four Pink Bells with Madison in the Carillon Spire", btn: "Ring carillon", done: "Sweet golden harmonies echo across the whole Paradisal Memory. (+60 mon)", pay: 60 },
  { npc: "madison_icecream", text: "Share a Two-Spoon Berry Sundae with Madison at the Strawberry-Vanilla Parlor", btn: "Share berry sundae", done: "Warm waffle-cone scent and cold sweet cream—Madison hands you the cherry on top. (+60 mon)", pay: 60 },
  { npc: "madison_pier", text: "Watch the floating lanterns with Madison from the Golden-Hour Lantern Pier", btn: "Sit on the pier", done: "Twin golden reflections shimmer on the calm water beside you both. (+60 mon)", pay: 60 },
  { npc: "madison_gazebo", text: "Make a dandelion wish with Madison inside the Dandelion-Fluff Gazebo", btn: "Blow dandelion wish", done: "Glowing puffs drift upward—Madison whispers she already granted it. (+60 mon)", pay: 60 },
  { npc: "madison_reading", text: "Crawl into the Velvet Pillow Fort with Madison in the Reading Nook", btn: "Read together", done: "Fairy lights twinkle overhead while you flip through pastel comics together. (+60 mon)", pay: 60 },
  { npc: "madison_theater", text: "Pull open the Rose-Velvet Curtain with Madison at the Puppet Stage", btn: "Open curtain", done: "The tiny ribbon puppets bow deeply to both of you. (+60 mon)", pay: 60 },
  { npc: "madison_fountain", text: "Share a Cherry-Vanilla Float with Madison at the Champagne-Fizz Soda Fountain", btn: "Sip cherry float", done: "The pastel jukebox clicks on and fills the room with warm harmony. (+60 mon)", pay: 60 },
  { npc: "madison_starlight", text: "Wish on the Pink-Tail Comet with Madison along the Pastel Comet Promenade", btn: "Watch the comet", done: "Pink stardust drifts down like warm confetti around your shoulders. (+65 mon)", pay: 65 },
  { npc: "madison_terrace", text: "Lean on the Golden-Hour Balustrade with Madison at the Sun-Dappled Terrace", btn: "Watch blossoms", done: "An ocean of cherry blossoms sways below in endless sunset light. (+65 mon)", pay: 65 },
  { npc: "madison_archive", text: "Stamp the Heart-Shaped Wax Seal with Madison in the Golden Scrapbook Vault", btn: "Seal memory ledger", done: "Warm rose-gold wax sets cleanly: KEPT SAFE FOREVER — M.P. (+70 mon)", pay: 70 },
  { npc: "madison_forevermore", text: "Open The Forevermore Binding with Madison in the Book-One Forevermore Meadow", btn: "Read forevermore", done: "Sixty-six sunlit rooms bloom around you—just you and Madison, forevermore. (+150 mon)", pay: 150 },
];

export function addParadiseExpansionWave5(world, npc) {
  if (world.bw_paradise_garden) world.bw_paradise_garden.doors.push({ x: 0, y: 6, to: "bw_paradise_conservatory", tx: 16, ty: 6, label: "Enter Rosewater Glass Conservatory" });
  if (world.bw_paradise_clockwork) world.bw_paradise_clockwork.doors.push({ x: 9, y: 0, to: "bw_paradise_carillon", tx: 9, ty: 10, label: "Climb Pink-Ribbon Carillon Spire" });
  if (world.bw_paradise_patisserie) world.bw_paradise_patisserie.doors.push({ x: 17, y: 6, to: "bw_paradise_icecream", tx: 1, ty: 6, label: "Enter Strawberry-Vanilla Parlor" });
  if (world.bw_paradise_harbor) world.bw_paradise_harbor.doors.push({ x: 17, y: 6, to: "bw_paradise_pier", tx: 1, ty: 6, label: "Walk out to Lantern Pier" });
  if (world.bw_paradise_butterfly) world.bw_paradise_butterfly.doors.push({ x: 9, y: 11, to: "bw_paradise_gazebo", tx: 9, ty: 1, label: "Step into Dandelion-Fluff Gazebo" });
  if (world.bw_paradise_bookshop) world.bw_paradise_bookshop.doors.push({ x: 17, y: 6, to: "bw_paradise_reading", tx: 1, ty: 6, label: "Enter Pillow-Fort Reading Nook" });
  if (world.bw_paradise_ballroom) world.bw_paradise_ballroom.doors.push({ x: 9, y: 0, to: "bw_paradise_theater", tx: 9, ty: 10, label: "Enter Rose-Curtain Puppet Stage" });
  if (world.bw_paradise_station) world.bw_paradise_station.doors.push({ x: 0, y: 6, to: "bw_paradise_fountain", tx: 16, ty: 6, label: "Visit Champagne-Fizz Soda Fountain" });
  if (world.bw_paradise_planetarium) world.bw_paradise_planetarium.doors.push({ x: 9, y: 0, to: "bw_paradise_starlight", tx: 9, ty: 10, label: "Walk Pastel Comet Promenade" });
  if (world.bw_paradise_pavilion) world.bw_paradise_pavilion.doors.push({ x: 17, y: 6, to: "bw_paradise_terrace", tx: 1, ty: 6, label: "Step onto Sun-Dappled Terrace" });
  if (world.bw_paradise_gallery) world.bw_paradise_gallery.doors.push({ x: 0, y: 6, to: "bw_paradise_archive", tx: 16, ty: 6, label: "Enter Golden Scrapbook Vault" });
  if (world.bw_paradise_infinity) world.bw_paradise_infinity.doors.push({ x: 10, y: 0, to: "bw_paradise_forevermore", tx: 10, ty: 11, label: "Step into Book-One Forevermore Meadow" });

  world.bw_paradise_conservatory = {
    name: "Paradisal Memory · Rosewater Glass Conservatory", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4ef", tint: "rgba(255, 195, 224, .20)",
    r: [[8, 5, 10, 2, "path"], [4, 3, 10, 6, "gold"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["tree", 3, 9], ["tree", 14, 9]],
    npcs: [
      npc("madison_conservatory", "Madison", "Madison (Glass Conservatory)", 9, 5, "bw-oneshot", ["Rainbow prisms everywhere, bestie—it smells like warm rosewater and vanilla!"]),
      npc("bw_mem_rosewater", null, "Rosewater Fountain Basin", 6, 6, "bw-oneshot", ["Warm scented mist drifting over sunlit ferns."], { art: "table", verb: "Remember" }),
      npc("bw_mem_glassarch", null, "Sunlit Glass Archway", 12, 6, "bw-oneshot", ["Pastel rainbows gleaming on spotless glass."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_garden", tx: 1, ty: 6, label: "Back to Rose-Arch Labyrinth" }],
  };

  world.bw_paradise_carillon = {
    name: "Paradisal Memory · Pink-Ribbon Carillon Spire", room: 1, w: 18, h: 12, base: "gold", bg: "#ffdce8", tint: "rgba(255, 182, 214, .22)",
    r: [[4, 3, 10, 6, "carpet"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_carillon", "Madison", "Madison (Carillon Spire)", 9, 5, "bw-oneshot", ["Twenty-four pink bells, bestie—every single chord plays our song!"]),
      npc("bw_mem_carillon", null, "Twenty-Four Pink Bells", 6, 6, "bw-oneshot", ["Gilded bells tuned to Madison's lullaby."], { art: "table", verb: "Remember" }),
      npc("bw_mem_ribbonchord", null, "Satin Carillon Chord", 12, 6, "bw-oneshot", ["Chimes with golden sparkles whenever touched."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_clockwork", tx: 9, ty: 1, label: "Back to Stopped-Time Clocktower" }],
  };

  world.bw_paradise_icecream = {
    name: "Paradisal Memory · Strawberry-Vanilla Parlor", room: 1, w: 18, h: 12, base: "lino", bg: "#ffe0ec", tint: "rgba(255, 190, 218, .22)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "carpet"]],
    props: [["table", 5, 3], ["table", 12, 3], ["table", 5, 8], ["table", 12, 8]],
    npcs: [
      npc("madison_icecream", "Madison", "Madison (Ice-Cream Parlor)", 9, 5, "bw-oneshot", ["Two spoons, one giant berry sundae, and warm waffle cones forever, bestie!"]),
      npc("bw_mem_sundae", null, "Two-Spoon Berry Sundae", 6, 6, "bw-oneshot", ["Topped with sweet pink sprinkles and a cherry."], { art: "table", verb: "Remember" }),
      npc("bw_mem_wafflecone", null, "Sugar-Cone Counter", 12, 6, "bw-oneshot", ["Warm vanilla waffle cones fresh off the iron."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_patisserie", tx: 16, ty: 6, label: "Back to Glass-Dome Patisserie" }],
  };

  world.bw_paradise_pier = {
    name: "Paradisal Memory · Golden-Hour Lantern Pier", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdfe9", tint: "rgba(255, 188, 216, .20)",
    r: [[1, 1, 16, 4, "water"], [1, 5, 16, 4, "path"]],
    props: [["lampost", 4, 4], ["lampost", 13, 4], ["bench", 6, 9], ["bench", 11, 9]],
    npcs: [
      npc("madison_pier", "Madison", "Madison (Lantern Pier)", 9, 6, "bw-oneshot", ["Sit beside me on the pier, bestie—watch the paper lanterns float across the sunset!"]),
      npc("bw_mem_pierlantern", null, "Floating Harbor Lantern", 6, 7, "bw-oneshot", ["Bobbing gently beside the sunlit dock."], { art: "table", verb: "Remember" }),
      npc("bw_mem_shellbench", null, "Seashell Bench", 12, 7, "bw-oneshot", ["Warm driftwood inlaid with pastel pearl."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_harbor", tx: 16, ty: 6, label: "Back to Paper-Boat Harbor" }],
  };

  world.bw_paradise_gazebo = {
    name: "Paradisal Memory · Dandelion-Fluff Gazebo", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4f0", tint: "rgba(255, 195, 224, .20)",
    r: [[8, 0, 2, 11, "path"], [4, 3, 10, 6, "stone"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["bench", 5, 8], ["bench", 12, 8]],
    npcs: [
      npc("madison_gazebo", "Madison", "Madison (Dandelion Gazebo)", 9, 5, "bw-oneshot", ["Make a dandelion wish, bestie—I already know what you want!"]),
      npc("bw_mem_dandelion", null, "Dandelion Wish Jar", 6, 6, "bw-oneshot", ["Full of glowing pastel dandelion puffs."], { art: "table", verb: "Remember" }),
      npc("bw_mem_teatray", null, "Lace-Doily Tea Tray", 12, 6, "bw-oneshot", ["Heart-shaped sugar cookies on porcelain."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_paradise_butterfly", tx: 9, ty: 10, label: "Back to Butterfly Ribbon Dome" }],
  };

  world.bw_paradise_reading = {
    name: "Paradisal Memory · Pillow-Fort Reading Nook", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffe4ee", tint: "rgba(255, 192, 220, .20)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "wood"]],
    props: [["sofa", 5, 3], ["sofa", 12, 3], ["lampost", 5, 8], ["lampost", 12, 8]],
    npcs: [
      npc("madison_reading", "Madison", "Madison (Pillow Fort)", 9, 5, "bw-oneshot", ["I built a velvet pillow fort for us under fairy lights—come read with me, bestie!"]),
      npc("bw_mem_pillowfort", null, "Velvet Pillow Fort", 6, 6, "bw-oneshot", ["Rose-pink cushions glowing under fairy lights."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_comic", null, "Bestie Adventure Comic", 12, 6, "bw-oneshot", ["Pastel panels where we're always together."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_bookshop", tx: 16, ty: 6, label: "Back to Pastel Bookshop" }],
  };

  world.bw_paradise_theater = {
    name: "Paradisal Memory · Rose-Curtain Puppet Stage", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdce9", tint: "rgba(255, 180, 215, .22)",
    r: [[4, 2, 10, 8, "carpet"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["bench", 5, 9], ["bench", 12, 9]],
    npcs: [
      npc("madison_theater", "Madison", "Madison (Puppet Stage)", 9, 5, "bw-oneshot", ["Look at the tiny ribbon puppets—they only act out our happiest days, bestie!"]),
      npc("bw_mem_marionette", null, "Smiling Ribbon Puppet", 6, 6, "bw-oneshot", ["Dressed in satin pink, waving cheerfully."], { art: "table", verb: "Remember" }),
      npc("bw_mem_velvetcurtain", null, "Rose-Velvet Curtain", 12, 6, "bw-oneshot", ["Framed by warm golden footlights."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_ballroom", tx: 9, ty: 1, label: "Back to Velvet Ballroom" }],
  };

  world.bw_paradise_fountain = {
    name: "Paradisal Memory · Champagne-Fizz Soda Fountain", room: 1, w: 18, h: 12, base: "lino", bg: "#ffdce8", tint: "rgba(255, 185, 212, .22)",
    r: [[8, 5, 10, 2, "path"], [4, 3, 10, 6, "carpet"]],
    props: [["table", 5, 3], ["table", 12, 3], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_fountain", "Madison", "Madison (Soda Fountain)", 9, 5, "bw-oneshot", ["Two striped straws in a cherry-vanilla float—and our favorite song on the jukebox!"]),
      npc("bw_mem_cherryfizz", null, "Cherry-Vanilla Float", 6, 6, "bw-oneshot", ["Sparkling pink cream soda in tall frosted glass."], { art: "table", verb: "Remember" }),
      npc("bw_mem_jukebox", null, "Pastel 1950s Jukebox", 12, 6, "bw-oneshot", ["Glowing warm rose-gold with endless bestie duets."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_station", tx: 1, ty: 6, label: "Back to Platform Zero" }],
  };

  world.bw_paradise_starlight = {
    name: "Paradisal Memory · Pastel Comet Promenade", room: 1, w: 18, h: 12, base: "stone", bg: "#f4d6ec", tint: "rgba(240, 178, 228, .22)",
    r: [[4, 2, 10, 8, "gold"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_starlight", "Madison", "Madison (Comet Promenade)", 9, 5, "bw-oneshot", ["Look up, bestie—a pink comet just for the two of us!"]),
      npc("bw_mem_comet", null, "Pink-Tail Comet", 6, 6, "bw-oneshot", ["Trailing warm glitter across twilight."], { art: "table", verb: "Remember" }),
      npc("bw_mem_starbridge", null, "Stardust Handrail", 12, 6, "bw-oneshot", ["Rose-quartz railing humming softly."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_planetarium", tx: 9, ty: 1, label: "Back to Rose-Quartz Planetarium" }],
  };

  world.bw_paradise_terrace = {
    name: "Paradisal Memory · Sun-Dappled Balcony Terrace", room: 1, w: 18, h: 12, base: "gold", bg: "#ffd8e8", tint: "rgba(255, 180, 218, .24)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "wood"]],
    props: [["tree", 4, 2], ["tree", 13, 2], ["bench", 6, 8], ["bench", 11, 8]],
    npcs: [
      npc("madison_terrace", "Madison", "Madison (Balcony Terrace)", 9, 5, "bw-oneshot", ["Look out over the cherry blossoms, bestie—nothing below can ever reach us up here."]),
      npc("bw_mem_balcony", null, "Golden-Hour Balustrade", 6, 6, "bw-oneshot", ["Sun-warmed stone overlooking endless blossoms."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_windribbon", null, "Dancing Satin Streamer", 12, 6, "bw-oneshot", ["Floating lazily in the vanilla breeze."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_pavilion", tx: 16, ty: 6, label: "Back to Floating Blossom Pavilion" }],
  };

  world.bw_paradise_archive = {
    name: "Paradisal Memory · Golden Scrapbook Vault", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffd6e6", tint: "rgba(255, 178, 216, .24)",
    r: [[8, 5, 10, 2, "path"], [4, 2, 10, 8, "gold"]],
    props: [["shelf", 4, 2], ["shelf", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_archive", "Madison", "Madison (Scrapbook Vault)", 9, 5, "bw-oneshot", ["Every single golden afternoon is sealed in wax and stored safely right here, bestie!"]),
      npc("bw_mem_goldledger", null, "Book One Memory Ledger", 6, 6, "bw-oneshot", ["Lists every day Madison kept you safe."], { art: "table", verb: "Remember" }),
      npc("bw_mem_waxseal", null, "Heart-Shaped Wax Seal", 12, 6, "bw-oneshot", ["Stamped in rose-gold: KEPT SAFE FOREVER — M.P."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_gallery", tx: 1, ty: 6, label: "Back to Hall of Golden Afternoons" }],
  };

  world.bw_paradise_forevermore = {
    name: "Paradisal Memory · The Book-One Forevermore Meadow", room: 1, w: 20, h: 13, base: "lawn", bg: "#ffcee4", tint: "rgba(255, 168, 214, .28)",
    r: [[3, 2, 14, 9, "gold"], [6, 4, 8, 5, "lawn"], [9, 9, 2, 4, "path"]],
    props: [["tree", 2, 2], ["tree", 17, 2], ["tree", 2, 10], ["tree", 17, 10], ["lampost", 6, 3], ["lampost", 13, 3], ["bench", 9, 4], ["bench", 10, 4]],
    npcs: [
      npc("madison_forevermore", "Madison", "Madison Pryce (Forevermore)", 10, 6, "bw-oneshot", [
        "Sixty-six sunlit rooms, one hundred and thirty-two golden memories, and an endless clover meadow just for you and me, bestie.",
        "This is Book One, forevermore. Eat a cupcake, rest your head, and let me hold onto everything for both of us.",
      ]),
      npc("bw_mem_cloverfield", null, "Infinite Clover Meadow", 6, 6, "bw-oneshot", ["Soft four-leaf clovers stretching endlessly under golden light."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_foreverbook", null, "The Forevermore Binding", 14, 6, "bw-oneshot", ["An open golden volume glowing with sixty-six rooms of sunlit memories."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 10, y: 12, to: "bw_paradise_infinity", tx: 10, ty: 1, label: "Back to Infinite Pastel Sanctuary" }],
  };
}
