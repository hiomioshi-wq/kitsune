// Madison's Book 1 Paradisal Memory Wave 2:
// 12 more interconnected Paradise rooms (30 total), 24 more Memory Keepsakes (60 total),
// 12 more Madison variants (30 total), and 12 more Book 1 Paradise tasks (32 total).

export const PARADISE_ROOM_IDS_2 = [
  "bw_paradise_dorm", "bw_paradise_greenhouse", "bw_paradise_belltower", "bw_paradise_chapel",
  "bw_paradise_auditorium", "bw_paradise_blizzard", "bw_paradise_kiln", "bw_paradise_boathouse",
  "bw_paradise_printroom", "bw_paradise_wellness", "bw_paradise_gate", "bw_paradise_horizon",
];

export const PARADISE_MADISON_IDS_2 = [
  "madison_dorm", "madison_greenhouse", "madison_belltower", "madison_chapel",
  "madison_auditorium", "madison_blizzard", "madison_kiln", "madison_boathouse",
  "madison_printroom", "madison_wellness", "madison_gate", "madison_horizon",
];

export const PARADISE_KEEPSAKES_2 = {
  bw_mem_quilt: ["Matching Pink Quilt", "Two freshly warmed quilts folded side by side so neither of you ever wakes up cold."],
  bw_mem_alarm: ["Borrowed Alarm Clock", "Frozen permanently at 3:15 p.m.—golden afternoon light forever."],
  bw_mem_orchid: ["Frosting-Dew Orchids", "Pastel pink orchids smelling faintly of vanilla bean and warm sunlight."],
  bw_mem_sunbeam: ["Glass-Roof Sunbeam", "A shaft of rose-gold light pouring through spotless greenhouse glass onto your favorite chair."],
  bw_mem_bellrope: ["Pink-Ribbon Bell Rope", "Braided satin ribbons woven right into the Bell Tower rope so every ring sounds sweet."],
  bw_mem_belfry: ["Golden Hour Belfry View", "From up here the whole campus looks like a pastel dollhouse made just for the two of you."],
  bw_mem_forecast: ["Forever-Sunny Forecast", "The Weather Chapel slate reads: 72°F, warm breeze, 100% chance of besties."],
  bw_mem_stained: ["Stained-Glass Cupcake Window", "Rose and amber glass casting pink sparkles across the chapel aisle."],
  bw_mem_ovation: ["Standing Ovation Spotlight", "A warm golden beam that follows you both across the stage while invisible crowds cheer."],
  bw_mem_script: ["Bestie Script Folio", "Every scene ends with Madison smiling and saying 'I saved you a seat, bestie.'"],
  bw_mem_snowdrift: ["Confetti Snowdrift", "Soft warm pink sugar-snow from the 1882 blizzard that melts into buttercream on your nose."],
  bw_mem_cocoa: ["Two-Cup Cocoa Bench", "Two steaming mugs topped with pink marshmallows that never go cold."],
  bw_mem_teacup: ["Glazed Pink Teacup", "Hand-thrown in South Kiln Hall with 'BESTIE #1' painted in gold leaf inside the rim."],
  bw_mem_hearth: ["Warm Kiln Hearth", "Gentle rose-amber warmth humming like a purring cat beside a tray of cupcakes."],
  bw_mem_rowboat: ["Ribbon-Tied Rowboat", "A sunlit wooden rowboat moored with pink satin bows on mirror-calm water."],
  bw_mem_oars: ["Lantern Oar Rack", "Two carved oars hung with paper lanterns for endless golden-hour drifting."],
  bw_mem_extra: ["Front-Page Bestie Extra", "The Blackwood Gazette headline: 'MADISON & YOU VOTED BEST FRIENDS OF THE CENTURY.'"],
  bw_mem_press: ["Rose-Ink Printing Press", "Still humming softly, printing endless pastel invitations nobody can ever decline."],
  bw_mem_cookiejar: ["No-Crackers Cookie Jar", "Not a single saltine cracker in sight—only warm frosted sugar cookies."],
  bw_mem_chart: ["Totally-Fine Chart", "Nurse Marlowe's clipboard stamped 'TOTALLY FINE — SIGNED MADISON' in pink glitter."],
  bw_mem_gradcap: ["Tassel-and-Ribbon Cap", "A graduation mortarboard with a three-foot pink satin ribbon tied to the tassel."],
  bw_mem_diploma: ["Forever Diploma Scroll", "Ceremonial parchment certifying you and Madison graduated into an endless summer together."],
  bw_mem_horizon: ["The Golden Horizon Bench", "Perched at the edge of a warm rose-gold sky where the sun never drops below the trees."],
  bw_mem_bookone: ["Book One's First Page", "The very first page where Madison smiled, offered a cupcake, and made everything feel okay."],
};

export const PARADISE_TASKS_2 = [
  { npc: "madison_dorm", text: "Fold the matching pink quilts with Madison in the Sunlit Dormitory", btn: "Smooth the quilt", done: "The alarm clock stays frozen at 3:15 p.m. in golden sunlight. (+45 mon)", pay: 45 },
  { npc: "madison_greenhouse", text: "Water the frosting-dew orchids with Madison in the Sugar-Blossom Greenhouse", btn: "Water pink orchids", done: "Vanilla-scented petals drift down through the glass sunbeams. (+45 mon)", pay: 45 },
  { npc: "madison_belltower", text: "Ring the Rose-Gold Bell Tower with Madison's braided ribbon rope", btn: "Pull satin rope", done: "A warm golden chime rolls across the entire Paradisal Memory. (+45 mon)", pay: 45 },
  { npc: "madison_chapel", text: "Set the Weather Chapel forecast to 100% Besties with Madison", btn: "Lock sunny forecast", done: "Rose-gold sunlight floods through the stained-glass cupcake window. (+45 mon)", pay: 45 },
  { npc: "madison_auditorium", text: "Take a bow with Madison on the Grand Audition Stage", btn: "Take a bow", done: "Warm spotlights glow pink as the whole theater applauds for you both. (+50 mon)", pay: 50 },
  { npc: "madison_blizzard", text: "Sip hot cocoa with Madison in the 1882 Warm Sugar Blizzard", btn: "Sip pink cocoa", done: "Warm sugar-snow drifts gently while your paws stay toasty. (+45 mon)", pay: 45 },
  { npc: "madison_kiln", text: "Paint gold leaf onto your Bestie #1 teacup with Madison in South Kiln", btn: "Glaze pink teacup", done: "The kiln hums warmly as your matching teacups gleam in pastel pink. (+45 mon)", pay: 45 },
  { npc: "madison_boathouse", text: "Untie the Ribbon-Tied Rowboat with Madison at the Golden-Hour Boathouse", btn: "Board sunlit boat", done: "You drift across mirror-calm rose-gold water with nowhere else to be. (+50 mon)", pay: 50 },
  { npc: "madison_printroom", text: "Print the Front-Page Bestie Extra with Madison in the Pink Gazette Room", btn: "Run pink press", done: "Fresh rose-ink headlines flutter onto the desk: BEST FRIENDS OF THE CENTURY. (+45 mon)", pay: 45 },
  { npc: "madison_wellness", text: "Swap the saltines for frosted sugar cookies in the Wellness Lounge", btn: "Refill cookie jar", done: "Madison stamps your chart TOTALLY FINE in sparkling pink glitter. (+45 mon)", pay: 45 },
  { npc: "madison_gate", text: "Toss your ribbon-tied graduation caps at the Ceremonial Gate with Madison", btn: "Toss ribbon caps", done: "Pink confetti rains down from the gate arch—no more exams, ever. (+55 mon)", pay: 55 },
  { npc: "madison_horizon", text: "Sit beside Madison on the Golden Horizon Bench at the Edge of Endless Afternoon", btn: "Watch forever sunset", done: "The sky stays warm rose-gold forever—just you and Madison, like Book 1. (+75 mon)", pay: 75 },
];

export function addParadiseExpansionWave2(world, npc) {
  if (world.bw_paradise_sanctum) {
    world.bw_paradise_sanctum.doors.push(
      { x: 19, y: 6, to: "bw_paradise_dorm", tx: 1, ty: 6, label: "Enter Sunlit Dormitory" },
      { x: 0, y: 6, to: "bw_paradise_greenhouse", tx: 16, ty: 6, label: "Enter Sugar-Blossom Greenhouse" },
      { x: 10, y: 0, to: "bw_paradise_auditorium", tx: 9, ty: 10, label: "Step onto Grand Audition Stage" },
    );
  }
  if (world.bw_paradise_studio) {
    world.bw_paradise_studio.doors.push({ x: 9, y: 0, to: "bw_paradise_belltower", tx: 9, ty: 10, label: "Climb Rose-Gold Bell Tower" });
  }
  if (world.bw_paradise_zerob) {
    world.bw_paradise_zerob.doors.push({ x: 17, y: 6, to: "bw_paradise_chapel", tx: 1, ty: 6, label: "Enter Warm Weather Chapel" });
  }
  if (world.bw_paradise_vending) {
    world.bw_paradise_vending.doors.push({ x: 0, y: 6, to: "bw_paradise_blizzard", tx: 16, ty: 6, label: "Step into 1882 Sugar Blizzard" });
  }
  if (world.bw_paradise_market) {
    world.bw_paradise_market.doors.push({ x: 9, y: 11, to: "bw_paradise_kiln", tx: 9, ty: 1, label: "Visit Pastel South Kiln Studio" });
  }
  if (world.bw_paradise_lawn) {
    world.bw_paradise_lawn.doors.push({ x: 9, y: 0, to: "bw_paradise_boathouse", tx: 9, ty: 10, label: "Walk to Golden-Hour Boathouse" });
  }

  world.bw_paradise_dorm = {
    name: "Paradisal Memory · Sunlit Dormitory of Borrowed Beds", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffe4ee", tint: "rgba(255, 192, 220, .20)",
    r: [[1, 5, 16, 2, "path"], [4, 2, 10, 8, "wood"]],
    props: [["sofa", 5, 3], ["sofa", 12, 3], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_dorm", "Madison", "Madison (Sunlit Dorm)", 9, 4, "bw-oneshot", ["The clock stays at 3:15 p.m. in here, bestie—endless golden afternoon naps whenever you want!"]),
      npc("bw_mem_quilt", null, "Matching Pink Quilt", 6, 5, "bw-oneshot", ["Two warm pastel quilts folded side by side."], { art: "table", verb: "Remember" }),
      npc("bw_mem_alarm", null, "Borrowed Alarm Clock", 12, 5, "bw-oneshot", ["Frozen at 3:15 p.m. in warm rose-gold sunlight."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 0, y: 6, to: "bw_paradise_sanctum", tx: 18, ty: 6, label: "Back to Forever Conservatory" },
      { x: 17, y: 6, to: "bw_paradise_printroom", tx: 1, ty: 6, label: "Enter Pink Gazette Print Room" },
    ],
  };

  world.bw_paradise_greenhouse = {
    name: "Paradisal Memory · Sugar-Blossom Greenhouse", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe2ec", tint: "rgba(255, 195, 220, .18)",
    r: [[1, 5, 16, 2, "path"], [6, 3, 6, 6, "gold"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["tree", 3, 9], ["tree", 14, 9], ["bench", 8, 8]],
    npcs: [
      npc("madison_greenhouse", "Madison", "Madison (Blossom Greenhouse)", 9, 4, "bw-oneshot", ["Every orchid in here smells like vanilla frosting and warm sunbeams, bestie!"]),
      npc("bw_mem_orchid", null, "Frosting-Dew Orchids", 6, 5, "bw-oneshot", ["Pastel pink blossoms sparkling with sweet dew."], { art: "table", verb: "Remember" }),
      npc("bw_mem_sunbeam", null, "Glass-Roof Sunbeam", 12, 5, "bw-oneshot", ["A warm pillar of rose-gold sunlight."], { art: "bench", verb: "Remember" }),
    ],
    doors: [
      { x: 17, y: 6, to: "bw_paradise_sanctum", tx: 1, ty: 6, label: "Back to Forever Conservatory" },
      { x: 0, y: 6, to: "bw_paradise_wellness", tx: 16, ty: 6, label: "Visit Sugar-Cookie Wellness Lounge" },
    ],
  };

  world.bw_paradise_belltower = {
    name: "Paradisal Memory · Rose-Gold Bell Tower", room: 1, w: 18, h: 12, base: "stone", bg: "#ffdae8", tint: "rgba(255, 180, 210, .20)",
    r: [[5, 3, 8, 6, "gold"], [8, 9, 2, 3, "path"]],
    props: [["lampost", 4, 3], ["lampost", 13, 3], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_belltower", "Madison", "Madison (Bell Tower)", 9, 5, "bw-oneshot", ["Pull the pink ribbon rope with me, bestie—the whole sky rings when we do!"]),
      npc("bw_mem_bellrope", null, "Pink-Ribbon Bell Rope", 6, 6, "bw-oneshot", ["Satin ribbons braided into the golden rope."], { art: "table", verb: "Remember" }),
      npc("bw_mem_belfry", null, "Golden Hour Belfry View", 12, 6, "bw-oneshot", ["The whole campus glowing soft pastel pink below."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_studio", tx: 9, ty: 1, label: "Back to WBRK 13.5 Booth" }],
  };

  world.bw_paradise_chapel = {
    name: "Paradisal Memory · Warm Weather Chapel", room: 1, w: 18, h: 12, base: "carpet", bg: "#ffe4f0", tint: "rgba(255, 190, 220, .20)",
    r: [[1, 5, 16, 2, "path"], [6, 2, 6, 8, "gold"]],
    props: [["bench", 4, 3], ["bench", 13, 3], ["bench", 4, 8], ["bench", 13, 8], ["lampost", 8, 2]],
    npcs: [
      npc("madison_chapel", "Madison", "Madison (Weather Chapel)", 9, 4, "bw-oneshot", ["100% chance of sunshine and besties forever—I checked the forecast myself!"]),
      npc("bw_mem_forecast", null, "Forever-Sunny Forecast", 6, 5, "bw-oneshot", ["Chalkboard reading: 72°F, warm breeze, besties forever."], { art: "table", verb: "Remember" }),
      npc("bw_mem_stained", null, "Stained-Glass Cupcake Window", 12, 5, "bw-oneshot", ["Rose and amber light painting pink stars on the floor."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_zerob", tx: 16, ty: 6, label: "Back to Frosted Room Zero-B" }],
  };

  world.bw_paradise_auditorium = {
    name: "Paradisal Memory · Grand Audition Stage", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdce8", tint: "rgba(255, 178, 212, .22)",
    r: [[3, 2, 12, 7, "carpet"], [8, 0, 2, 12, "path"]],
    props: [["lampost", 3, 2], ["lampost", 14, 2], ["lampost", 3, 9], ["lampost", 14, 9], ["bench", 5, 9], ["bench", 12, 9]],
    npcs: [
      npc("madison_auditorium", "Madison", "Madison (Center Stage)", 9, 5, "bw-oneshot", ["Take a bow, bestie! Every seat in the house is cheering just for us!"]),
      npc("bw_mem_ovation", null, "Standing Ovation Spotlight", 6, 5, "bw-oneshot", ["Warm golden light bathing center stage."], { art: "table", verb: "Remember" }),
      npc("bw_mem_script", null, "Bestie Script Folio", 12, 5, "bw-oneshot", ["Every scene ends happily ever after."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_sanctum", tx: 10, ty: 1, label: "Back to Forever Conservatory" },
      { x: 9, y: 0, to: "bw_paradise_gate", tx: 9, ty: 10, label: "Walk to Ceremonial Graduation Gate" },
    ],
  };

  world.bw_paradise_blizzard = {
    name: "Paradisal Memory · 1882 Warm Sugar Blizzard", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe8f2", tint: "rgba(255, 210, 232, .22)",
    r: [[1, 5, 16, 2, "path"], [5, 3, 8, 6, "stone"]],
    props: [["tree", 3, 2], ["tree", 14, 2], ["lampost", 5, 3], ["lampost", 12, 3], ["bench", 8, 8]],
    npcs: [
      npc("madison_blizzard", "Madison", "Madison (Sugar Blizzard)", 9, 4, "bw-oneshot", ["The 1882 blizzard is warm pink sugar-snow in here, bestie! Have some cocoa!"]),
      npc("bw_mem_snowdrift", null, "Confetti Snowdrift", 6, 5, "bw-oneshot", ["Warm pastel snowflakes that taste like vanilla icing."], { art: "table", verb: "Remember" }),
      npc("bw_mem_cocoa", null, "Two-Cup Cocoa Bench", 12, 5, "bw-oneshot", ["Steaming cocoa topped with pink marshmallows."], { art: "bench", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_vending", tx: 1, ty: 6, label: "Back to Golden Vending Courtyard" }],
  };

  world.bw_paradise_kiln = {
    name: "Paradisal Memory · Pastel South Kiln Studio", room: 1, w: 18, h: 12, base: "stone", bg: "#ffe0e8", tint: "rgba(255, 185, 205, .20)",
    r: [[8, 0, 2, 11, "path"], [4, 3, 10, 6, "wood"]],
    props: [["stove", 4, 3], ["stove", 13, 3], ["table", 5, 8], ["table", 12, 8]],
    npcs: [
      npc("madison_kiln", "Madison", "Madison (Kiln Studio)", 9, 5, "bw-oneshot", ["I glazed matching pink teacups for us in South Kiln—yours says BESTIE #1 in gold leaf!"]),
      npc("bw_mem_teacup", null, "Glazed Pink Teacup", 6, 6, "bw-oneshot", ["Warm ceramic gleaming with gold-leaf lettering."], { art: "table", verb: "Remember" }),
      npc("bw_mem_hearth", null, "Warm Kiln Hearth", 12, 6, "bw-oneshot", ["Soft rose-amber warmth humming peacefully."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 0, to: "bw_paradise_market", tx: 9, ty: 10, label: "Back to Cupcake Night Market" }],
  };

  world.bw_paradise_boathouse = {
    name: "Paradisal Memory · Golden-Hour Boathouse", room: 1, w: 18, h: 12, base: "wood", bg: "#ffdfe9", tint: "rgba(255, 190, 215, .20)",
    r: [[1, 1, 16, 4, "water"], [8, 5, 2, 7, "path"]],
    props: [["canoe", 5, 4], ["canoe", 12, 4], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_boathouse", "Madison", "Madison (Boathouse)", 9, 6, "bw-oneshot", ["Let's take the ribbon-tied rowboat out into the golden sunset, bestie!"]),
      npc("bw_mem_rowboat", null, "Ribbon-Tied Rowboat", 6, 6, "bw-oneshot", ["Moored with giant pink satin bows on calm water."], { art: "table", verb: "Remember" }),
      npc("bw_mem_oars", null, "Lantern Oar Rack", 12, 6, "bw-oneshot", ["Two carved oars hung with glowing pink lanterns."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 9, y: 11, to: "bw_paradise_lawn", tx: 9, ty: 1, label: "Back to 2.500-Inch Meadow" }],
  };

  world.bw_paradise_printroom = {
    name: "Paradisal Memory · Pink Gazette Print Room", room: 1, w: 18, h: 12, base: "wood", bg: "#ffe4ee", tint: "rgba(255, 185, 215, .20)",
    r: [[1, 5, 9, 2, "path"], [5, 3, 9, 6, "lino"]],
    props: [["typewriter", 6, 3], ["desk", 11, 3], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_printroom", "Madison", "Madison (Gazette Editor)", 9, 5, "bw-oneshot", ["Extra, extra! Front-page news: you and Madison are officially Best Friends of the Century!"]),
      npc("bw_mem_extra", null, "Front-Page Bestie Extra", 6, 6, "bw-oneshot", ["Printed in shimmering rose-gold ink."], { art: "table", verb: "Remember" }),
      npc("bw_mem_press", null, "Rose-Ink Printing Press", 12, 6, "bw-oneshot", ["Humming happily with pastel paper stacks."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 0, y: 6, to: "bw_paradise_dorm", tx: 16, ty: 6, label: "Back to Sunlit Dormitory" }],
  };

  world.bw_paradise_wellness = {
    name: "Paradisal Memory · Sugar-Cookie Wellness Lounge", room: 1, w: 18, h: 12, base: "lino", bg: "#ffe6f0", tint: "rgba(255, 195, 222, .20)",
    r: [[8, 5, 10, 2, "path"], [4, 3, 10, 6, "carpet"]],
    props: [["sofa", 5, 3], ["sofa", 12, 3], ["table", 8, 8], ["lampost", 4, 8], ["lampost", 13, 8]],
    npcs: [
      npc("madison_wellness", "Madison", "Madison (Wellness Lounge)", 9, 5, "bw-oneshot", ["I told Nurse Marlowe you're totally fine, bestie—and swapped all the saltines for frosted sugar cookies!"]),
      npc("bw_mem_cookiejar", null, "No-Crackers Cookie Jar", 6, 6, "bw-oneshot", ["Brimming with warm pink sugar cookies."], { art: "table", verb: "Remember" }),
      npc("bw_mem_chart", null, "Totally-Fine Chart", 12, 6, "bw-oneshot", ["Stamped TOTALLY FINE in pink glitter."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 17, y: 6, to: "bw_paradise_greenhouse", tx: 1, ty: 6, label: "Back to Sugar-Blossom Greenhouse" }],
  };

  world.bw_paradise_gate = {
    name: "Paradisal Memory · Ceremonial Graduation Gate", room: 1, w: 18, h: 12, base: "lawn", bg: "#ffe0ec", tint: "rgba(255, 185, 215, .22)",
    r: [[8, 0, 2, 12, "path"], [4, 3, 10, 6, "stone"]],
    props: [["lampost", 5, 2], ["lampost", 12, 2], ["lampost", 5, 9], ["lampost", 12, 9], ["tree", 2, 5], ["tree", 15, 5]],
    npcs: [
      npc("madison_gate", "Madison", "Madison (Graduation Gate)", 9, 5, "bw-oneshot", ["I brought two warm thermoses to the Ceremonial Gate—we already graduated into forever, bestie!"]),
      npc("bw_mem_gradcap", null, "Tassel-and-Ribbon Cap", 6, 6, "bw-oneshot", ["A mortarboard trailing a three-foot pink satin bow."], { art: "table", verb: "Remember" }),
      npc("bw_mem_diploma", null, "Forever Diploma Scroll", 12, 6, "bw-oneshot", ["Certified in gold leaf: Best Friends Forever."], { art: "table", verb: "Remember" }),
    ],
    doors: [
      { x: 9, y: 11, to: "bw_paradise_auditorium", tx: 9, ty: 1, label: "Back to Grand Audition Stage" },
      { x: 9, y: 0, to: "bw_paradise_horizon", tx: 10, ty: 11, label: "Step into Endless Afternoon Horizon" },
    ],
  };

  world.bw_paradise_horizon = {
    name: "Paradisal Memory · The Endless Afternoon Horizon", room: 1, w: 20, h: 13, base: "gold", bg: "#ffd6e6", tint: "rgba(255, 175, 215, .26)",
    r: [[3, 2, 14, 9, "lawn"], [6, 4, 8, 5, "gold"], [9, 9, 2, 4, "path"]],
    props: [["tree", 2, 2], ["tree", 17, 2], ["tree", 2, 10], ["tree", 17, 10], ["lampost", 6, 3], ["lampost", 13, 3], ["bench", 9, 4], ["bench", 10, 4]],
    npcs: [
      npc("madison_horizon", "Madison", "Madison Pryce (Heart of the Endless Afternoon)", 10, 6, "bw-oneshot", [
        "We made it all the way to the very edge of the memory, bestie. Look—the sun never goes down from here.",
        "Book One, page one, forever and ever. Just you and me, warm cupcakes, and a pink ribbon that never unties.",
      ]),
      npc("bw_mem_horizon", null, "The Golden Horizon Bench", 6, 6, "bw-oneshot", ["Warm sunlit timber overlooking an infinite pastel-gold sky."], { art: "bench", verb: "Remember" }),
      npc("bw_mem_bookone", null, "Book One's First Page", 14, 6, "bw-oneshot", ["Glowing softly in rose-gold light: the moment Madison saved your life and became your best friend forever."], { art: "table", verb: "Remember" }),
    ],
    doors: [{ x: 10, y: 12, to: "bw_paradise_gate", tx: 9, ty: 1, label: "Back to Ceremonial Gate" }],
  };
}
