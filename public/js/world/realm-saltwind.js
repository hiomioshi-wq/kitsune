// Saltwind Kitchen — Coastal Harbor Culinary Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });

const HARBOR_LOOK = (c, a, h = "#2a1e18") => ({ c, a, st: 4, sk: 2, h, e: "#234", f: "apron" });

function coastBuilding(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2e525c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e1d24"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#17323a";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a321a"; g.fillRect(dx - 12, y + h - 30, 24, 30); g.strokeRect(dx - 12, y + h - 30, 24, 30);
  g.fillStyle = "#ffdf8e"; g.fillRect(x + 12, top + 12, 14, 14); g.fillRect(x + w - 26, top + 12, 14, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,20,28,.9)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#d8f5f0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SALTWIND = {
  title: "Saltwind Kitchen",
  series: "saltwind-kitchen",
  start: ["sw_harbor", 18, 22],
  respawn: ["sw_kitchen", 9, 8],
  building: coastBuilding,
  deathWord: "Broths spilled",
  endStory: "orig-saltwind-kitchen-8",
  doneGoal: "The harbor bell buoy settles on calm low water. Pull up a chair at the Table for Two.",
  deathBy: npc("sw_death", "Chef Linnet", 0, 0, "", [], { look: HARBOR_LOOK("#35606e", "#fff0d6") }),
  deathLine: (n, t) => `${t} Broth count #${n + 1}. Sit by the stove and salt the kelp stock—nobody drowns on my harbor pier before tasting soup.`,
  intro: "Salt spray rises past the quay shutters. Inside the driftwood bistro, Chef Linnet stirs a cauldron timed strictly to the low-tide buoy.",
  ending: "You ring the kelp lantern over the Sea Glass Table. Six harbor skiffs drift home cleanly on the slack tide, steam trailing like warm paper banners.",
  scenes: {
    sw_harbor: {
      name: "Saltwind Quay · Harbor Promenade",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0e1920",
      tint: "rgba(100,210,220,.08)",
      monster: "clump",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Brine-Crab Cluster scrabbles out under the crab pots and pinches your ankle.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Saltwind Bistro", to: "sw_kitchen", c: "#34646c", roof: "#17333a" },
        { x: 15, y: 4, w: 8, h: 5, name: "Lighthouse Galley", to: "sw_lighthouse", c: "#5a4b38", roof: "#2b2218" },
        { x: 24, y: 4, w: 8, h: 5, name: "Kelp Dryhouse", to: "sw_kelp_cellar", c: "#2f5946", roof: "#142920" },
        { x: 5, y: 18, w: 8, h: 5, name: "Low-Tide Cold Room", to: "sw_cold_room", c: "#3c5064", roof: "#192633" },
        { x: 23, y: 18, w: 9, h: 5, name: "Bell Buoy Pierhouse", to: "sw_buoy_sanctum", c: "#5c2e38", roof: "#2c1319" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["canoe", 3, 21], ["bench", 18, 16]],
      npcs: [
        npc("sw_linnet", "Chef Linnet", 17, 14, "orig-saltwind-kitchen", [
          "The Tide won't simmer down until you taste all four harbor broths and settle the Sovereign Tide-Crab below the buoy.",
        ], { look: HARBOR_LOOK("#2f6874", "#ffefc4") }),
      ],
      doors: [],
    },
    sw_kitchen: {
      name: "Saltwind Bistro · Main Stove",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#151d20",
      props: [["stove", 3, 2], ["stove", 5, 2], ["table", 10, 4], ["table", 14, 4], ["fridge", 15, 2], ["plate", 7, 2]],
      npcs: [
        npc("sw_cook_rowan", "Sous-Chef Rowan", 6, 4, "orig-saltwind-kitchen-2", [
          "Table for Two never stays empty past sunset. Keep this heavy cast-iron skillet in case the crab pots wake up.",
        ], { giveWeapon: "saltwind_skillet", look: HARBOR_LOOK("#48645c", "#f6ebd4", "#4b3222") }),
        npc("sw_patron_milo", "Fisher Milo", 13, 6, "orig-saltwind-kitchen-4", [
          "Secret ingredient in low-tide broth: one drop of rainwater off the lighthouse rail.",
        ], { look: HARBOR_LOOK("#364e66", "#d8ecf4") }),
      ],
      doors: [],
    },
    sw_lighthouse: {
      name: "Lighthouse Galley · Top Watch",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#16191e",
      props: [["table", 8, 4], ["lampost", 3, 2], ["lampost", 13, 2], ["book", 11, 2], ["bench", 4, 7]],
      npcs: [
        npc("sw_keeper_ida", "Keeper Ida", 9, 5, "orig-saltwind-kitchen-3", [
          "From up here every foghorn sounds like a dinner bell across five inlets.",
        ], { look: HARBOR_LOOK("#685038", "#f7ecd2", "#8e8880") }),
      ],
      doors: [],
    },
    sw_kelp_cellar: {
      name: "Kelp Dryhouse & Lantern Shed",
      room: 1,
      w: 17,
      h: 10,
      base: "linoG",
      bg: "#0e1a16",
      props: [["rack", 3, 2], ["rack", 13, 2], ["table", 8, 5], ["plant", 5, 7], ["plant", 11, 7]],
      npcs: [
        npc("sw_kelp_weaver", "Orla of the Kelp", 8, 3, "orig-saltwind-kitchen-8", [
          "Sun-dried bull kelp glows warm emerald once you hang a wick inside the bladder.",
        ], { look: HARBOR_LOOK("#285948", "#d8f8e8") }),
      ],
      doors: [],
    },
    sw_cold_room: {
      name: "Low-Tide Cold Room · Shell Shelf",
      room: 1,
      w: 17,
      h: 10,
      base: "frost",
      bg: "#101820",
      props: [["fridge", 3, 2], ["fridge", 5, 2], ["tank", 13, 2], ["bench", 8, 6]],
      npcs: [
        npc("sw_recipe_scribe", "Larkin (Recipe Book)", 9, 4, "orig-saltwind-kitchen-4", [
          "Recipes written at ebb tide turn legible again only when the quay floorboards dry out.",
        ], { look: HARBOR_LOOK("#3e5872", "#e8f4fa") }),
      ],
      doors: [],
    },
    sw_buoy_sanctum: {
      name: "Bell Buoy Pierhouse · Sovereign Reef",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#140e14",
      tint: "rgba(95,215,215,.1)",
      props: [["kilnring", 4, 2], ["kilnring", 14, 2], ["canoe", 3, 7], ["monument", 15, 7]],
      npcs: [
        npc("sw_tide_boss_npc", "The Tide-Kettle Leviathan", 9, 4, "orig-saltwind-kitchen-5", [
          "Boiling barnacle shell rattling with seven copper soup spoons.",
        ], { art: "kilnring", verb: "Face", boss: "saltwind_tide_boss" }),
        npc("sw_last_table", "Chef Linnet (Pier)", 14, 5, "orig-saltwind-kitchen-6", [
          "Season the cauldron and set the Last Table on calm water.",
        ], { look: HARBOR_LOOK("#2f6874", "#ffefc4") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sw_q1", title: "Harbor Stock", who: "sw_linnet", goal: "Speak with Chef Linnet on Saltwind Quay.", say: "Before the fog swallows the pier, visit the Bistro stove and talk to Sous-Chef Rowan.", btn: "Visit the bistro", story: "orig-saltwind-kitchen" },
    { id: "sw_q2", title: "The Cast-Iron Skillet", who: "sw_cook_rowan", goal: "Claim Sous-Chef Rowan's skillet in Saltwind Bistro.", say: "Keep that seasoned skillet handy and check Keeper Ida in the Lighthouse Galley above the jetty.", btn: "Pack the skillet", story: "orig-saltwind-kitchen-2" },
    { id: "sw_q3", title: "Kelp & Lantern", who: "sw_kelp_weaver", goal: "Visit Orla in the Kelp Dryhouse on the east wharf.", say: "Take an amber kelp wick toward the Bell Buoy Pierhouse—something loud is boiling under the pier.", btn: "Carry the wick", story: "orig-saltwind-kitchen-8" },
    { id: "sw_q4", title: "Calm the Tide-Kettle", who: "sw_tide_boss_npc", goal: "Face the Tide-Kettle Leviathan inside Bell Buoy Pierhouse.", say: "Cool the boiling reef broth and claim the Sea Glass Seat for Saltwind Quay.", btn: "Calm the kettle", story: "orig-saltwind-kitchen-5" },
  ],
  relics: [
    { id: "r_sw_saltjar", s: "sw_harbor", x: 18, y: 12, name: "Flaked Pier Salt Jar", text: "Harvested from four tide pools that never dry completely.", story: "orig-saltwind-kitchen" },
    { id: "r_sw_menu", s: "sw_kitchen", x: 11, y: 7, name: "Table for Two Menu", text: "Lists today's chowder alongside yesterday's weather.", story: "orig-saltwind-kitchen-2" },
    { id: "r_sw_brassspoon", s: "sw_lighthouse", x: 8, y: 6, name: "Tarnished Taster Spoon", text: "Warm from checking lighthouse soup through eighty winters.", story: "orig-saltwind-kitchen-3" },
    { id: "r_sw_kelp_lamp", s: "sw_kelp_cellar", x: 9, y: 6, name: "Pressed Kelp Shade", text: "Glows pale green whenever coastal rain nears the harbor.", story: "orig-saltwind-kitchen-8" },
    { id: "r_sw_tide_note", s: "sw_cold_room", x: 12, y: 6, name: "Ebb-Tide Recipe Card", text: "Smudged blue ink that becomes sharp at low water.", story: "orig-saltwind-kitchen-4" },
    { id: "r_sw_seaglass_plate", s: "sw_buoy_sanctum", x: 13, y: 6, name: "Frosted Sea-Glass Plate", text: "Set gently on the quiet table after the last wave falls.", story: "orig-saltwind-kitchen-6" },
  ],
};
