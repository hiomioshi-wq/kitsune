// Mountain Tea Line — Last Carriage, Kettle Stop & Station of Mists Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const TEA_LOOK = (c, a, h = "#2a2016") => ({ c, a, st: 4, sk: 2, h, e: "#232", f: "coat" });

function depotArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#3c5446"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#141f18"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1b2b22";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a321e"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffe5a8"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(18,26,22,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#f4ffe8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const MOUNTAINTEALINE = {
  title: "Mountain Tea Line",
  series: "mountain-tea-line",
  start: ["mtl_platform", 18, 22],
  respawn: ["mtl_lastcarriage", 9, 8],
  building: depotArt,
  deathWord: "Missed the mountain flag-stop",
  endStory: "orig-mountain-tea-line-10",
  doneGoal: "Kettle whistles echo safely through the cedar pass while porcelain teacups arrive warm.",
  deathBy: npc("mtl_death", "Conductor Sora-Tea", 0, 0, "", [], { look: TEA_LOOK("#385446", "#f4ffe8") }),
  deathLine: (n, t) => `${t} Departure #${n + 1}. Keep your teacup lid latched—the mountain switchbacks climb through thick white cloud.`,
  intro: "Green-lacquered railway cars wind up pine switchbacks stopping only where someone hangs a clean cloth beside a simmering kettle.",
  ending: "You sound the final porcelain whistle above the Station of Mists. Steam curls off every roof tile across Hollow Pine.",
  scenes: {
    mtl_platform: {
      name: "Kettle Siding Platform · Ridge Track",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#101a16",
      tint: "rgba(210,255,220,.07)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Frost-Draft Gust rattles down the telegraph wires and chills your thermos flat.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "The Last Carriage", to: "mtl_lastcarriage", c: "#345646", roof: "#182b22" },
        { x: 15, y: 4, w: 8, h: 5, name: "Kettle Water Tank", to: "mtl_kettlestop", c: "#664832", roof: "#2c1e14" },
        { x: 24, y: 4, w: 8, h: 5, name: "The Quiet Car", to: "mtl_quietcar", c: "#3c4b62", roof: "#19202c" },
        { x: 5, y: 18, w: 8, h: 5, name: "Station of Mists", to: "mtl_mists", c: "#4e5c4a", roof: "#20281e" },
        { x: 23, y: 18, w: 9, h: 5, name: "Tea-Steam Engine", to: "mtl_engine", c: "#68362c", roof: "#2c1612" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["tree", 3, 21], ["bench", 18, 16]],
      npcs: [
        npc("mtl_station_hana", "Stationmistress Hana", 17, 14, "orig-mountain-tea-line", [
          "Before climbing into the mist switchbacks, step inside the Last Carriage and borrow the insulated kettle lance.",
        ], { look: TEA_LOOK("#385446", "#f4ffe8") }),
      ],
      doors: [],
    },
    mtl_lastcarriage: {
      name: "The Last Carriage · Window Tables",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#141d18",
      props: [["table", 4, 2], ["table", 13, 2], ["stove", 8, 2], ["bench", 4, 7]],
      npcs: [
        npc("mtl_steward_ken", "Tea Steward Kenji", 7, 4, "orig-mountain-tea-line-2", [
          "Take this copper-banded kettle spear—steams clear through whiteout snow without cooling a single degree.",
        ], { giveWeapon: "tealine_kettle_spear", look: TEA_LOOK("#52402c", "#ffe8c0") }),
      ],
      doors: [],
    },
    mtl_kettlestop: {
      name: "Kettle Stop · Spring Well",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#191512",
      props: [["stove", 8, 2], ["table", 4, 3], ["table", 12, 3], ["lampost", 3, 7]],
      npcs: [
        npc("mtl_snowman_maker", "Firebox Tender Maki", 8, 5, "orig-mountain-tea-line-4", [
          "The warm snowman beside the water tower isn't stuffed with straw—he's holding two baked oolong tins under his coat.",
        ], { look: TEA_LOOK("#644632", "#ffe5b8") }),
      ],
      doors: [],
    },
    mtl_quietcar: {
      name: "The Quiet Car · Library Booths",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#111622",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("mtl_passenger_lin", "Reader Lin-Cloud", 8, 4, "orig-mountain-tea-line-6", [
          "Between tunnels four and five, passengers leave snowbound letters folded neatly inside empty tea saucers.",
        ], { look: TEA_LOOK("#3a4c66", "#e4f0ff") }),
      ],
      doors: [],
    },
    mtl_mists: {
      name: "Station of Mists · Timber Porch",
      room: 1,
      w: 17,
      h: 10,
      base: "moss",
      bg: "#131915",
      props: [["bench", 4, 2], ["bench", 12, 2], ["lampost", 3, 7], ["lampost", 13, 7]],
      npcs: [
        npc("mtl_herbalist_mei", "Herbalist Mei", 8, 4, "orig-mountain-tea-line-9", [
          "Tie the cedar sachet to your satchel before walking out toward the Tea-Steam Engine.",
        ], { look: TEA_LOOK("#425846", "#d8ffe8") }),
      ],
      doors: [],
    },
    mtl_engine: {
      name: "Tea-Steam Engine · Summit Turnaround",
      room: 1,
      w: 19,
      h: 11,
      base: "kiln",
      bg: "#1c100e",
      tint: "rgba(255,216,140,.09)",
      props: [["stove", 9, 2], ["tower", 3, 2], ["tower", 15, 2], ["table", 4, 7]],
      npcs: [
        npc("mtl_boss_npc", "The Mistbound Conductor", 9, 4, "orig-mountain-tea-line-8", [
          "A towering whistle-shrouded locomotive spirit guarding the summit switch-lever in swirling steam.",
        ], { art: "stove", verb: "Face", boss: "tealine_conductor_boss" }),
        npc("mtl_summit_hana", "Conductor Sora-Tea (Cab)", 14, 6, "orig-mountain-tea-line-10", [
          "Sound the brass tea-whistle once the boiler needle settles back in the green.",
        ], { look: TEA_LOOK("#385446", "#f4ffe8") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "mtl_q1", title: "All Aboard for Oolong", who: "mtl_station_hana", goal: "Meet Stationmistress Hana on the Kettle Siding Platform.", say: "Step into the Last Carriage first so Tea Steward Kenji can issue your kettle spear.", btn: "Punch ticket", story: "orig-mountain-tea-line" },
    { id: "mtl_q2", title: "Warm Snowman's Brew", who: "mtl_snowman_maker", goal: "Check the firebox with Firebox Tender Maki at Kettle Water Tank.", say: "Read the folded postcards inside the Quiet Car and pick up cedar leaves at Station of Mists.", btn: "Steep kettle", story: "orig-mountain-tea-line-4" },
    { id: "mtl_q3", title: "Letters in the Saucer", who: "mtl_passenger_lin", goal: "Speak with Reader Lin-Cloud in the Quiet Car.", say: "Now cross south to the Tea-Steam Engine and calm the summit whistle.", btn: "Read saucer note", story: "orig-mountain-tea-line-7" },
    { id: "mtl_q4", title: "The Last Whistle", who: "mtl_boss_npc", goal: "Face the Mistbound Conductor at the Tea-Steam Engine.", say: "Cool the summit steam manifold and bring the final whistle softly home.", btn: "Sound whistle", story: "orig-mountain-tea-line-10" },
  ],
  relics: [
    { id: "r_mtl_ticket", s: "mtl_platform", x: 18, y: 12, name: "Notched Cedar Rail Ticket", text: "Stamped FLAG STOP BY HANGING KETTLES ONLY.", story: "orig-mountain-tea-line" },
    { id: "r_mtl_teacup", s: "mtl_lastcarriage", x: 12, y: 6, name: "Echo-Glazed Teacup", text: "Keeps green tea steaming through twenty minutes of snowfall.", story: "orig-mountain-tea-line-5" },
    { id: "r_mtl_charcoal", s: "mtl_kettlestop", x: 12, y: 6, name: "Pressed Pinecone Briquette", text: "Burns clean with the scent of cedar needles.", story: "orig-mountain-tea-line-3" },
    { id: "r_mtl_letter", s: "mtl_quietcar", x: 12, y: 6, name: "Saucer-Folded Letter", text: "Addressed simply TO WHOEVER TAKES WINDOW 4.", story: "orig-mountain-tea-line-7" },
    { id: "r_mtl_belltag", s: "mtl_mists", x: 12, y: 6, name: "Cloud-Pass Sachet", text: "Woven from mountain sage and linen string.", story: "orig-mountain-tea-line-9" },
    { id: "r_mtl_whistle", s: "mtl_engine", x: 13, y: 4, name: "Porcelain Cab Whistle", text: "Sounds a gentle fifth note across foggy ridges.", story: "orig-mountain-tea-line-10" },
  ],
};
