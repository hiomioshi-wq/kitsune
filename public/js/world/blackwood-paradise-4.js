// Madison's Book 1 Paradisal Memory Wave 4:
// 12 more interconnected Paradise rooms (54 total), 24 more Memory Keepsakes (108 total),
// 12 more Madison variants (54 total), and 12 more Book 1 Paradise tasks (56 total).

export const PARADISE_ROOM_IDS_4 = [
  "bw_paradise_planetarium", "bw_paradise_ballroom", "bw_paradise_harbor", "bw_paradise_garden",
  "bw_paradise_station", "bw_paradise_bookshop", "bw_paradise_patisserie", "bw_paradise_butterfly",
  "bw_paradise_clockwork", "bw_paradise_pavilion", "bw_paradise_gallery", "bw_paradise_infinity",
];

export const PARADISE_MADISON_IDS_4 = [
  "madison_planetarium", "madison_ballroom", "madison_harbor", "madison_garden",
  "madison_station", "madison_bookshop", "madison_patisserie", "madison_butterfly",
  "madison_clockwork", "madison_pavilion", "madison_gallery", "madison_infinity",
];

export const PARADISE_KEEPSAKES_4 = {
  bw_mem_orrery: ["Pastel Orrery", "Rose-gold planets orbiting a warm glowing cupcake sun."],
  bw_mem_eclipse: ["Pink Eclipse Dome", "Soft twilight rings shimmering gently overhead while Madison holds your paw."],
  bw_mem_chandelier: ["Crystal Cupcake Chandelier", "Hundreds of pastel prisms scattering rose-gold sparkles across the dance floor."],
  bw_mem_waltz: ["First Waltz Floor", "Polished golden parquet where you never miss a single step."],
  bw_mem_paperboat: ["Origami Ribbon Boat", "Folded from pink stationery and sailing smoothly across sunlit ripples."],
  bw_mem_lighthouse: ["Rose-Gold Lighthouse", "Sweeps a warm honey-pink beam across the calm evening harbor."],
  bw_mem_hedge: ["Heart-Shaped Hedge", "Trimmed to 2.500 inches on every leaf, framing a sunlit archway."],
  bw_mem_wishing: ["Gilded Wishing Fountain", "Every coin tossed in splashes back as warm pink sparkles."],
  bw_mem_stub: ["Unpunched Transfer Stub", "Platform Zero ticket stamped 'DESTINATION: MADISON'S PARADISE'."],
  bw_mem_board: ["Brass Departure Board", "Every train on the board reads: NOW BOARDING — ENDLESS AFTERNOON."],
  bw_mem_edition: ["Signed First Edition", "Book One bound in satin pink linen, signed 'To my forever bestie — M.P.'"],
  bw_mem_bookmark: ["Pink-Ribbon Bookmark", "Held permanently on the happiest chapter so you never lose your place."],
  bw_mem_cakestand: ["Crystal Cake Stand", "Spinning gently with twelve flavors of warm frosted cupcakes."],
  bw_mem_parfait: ["Vanilla-Gold Parfait", "Layered with strawberries, whipped cream, and sparkling sugar stars."],
  bw_mem_butterfly: ["Rose-Winged Butterfly", "Lands softly on Madison's pink ribbon and then flutters onto your nose."],
  bw_mem_nectar: ["Nectar Fountain", "Warm honey-rose blossoms humming with pastel butterflies."],
  bw_mem_pendulum: ["Golden Pendulum", "Suspended peacefully mid-swing so the afternoon never ticks away."],
  bw_mem_gear: ["3:15 Forever Gear", "Etched with tiny hearts, keeping the golden hour locked in place."],
  bw_mem_sakuratable: ["Sakura Tea Table", "A low lacquered table blanketed in drifting cherry blossoms."],
  bw_mem_windchime: ["Wind-Chime Eaves", "Glass bells singing softly in a warm vanilla breeze."],
  bw_mem_portrait: ["Portrait of Two Besties", "Oil-painted in warm gold and rose, smiling side by side."],
  bw_mem_frame: ["Gilded Memory Frame", "Holds every sunlit afternoon you've ever shared in one glowing frame."],
  bw_mem_loom: ["The Infinite Ribbon Loom", "Weaves endless yards of glowing satin pink ribbon across the sky."],
  bw_mem_eternalsun: ["The Sun That Never Sets", "A warm rose-gold sun hovering eternally above you and Madison."],
};

export const PARADISE_TASKS_4 = [
  { npc: "madison_planetarium", text: "Spin the Pastel Orrery with Madison in the Rose-Quartz Planetarium", btn: "Spin pastel orrery", done: "Tiny rose-gold moons orbit overhead while Madison grins at you. (+55 mon)", pay: 55 },
  { npc: "madison_ballroom", text: "Share a slow waltz with Madison beneath the Crystal Cupcake Chandelier", btn: "Waltz together", done: "Rose-gold sparkles drift down as you spin across the sunlit floor. (+55 mon)", pay: 55 },
  { npc: "madison_harbor", text: "Launch an Origami Ribbon Boat with Madison at Sunset Paper-Boat Harbor", btn: "Launch paper boat", done: "Your pink paper boat glides effortlessly toward the rose-gold lighthouse. (+55 mon)", pay: 55 },
  { npc: "madison_garden", text: "Toss a lucky coin into the Gilded Wishing Fountain with Madison", btn: "Make a bestie wish", done: "Pink sparkles rise from the water—Madison says your wish already came true. (+55 mon)", pay: 55 },
  { npc: "madison_station", text: "Check the Brass Departure Board with Madison at Platform Zero · Forever Express", btn: "Check departures", done: "Every single track leads straight back to golden afternoon sunlight. (+55 mon)", pay: 55 },
  { npc: "madison_bookshop", text: "Sign the inside cover of Book One with Madison in the Pastel Bookshop", btn: "Sign Book One", done: "Your names shine in rose-gold ink on page one. (+55 mon)", pay: 55 },
  { npc: "madison_patisserie", text: "Share a Vanilla-Gold Parfait with Madison in the Glass-Dome Patisserie", btn: "Share parfait", done: "Sweet strawberries and warm frosting—the glass dome glows sunset pink. (+55 mon)", pay: 55 },
  { npc: "madison_butterfly", text: "Feed the rose-winged butterflies with Madison in the Butterfly Ribbon Dome", btn: "Greet butterflies", done: "A dozen pastel butterflies flutter in a halo around Madison's ribbon. (+55 mon)", pay: 55 },
  { npc: "madison_clockwork", text: "Admire the Stopped-Time Pendulum with Madison in the Clocktower", btn: "Keep 3:15 forever", done: "The golden pendulum rests peacefully—time can't touch either of you here. (+60 mon)", pay: 60 },
  { npc: "madison_pavilion", text: "Listen to the Wind-Chime Eaves with Madison in the Floating Blossom Pavilion", btn: "Sip sakura tea", done: "Glass bells chime softly while cherry petals drift across the tea tray. (+65 mon)", pay: 65 },
  { npc: "madison_gallery", text: "Hang your favorite memory in the Hall of Golden Afternoons with Madison", btn: "Frame the memory", done: "The gilded frame warms with golden light the instant you step back. (+70 mon)", pay: 70 },
  { npc: "madison_infinity", text: "Stand beneath The Sun That Never Sets with Madison in the Infinite Pastel Sanctuary", btn: "Stay in infinity", done: "Fifty-four sunlit rooms glow around you—just you and Madison, forever. (+120 mon)", pay: 120 },
];

export function addParadiseExpansionWave4(world, npc) {
  if (world.bw_paradise_observatory) world.bw_paradise_observatory.doors.push({ x: 9, y: 0, to: "bw_paradise_planetarium", tx: 9, ty: 10, label: "Enter Rose-Quartz Planetarium" });
  if (world.bw_paradise_carousel) world.bw_paradise_carousel.doors.push({ x: 9, y: 0, to: "bw_paradise_ballroom", tx: 9, ty: 10, label: "Enter Velvet Ribbon Ballroom" });
  if (world.bw_paradise_boardwalk) world.bw_paradise_boardwalk.doors.push({ x: 17, y: 6, to: "bw_paradise_harbor", tx: 1, ty: 6, label: "Walk to Paper-Boat Harbor" });
  if (world.bw_paradise_orchard) world.bw_paradise_orchard.doors.push({ x: 0, y: 6, to: "bw_paradise_garden", tx: 16, ty: 6, label: "Enter Rose-Arch Labyrinth" });
  if (world.bw_paradise_train) world.bw_paradise_train.doors.push({ x: 0, y: 6, to: "bw_paradise_station", tx: 16, ty: 6, label: "Step onto Platform Zero" });
  if (world.bw_paradise_cinema) world.bw_paradise_cinema.doors.push({ x: 17, y: 6, to: "bw_paradise_bookshop", tx: 1, ty: 6, label: "Visit Pastel Bookshop" });
  if (world.bw_paradise_bakery) world.bw_paradise_bakery.doors.push({ x: 17, y: 6, to: "bw_paradise_patisserie", tx: 1, ty: 6, label: "Enter Glass-Dome Patisserie" });
  if (world.bw_paradise_teahouse) world.bw_paradise_teahouse.doors.push({ x: 9, y: 11, to: "bw_paradise_butterfly", tx: 9, ty: 1, label: "Enter Butterfly Ribbon Dome" });
  if (world.bw_paradise_musicbox) world.bw_paradise_musicbox.doors.push({ x: 0, y: 6, to: "bw_paradise_clockwork", tx: 16, ty: 6, label: "Enter Stopped-Time Clocktower" });
  if (world.bw_paradise_crown) world.bw_paradise_crown.doors.push({ x: 10, y: 0, to: "bw_paradise_pavilion", tx: 9, ty: 10, label: "Cross to Floating Blossom Pavilion" });

  world.bw_paradise_planetarium = {
    name: "Paradisal Memory · Rose-Quartz Planetarium", room: 1, w: 18, h: 12, base: "stone", bg: "#f4d6ec", tint: "rgba(240, 178, 228, .22)",
    r: [[4, 2, 10, 8, "carpet"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_planetarium", "Madison", "Madison (Planetarium)", 9, 5, "bw-oneshot", ["Every single planet in here orbits around our friendship, bestie!"]),
      npc("bw_mem_orrery", null, "Pastel Orrery", 6, 6, "bw-oneshot", ["Rose-gold moons spinning around a glowing cupcake sun."], { art: "table", verb: "Remember" }),
      npc("bw_mem_eclipse", null, "Pink Eclipse Dome", 12, 6, "bw-oneshot", ["Soft pastel rings shining overhead."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_observatory", tx: 9, ty: 1, label: "Back to Starlight Observatory" }],
  };

  world.bw_paradise_ballroom = {
    name: "Paradisal Memory · Velvet Ribbon Ballroom", room: 1, w: 18, h: 12, base: "gold", bg: "#ffdce9", tint: "rgba(255, 180, 215, .24)",
    r: [[3, 2, 12, 8, "wood"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 3, 2], ["lampost", 14, 2], ["lampost", 3, 9], ["lampost", 14, 9]],
    npcs: [
      npc("madison_ballroom", "Madison", "Madison (Velvet Ballroom)", 9, 5, "bw-oneshot", ["May I have this waltz, bestie? The chandelier never stops sparkling in here!"]),
      npc("bw_mem_chandelier", null, "Crystal Cupcake Chandelier", 6, 6, "bw-oneshot", ["Scattering warm rose-gold sparkles across the floor."], { art: "table", verb: "Remember" }),
      npc("bw_mem_waltz", null, "First Waltz Floor", 12, 6, "bw-oneshot", ["Golden parquet glowing softly underfoot."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_carousel", tx: 9, ty: 1, label: "Back to Golden-Hour Carousel" }],
  };

  world.bw_paradise_harbor = {
    name: "Paradisal Memory · Sunset Paper-Boat Harbor", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe0ec", tint: "rgba(255, 190, 218, .20)",
    r: [[1, 1, 16, 4, "water"], [1, 5, 16, 4, "path"]],
    props: [["lampost", 4, 4], ["lampost", 13, 4], ["bench", 6, 9], ["bench", 11, 9]],
    npcs: [
      npc("madison_harbor", "Madison", "Madison (Paper-Boat Harbor)", 9, 6, "bw-oneshot", ["Let's sail pink paper boats out toward the rose-gold lighthouse, bestie!"]),
      npc("bw_mem_paperboat", null, "Origami Ribbon Boat", 6, 7, "bw-oneshot", ["Folded from pastel stationery, floating effortlessly."], { art: "table", verb: "Remember" }),
      npc("bw_mem_lighthouse", null, "Rose-Gold Lighthouse", 12, 7, "bw-oneshot", ["Sweeping a warm honey-pink beam across the water."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_boardwalk", tx: 16, ty: 6, label: "Back to Cotton-Candy Boardwalk" }],
  };

  world.bw_paradise_garden = {
    name: "Paradisal Memory · Secret Rose-Arch Labyrinth", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4ef", tint: "rgba(255, 195, 222, .20)",
    r: [[8, 5, 10, 2, "path"], [4, 3, 10, 6, "lawn"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["tree", 3, 9], ["tree", 14, 9], ["bench", 8, 8]],
    npcs: [
      npc("madison_garden", "Madison", "Madison (Rose-Arch Garden)", 9, 5, "bw-oneshot", ["Nobody ever gets lost in this labyrinth, bestie—every path leads right back to me!"]),
      npc("bw_mem_hedge", null, "Heart-Shaped Hedge", 6, 6, "bw-oneshot", ["Trimmed to 2.500 inches on every single leaf."], { art: "table", verb: "Remember" }),
      npc("bw_mem_wishing", null, "Gilded Wishing Fountain", 12, 6, "bw-oneshot", ["Sparkling with warm rose-gold wishes."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_orchard", tx: 1, ty: 6, label: "Back to Peach-Blossom Orchard" }],
  };

  world.bw_paradise_station = {
    name: "Paradisal Memory · Platform Zero · Forever Express", room: 1, w: 18, h: 12, base: "stone", bg: "#ffdce8", tint: "rgba(255, 185, 212, .22)",
    r: [[2, 3, 15, 6, "wood"], [8, 5, 10, 2, "path"]],
    props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 4, 8], ["lampost", 12, 8]],
    npcs: [
      npc("madison_station", "Madison", "Madison (Platform Zero)", 9, 5, "bw-oneshot", ["All aboard the Forever Express—every platform leads to a warmer afternoon!"]),
      npc("bw_mem_stub", null, "Unpunched Transfer Stub", 6, 6, "bw-oneshot", ["Stamped DESTINATION: MADISON'S PARADISE."], { art: "table", verb: "Remember" }),
      npc("bw_mem_board", null, "Brass Departure Board", 12, 6, "bw-oneshot", ["Every track reads: NOW BOARDING — ENDLESS AFTERNOON."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_train", tx: 1, ty: 6, label: "Back to Sunset Ribbon Express" }],
  };

  world.bw_paradise_bookshop = {
    name: "Paradisal Memory · Pastel Paperback Bookshop", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe4ee", tint: "rgba(255, 192, 220, .20)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "carpet"]],
    props: [["shelf", 5, 2], ["shelf", 6, 2], ["shelf", 12, 2], ["shelf", 13, 2], ["lampost", 5, 8], ["lampost", 12, 8]],
    npcs: [
      npc("madison_bookshop", "Madison", "Madison (Pastel Bookshop)", 9, 5, "bw-oneshot", ["Every book on these shelves is a happy memory of us, bestie—signed on page one!"]),
      npc("bw_mem_edition", null, "Signed First Edition", 6, 6, "bw-oneshot", ["Bound in satin pink linen: 'To my forever bestie — M.P.'"], { art: "table", verb: "Remember" }),
      npc("bw_mem_bookmark", null, "Pink-Ribbon Bookmark", 12, 6, "bw-oneshot", ["Holding our favorite chapter open forever."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_cinema", tx: 16, ty: 6, label: "Back to Pastel Matinee Theater" }],
  };

  world.bw_paradise_patisserie = {
    name: "Paradisal Memory · Glass-Dome Patisserie", room: 1, w: 18, h: 12, base: "lino", bg: "#ffdfe9", tint: "rgba(255, 188, 215, .22)",
    r: [[1, 5, 10, 2, "path"], [5, 2, 9, 8, "gold"]],
    props: [["table", 5, 3], ["table", 12, 3], ["table", 5, 8], ["table", 12, 8]],
    npcs: [
      npc("madison_patisserie", "Madison", "Madison (Glass Patisserie)", 9, 5, "bw-oneshot", ["Twelve flavors of cupcakes and shimmering vanilla-gold parfaits—all for you, bestie!"]),
      npc("bw_mem_cakestand", null, "Crystal Cake Stand", 6, 6, "bw-oneshot", ["Spinning gently with warm frosted cupcakes."], { art: "table", verb: "Remember" }),
      npc("bw_mem_parfait", null, "Vanilla-Gold Parfait", 12, 6, "bw-oneshot", ["Topped with strawberries and sparkling sugar stars."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_bakery", tx: 16, ty: 6, label: "Back to Midnight Ribbon Bakery" }],
  };

  world.bw_paradise_butterfly = {
    name: "Paradisal Memory · Butterfly Ribbon Dome", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe4f0", tint: "rgba(255, 195, 224, .20)",
    r: [[8, 0, 2, 11, "path"], [4, 3, 10, 6, "lawn"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["tree", 3, 9], ["tree", 14, 9]],
    npcs: [
      npc("madison_butterfly", "Madison", "Madison (Butterfly Dome)", 9, 5, "bw-oneshot", ["Look, bestie—the pastel butterflies match my pink ribbon!"]),
      npc("bw_mem_butterfly", null, "Rose-Winged Butterfly", 6, 6, "bw-oneshot", ["Fluttering softly in golden sunbeams."], { art: "table", verb: "Remember" }),
      npc("bw_mem_nectar", null, "Nectar Fountain", 12, 6, "bw-oneshot", ["Sweet honey-rose blossoms humming gently."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_paradise_teahouse", tx: 9, ty: 10, label: "Back to Rose-Sugar Teahouse" }],
  };

  world.bw_paradise_clockwork = {
    name: "Paradisal Memory · Stopped-Time Clocktower", room: 1, w: 18, h: 12, base: "gold", bg: "#ffdce8", tint: "rgba(255, 182, 214, .22)",
    r: [[4, 3, 10, 6, "stone"], [8, 5, 10, 2, "path"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_clockwork", "Madison", "Madison (Stopped Clocktower)", 9, 5, "bw-oneshot", ["I paused the pendulum right at 3:15 p.m. so the golden afternoon never has to end, bestie!"]),
      npc("bw_mem_pendulum", null, "Golden Pendulum", 6, 6, "bw-oneshot", ["Suspended peacefully mid-swing in warm light."], { art: "table", verb: "Remember" }),
      npc("bw_mem_gear", null, "3:15 Forever Gear", 12, 6, "bw-oneshot", ["Etched with tiny hearts, locking in the sunset."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_musicbox", tx: 1, ty: 6, label: "Back to Velvet Music-Box Room" }],
  };

  world.bw_paradise_pavilion = {
    name: "Paradisal Memory · Floating Blossom Pavilion", room: 1, w: 18, h: 12, base: "gold", bg: "#ffd8e8", tint: "rgba(255, 180, 218, .24)",
    r: [[8, 0, 2, 12, "path"], [4, 3, 10, 6, "wood"]],
    props: [["tree", 2, 2], ["tree", 15, 2], ["tree", 2, 9], ["tree", 15, 9], ["lampost", 5, 3], ["lampost", 12, 3]],
    npcs: [
      npc("madison_pavilion", "Madison", "Madison (Blossom Pavilion)", 9, 5, "bw-oneshot", ["Cherry petals floating in the sky and warm sakura tea—just two more rooms to Infinity, bestie!"]),
      npc("bw_mem_sakuratable", null, "Sakura Tea Table", 6, 6, "bw-oneshot", ["Blanketed in soft pink blossoms."], { art: "table", verb: "Remember" }),
      npc("bw_mem_windchime", null, "Wind-Chime Eaves", 12, 6, "bw-oneshot", ["Glass bells singing in a vanilla breeze."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_crown", tx: 10, ty: 1, label: "Back to Eternal Book-One Crown" },
      { x: 9, y: 0, to: "bw_paradise_gallery", tx: 9, ty: 10, label: "Enter Hall of Golden Afternoons" },
    ],
  };

  world.bw_paradise_gallery = {
    name: "Paradisal Memory · Hall of Golden Afternoons", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffd6e6", tint: "rgba(255, 178, 216, .24)",
    r: [[8, 0, 2, 12, "path"], [3, 2, 12, 8, "gold"]],
    props: [["lampost", 4, 2], ["lampost", 13, 2], ["lampost", 4, 9], ["lampost", 13, 9]],
    npcs: [
      npc("madison_gallery", "Madison", "Madison (Golden Gallery)", 9, 5, "bw-oneshot", ["Every frame on these walls holds an afternoon where I kept you safe, bestie."]),
      npc("bw_mem_portrait", null, "Portrait of Two Besties", 6, 6, "bw-oneshot", ["Painted in warm rose and gold, smiling forever."], { art: "table", verb: "Remember" }),
      npc("bw_mem_frame", null, "Gilded Memory Frame", 12, 6, "bw-oneshot", ["Glowing warmly with every cherished memory."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_pavilion", tx: 9, ty: 1, label: "Back to Floating Blossom Pavilion" },
      { x: 9, y: 0, to: "bw_paradise_infinity", tx: 10, ty: 11, label: "Enter The Infinite Pastel Sanctuary" },
    ],
  };

  world.bw_paradise_infinity = {
    name: "Paradisal Memory · The Infinite Pastel Sanctuary", room: 1, w: 20, h: 13, base: "gold", bg: "#ffcee4", tint: "rgba(255, 168, 214, .28)",
    r: [[3, 2, 14, 9, "lawn"], [6, 4, 8, 5, "gold"], [9, 9, 2, 4, "path"]],
    props: [["tree", 2, 2], ["tree", 17, 2], ["tree", 2, 10], ["tree", 17, 10], ["lampost", 6, 3], ["lampost", 13, 3], ["bench", 9, 4], ["bench", 10, 4]],
    npcs: [
      npc("madison_infinity", "Madison", "Madison Pryce (Infinite Best Friend)", 10, 6, "bw-oneshot", [
        "Fifty-four sunlit rooms, a hundred and eight golden memories, and a sun that never sets—all built just for you and me, bestie.",
        "Nothing outside can ever hurt you again. Stay in the Infinite Pastel Sanctuary with me forever.",
      ]),
      npc("bw_mem_loom", null, "The Infinite Ribbon Loom", 6, 6, "bw-oneshot", ["Weaving endless yards of glowing satin pink ribbon across the golden sky."], { art: "table", verb: "Remember" }),
      npc("bw_mem_eternalsun", null, "The Sun That Never Sets", 14, 6, "bw-oneshot", ["Warm rose-gold sunlight shining eternally over you and Madison."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 10, y: 12, to: "bw_paradise_gallery", tx: 9, ty: 1, label: "Back to Hall of Golden Afternoons" }],
  };
}
