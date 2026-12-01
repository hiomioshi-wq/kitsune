// Brassbird Express — Clockwork Feathers, Echo Carriages & Fog Stations
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const RAIL_LOOK = (c, a, h = "#2a2016") => ({ c, a, st: 6, sk: 2, h, e: "#211", f: "coat" });

function brassDepot(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#5a4224"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1d1408"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#8c652e";
  g.fillRect(x - 6, top - 10, w + 12, 14); g.strokeRect(x - 6, top - 10, w + 12, 14);
  g.fillStyle = "#ffe08a"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(24,16,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffedc0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const BRASSBIRD = {
  title: "Brassbird Express",
  series: "brassbird-express",
  start: ["bb_concourse", 18, 22],
  respawn: ["bb_engine_car", 9, 8],
  building: brassDepot,
  deathWord: "Punch-cards missed",
  endStory: "orig-brassbird-express-7",
  doneGoal: "Platform of Feathers stands sunlit and quiet. Ride whichever carriage takes your fancy.",
  deathBy: npc("bb_death", "Conductor Corvus", 0, 0, "", [], { look: RAIL_LOOK("#6b4a1e", "#ffe6a6") }),
  deathLine: (n, t) => `${t} Transfer punch #${n + 1}. Hold the brass handrail before stepping between moving carriages.`,
  intro: "Bronze gears hum along a floating viaduct in thick morning mist. The Brassbird whistles three clean thirds before leaving any platform behind.",
  ending: "You slip the Feather Ticket into Conductor Corvus's brass punch. The Express wings open along Platform Seven in bright copper morning.",
  scenes: {
    bb_concourse: {
      name: "Brassbird Grand Viaduct · Platform Seven",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#17120c",
      tint: "rgba(255,205,115,.08)",
      monster: "clump",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Mechanical Magpie clips a loose gear off your collar before flapping back to the signal gantry.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Engine's Song Cab", to: "bb_engine_car", c: "#664820", roof: "#9c7032" },
        { x: 15, y: 4, w: 8, h: 5, name: "Carriage of Echoes", to: "bb_echo_car", c: "#4e3e34", roof: "#785e4e" },
        { x: 24, y: 4, w: 8, h: 5, name: "Station in the Fog", to: "bb_fog_station", c: "#3b4852", roof: "#5b6e7d" },
        { x: 5, y: 18, w: 8, h: 5, name: "Brassbird's Nest Car", to: "bb_nest_car", c: "#5e4a2a", roof: "#8f713e" },
        { x: 23, y: 18, w: 9, h: 5, name: "Platform of Feathers", to: "bb_feathers_terminus", c: "#6b3826", roof: "#9e5438" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16], ["guard", 14, 12]],
      npcs: [
        npc("bb_corvus", "Conductor Corvus", 17, 14, "orig-brassbird-express", [
          "Boiler pressure holds steady as long as nobody forgets what music the engine whistles down the gorge.",
        ], { look: RAIL_LOOK("#6b4a1e", "#ffe6a6") }),
      ],
      doors: [],
    },
    bb_engine_car: {
      name: "Engine's Song Cab · Furnace Brass",
      room: 1,
      w: 18,
      h: 10,
      base: "kiln",
      bg: "#1c120a",
      props: [["fire", 3, 2], ["fire", 14, 2], ["desk", 8, 2], ["table", 11, 6]],
      npcs: [
        npc("bb_stoker_orin", "Engineer Stowe", 7, 4, "orig-brassbird-express", [
          "Clip this weighted brass whistle-saber to your belt—keeps errant steam birds respectful.",
        ], { giveWeapon: "brassbird_whistle_saber", look: RAIL_LOOK("#64421d", "#ffe3a2") }),
      ],
      doors: [],
    },
    bb_echo_car: {
      name: "The Carriage of Echoes",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#16110e",
      props: [["seat", 3, 3], ["seat", 6, 3], ["seat", 10, 3], ["seat", 13, 3], ["lampost", 2, 7]],
      npcs: [
        npc("bb_echo_collector", "Ticket-Master Rue", 8, 5, "orig-brassbird-express-2", [
          "Every seat keeps a faint half-sentence from passengers who alighted thirty years ago.",
        ], { look: RAIL_LOOK("#523a2c", "#f8e8c8") }),
      ],
      doors: [],
    },
    bb_fog_station: {
      name: "The Station in the Fog · Platform Bench",
      room: 1,
      w: 17,
      h: 10,
      base: "ash",
      bg: "#101418",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("bb_fog_porter", "Porter Fin", 8, 4, "orig-brassbird-express-3", [
          "No clock face on the brick wall—just a bell that rings when visibility hits twelve paces.",
        ], { look: RAIL_LOOK("#3e4e5c", "#e8f2fa") }),
      ],
      doors: [],
    },
    bb_nest_car: {
      name: "The Brassbird's Nest Car",
      room: 1,
      w: 17,
      h: 10,
      base: "gold",
      bg: "#18130a",
      props: [["kilnring", 8, 2], ["cabinet", 3, 2], ["cabinet", 13, 2], ["plant", 5, 7], ["plant", 11, 7]],
      npcs: [
        npc("bb_nest_mechanic", "Artificer Mirel", 8, 4, "orig-brassbird-express-5", [
          "Precious springs, copper pinions, and three hatchling sparrows forged out of pocket watches.",
        ], { look: RAIL_LOOK("#6e5422", "#ffefd0") }),
      ],
      doors: [],
    },
    bb_feathers_terminus: {
      name: "Platform of Feathers · Final Gantry",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#18100c",
      tint: "rgba(255,195,95,.1)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["fire", 4, 7], ["fire", 14, 7]],
      npcs: [
        npc("bb_boss_npc", "The Brasswing Conductor-Engine", 9, 4, "orig-brassbird-express-6", [
          "A locomotive phoenix made of riveted boiler plates and singing brass wings.",
        ], { art: "armor", verb: "Face", boss: "brassbird_conductor_boss" }),
        npc("bb_feather_clerk", "Conductor Corvus (Terminus)", 14, 6, "orig-brassbird-express-7", [
          "Once the pistons exhale cleanly, punch the last feather ticket for good.",
        ], { look: RAIL_LOOK("#6b4a1e", "#ffe6a6") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "bb_q1", title: "All Aboard Pier Seven", who: "bb_corvus", goal: "Report to Conductor Corvus on Brassbird Grand Viaduct.", say: "Step into the Engine's Song Cab so Engineer Stowe can issue a brass whistle-saber.", btn: "Check the firebox", story: "orig-brassbird-express" },
    { id: "bb_q2", title: "Whistle-Saber Issue", who: "bb_stoker_orin", goal: "Speak with Engineer Stowe in the Engine's Song Cab.", say: "Walk the Carriage of Echoes and the Brassbird's Nest Car to inspect the springs before entering the Terminus.", btn: "Pack the saber", story: "orig-brassbird-express-2" },
    { id: "bb_q3", title: "Watch-Spring Nest", who: "bb_nest_mechanic", goal: "Visit Artificer Mirel inside the Brassbird's Nest Car.", say: "Every pinion sings steady except on the Final Gantry. Head east to Platform of Feathers.", btn: "Tune the pinions", story: "orig-brassbird-express-5" },
    { id: "bb_q4", title: "Calm the Brasswing", who: "bb_boss_npc", goal: "Face the Brasswing Conductor-Engine on Platform of Feathers.", say: "Vented steam and settled feathers—land the express safely through the mist.", btn: "Sound the clear", story: "orig-brassbird-express-7" },
  ],
  relics: [
    { id: "r_bb_ticket_punch", s: "bb_concourse", x: 18, y: 12, name: "Crescent Brass Punch", text: "Punches small feather silhouettes into viaduct passes.", story: "orig-brassbird-express" },
    { id: "r_bb_coal_clinker", s: "bb_engine_car", x: 12, y: 6, name: "Singing Boiler Clinker", text: "Rings softly in A-major when tapped with a wrench.", story: "orig-brassbird-express" },
    { id: "r_bb_echo_spool", s: "bb_echo_car", x: 8, y: 6, name: "Velvet Bench Tag", text: "Carries half a lullaby from 1912.", story: "orig-brassbird-express-2" },
    { id: "r_bb_fog_bell", s: "bb_fog_station", x: 12, y: 6, name: "Platform Fog-Handbell", text: "Cut from heavy harbor bronze so voices don't lose each other.", story: "orig-brassbird-express-3" },
    { id: "r_bb_watch_sparrow", s: "bb_nest_car", x: 12, y: 6, name: "Clockwork Nest Sparrow", text: "Flutters once per hour toward sunlit rails.", story: "orig-brassbird-express-5" },
    { id: "r_bb_feather_ticket", s: "bb_feathers_terminus", x: 13, y: 4, name: "Golden Feather Pass", text: "Good for unlimited morning departures across any viaduct.", story: "orig-brassbird-express-7" },
  ],
};
