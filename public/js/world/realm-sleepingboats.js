// Harbor of Sleeping Boats — 6 walkable scenes covering orig-harbor-of-sleeping-boats..5
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SB_LOOK = (c, a, h = "#1d3852") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function harborArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#244c64"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e2230"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#132a3c";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#92e8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,24,36,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#d8f5ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SLEEPINGBOATS = {
  title: "Harbor of Sleeping Boats",
  series: "sleeping-boats",
  start: ["sb_quay", 18, 22],
  respawn: ["sb_skiff", 9, 8],
  building: harborArt,
  deathWord: "Drifted beyond the breakwater",
  endStory: "orig-harbor-of-sleeping-boats-5",
  doneGoal: "Return the pearl clapper to the quiet buoy and guide the sleeping fleet toward Dawn Shore.",
  deathBy: npc("sb_death", "Harbor Undercab", 0, 0, "orig-harbor-of-sleeping-boats-3", [], { look: SB_LOOK("#244c64", "#92e8ff") }),
  deathLine: (n, t) => `${t} Tide #${n + 1}. Keep one lantern hung off the stern rail at low water.`,
  intro: "Dozing wooden hulls rocking softly under buoy bells as Nessa charts a shared dawn channel.",
  ending: "A gentle east wind fills thirty sleepy canvas sails at once as the fleet glides out toward Dawn Shore.",
  scenes: {
    sb_quay: {
      name: "Sleeping Boats · Night Watch Quay",
      w: 36, h: 26, base: "sand", bg: "#0c1826", tint: "rgba(146,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A barnacle-crusted tidal crab snaps at your anchor rope.",
      r: [[2, 13, 32, 3, "path"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Restless Skiff Slip", to: "sb_skiff", c: "#2b546c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Nameless Hull Mooring", to: "sb_nameless", c: "#344e68" },
        { x: 24, y: 4, w: 8, h: 5, name: "Quiet Buoy Reef", to: "sb_buoy", c: "#244c64" },
        { x: 5, y: 18, w: 8, h: 5, name: "Drifting Lantern Channel", to: "sb_wake", c: "#285858" },
        { x: 23, y: 18, w: 9, h: 5, name: "Dream Shore Headland", to: "sb_dreamshore", c: "#1e3a58" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["canoe", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("sb_nessa", "Nessa of the Night Watch", 17, 14, "orig-harbor-of-sleeping-boats", [
          "That white skiff north of the pier won't fall asleep until we redraw the silted channel.",
        ], { look: SB_LOOK("#244c64", "#ffe8b0") }),
      ],
      doors: [],
    },
    sb_skiff: {
      name: "Restless Skiff Slip · Old Channel Chart",
      room: 1, w: 18, h: 10, base: "wood", bg: "#101e2c",
      props: [["canoe", 3, 2], ["desk", 8, 2], ["bench", 4, 7]],
      npcs: [
        npc("sb_skiff_watch", "Channel Pilot Rowan", 7, 5, "orig-harbor-of-sleeping-boats", [
          "Carry this Buoy Clapper Baton—you'll need it when meeting the crab guarding Quiet Buoy.",
        ], { giveWeapon: "sb_buoy_clapper", look: SB_LOOK("#2b546c", "#92e8ff") }),
      ],
      doors: [],
    },
    sb_nameless: {
      name: "Nameless Boat Mooring · Stern Registry",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0e1a28",
      props: [["canoe", 3, 2], ["cabinet", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sb_nameless_keeper", "Hull-Namer Soren", 8, 5, "orig-harbor-of-sleeping-boats-2", [
          "It drifted in past the seawall alone—every dock board here stayed awake until we painted a gentle name on its bow.",
        ], { look: SB_LOOK("#344e68", "#ffe8b0") }),
      ],
      doors: [],
    },
    sb_buoy: {
      name: "Quiet Buoy Reef · Pearl Clapper Pool",
      room: 1, w: 17, h: 10, base: "stone", bg: "#0b1824",
      props: [["monument", 8, 2], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("sb_buoy_tech", "Buoy Keeper Kestrel", 8, 5, "orig-harbor-of-sleeping-boats-3", [
          "That giant tide-crab tucked the harbor's brass bell tongue right under its shell thinking it grew a pearl!",
        ], { look: SB_LOOK("#244c64", "#ffdfc0") }),
      ],
      doors: [],
    },
    sb_wake: {
      name: "Drifting Lantern Channel · Mid-Harbor",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0a1c22",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sb_wake_guide", "Lantern Wake Guide", 8, 5, "orig-harbor-of-sleeping-boats-4", [
          "Line every floating wick evenly along the sandbar so no sleepy dinghy wakes up grounded.",
        ], { look: SB_LOOK("#285858", "#d8ffe8") }),
      ],
      doors: [],
    },
    sb_dreamshore: {
      name: "Dream Shore Headland · Dawn Anchorage",
      room: 1, w: 19, h: 11, base: "sand", bg: "#0c1426",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["canoe", 14, 7]],
      npcs: [
        npc("sb_boss_npc", "The Pearl-Hoard Crab", 9, 4, "orig-harbor-of-sleeping-boats-3", [
          "An armored harbor colossus snapping brass buoy clappers beside Dawn Headland.",
        ], { art: "monument", verb: "Reclaim", boss: "sb_pearl_crab" }),
        npc("sb_nessa_end", "Nessa at Sunrise Sail", 14, 6, "orig-harbor-of-sleeping-boats-5", [
          "Listen to the harbor buoy chime—one soft morning breeze sends every boat home together.",
        ], { look: SB_LOOK("#1e3a58", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sb_q1", title: "The Restless Skiff", who: "sb_nessa", goal: "Meet Nessa on the Night Watch Quay.", say: "Step into Restless Skiff Slip and equip the Buoy Clapper Baton.", btn: "Take harbor log", story: "orig-harbor-of-sleeping-boats" },
    { id: "sb_q2", title: "Boat With No Name", who: "sb_nameless_keeper", goal: "Sign the Stern Registry at Nameless Hull Mooring.", say: "Check Quiet Buoy Reef next to track down the missing bronze tongue.", btn: "Paint name", story: "orig-harbor-of-sleeping-boats-2" },
    { id: "sb_q3", title: "The Lantern Wake", who: "sb_wake_guide", goal: "Align the Drifting Lantern Channel.", say: "Sail east to Dream Shore Headland to recover the pearl clapper.", btn: "Trim lanterns", story: "orig-harbor-of-sleeping-boats-4" },
    { id: "sb_q4", title: "The Morning Sail", who: "sb_boss_npc", goal: "Defeat the Pearl-Hoard Crab at Dream Shore Headland.", say: "Return the clapper to Quiet Buoy so the whole sleepy harbor catches the morning breeze.", btn: "Lead the fleet", story: "orig-harbor-of-sleeping-boats-5" },
  ],
  relics: [
    { id: "r_sb_chart", s: "sb_quay", x: 18, y: 12, name: "Restless Channel Sketch", text: "Drawn beside low tide markers along the stone quay.", story: "orig-harbor-of-sleeping-boats" },
    { id: "r_sb_oar", s: "sb_skiff", x: 12, y: 6, name: "Cedar Night-Watch Oar", text: "Dipped silently to let wooden hulls keep sleeping.", story: "orig-harbor-of-sleeping-boats" },
    { id: "r_sb_nameplate", s: "sb_nameless", x: 12, y: 6, name: "Freshly Carved Bow Plate", text: "Reads WELCOME BACK in pale salt oak.", story: "orig-harbor-of-sleeping-boats-2" },
    { id: "r_sb_pearlbell", s: "sb_buoy", x: 12, y: 6, name: "Harbor Pearl Clapper", text: "Hummed cleanly under a silver carapace for weeks.", story: "orig-harbor-of-sleeping-boats-3" },
    { id: "r_sb_wick", s: "sb_wake", x: 12, y: 6, name: "Floating Channel Lantern", text: "Points the safest bend past Moonwake Shoal.", story: "orig-harbor-of-sleeping-boats-4" },
    { id: "r_sb_pennant", s: "sb_dreamshore", x: 13, y: 4, name: "Dream Shore Dawn Pennant", text: "Catches the first pink wind before sunrise.", story: "orig-harbor-of-sleeping-boats-5" },
  ],
};
