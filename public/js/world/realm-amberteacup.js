// Amber Umbrella & Teacup Foxes — 6 walkable scenes, 6 relics, 4 quests, 1 boss, and 1 weapon.
// Covers orig-amber-umbrella-club..2, orig-teacup-foxes..2, and orig-cedar-and-crow..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const AT_LOOK = (c, a, h = "#4a2c14") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function teacupArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#7a4e24"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#4e2e14";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd875"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(28,16,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8b0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const AMBERTEACUP = {
  title: "Amber Umbrella & Teacup Lane",
  series: "amber-teacup-club",
  start: ["at_lane", 19, 22],
  respawn: ["at_umbrella_club", 9, 8],
  building: teacupArt,
  deathWord: "Caught out in dry afternoon drizzle",
  endStory: "orig-cedar-and-crow-2",
  doneGoal: "Unfurl the dry-afternoon umbrella, climb the sugar-cube stair, and settle the Acorn Winter Rook.",
  deathBy: npc("at_death", "Club Secretary Pip-Amber", 0, 0, "orig-amber-umbrella-club", [], { look: AT_LOOK("#7a4e24", "#ffe8b0") }),
  deathLine: (n, t) => `${t} Tea #${n + 1}. Hold your umbrella steady before tiny foxes stack sugar cubes.`,
  intro: "A sunny cobble lane where amber umbrellas open strictly for dry afternoons and pocket-sized foxes climb sugar-cube stairs.",
  ending: "Cedar boughs shelter every acorn cache while pocket foxes curl neatly asleep inside porcelain saucers.",
  scenes: {
    at_lane: {
      name: "Amber Umbrella · Teacup Cobbles",
      w: 38, h: 26, base: "stone", bg: "#1c120a", tint: "rgba(255,216,117,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A runaway brass umbrella spoke spun down the alley.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [9, 15, 2, 5, "path"], [27, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Amber Umbrella Club", to: "at_umbrella_club", c: "#8a5620" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Dry Afternoon Loft", to: "at_dry_afternoon", c: "#784828" },
        { x: 26, y: 4, w: 8, h: 5, name: "Teacup Foxes Parlor", to: "at_teacup_parlor", c: "#6a3a42" },
        { x: 7, y: 18, w: 7, h: 5, name: "The Sugar-Cube Stair", to: "at_sugar_stair", c: "#5a4e3c" },
        { x: 25, y: 18, w: 7, h: 5, name: "Cedar & Crow Winter", to: "at_cedar_roost", c: "#2e4632" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("at_host", "Member Lin-Amber", 19, 14, "orig-amber-umbrella-club", [
          "Welcome to Amber Umbrella Lane—step north into Amber Umbrella Club first for our Sugar-Spoon Rapier.",
        ], { look: AT_LOOK("#8a5620", "#ffe8b0") }),
      ],
      doors: [],
    },
    at_umbrella_club: {
      name: "Amber Umbrella Club · Coatroom",
      room: 1, w: 18, h: 10, base: "wood", bg: "#20140a",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("at_steward", "Steward Bram-Amber", 7, 5, "orig-amber-umbrella-club", [
          "Take this Amber Rib-Rapier—opens polite afternoon shade over any sudden gust.",
        ], { giveWeapon: "at_amber_rapier", look: AT_LOOK("#8a5620", "#ffd875") }),
      ],
      doors: [],
    },
    at_dry_afternoon: {
      name: "The Dry Afternoon Terrace",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#1c120c",
      props: [["table", 8, 3], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("at_dry_guest", "Tea Guest Claire-AT", 8, 5, "orig-amber-umbrella-club-2", [
          "Only folks carrying dry amber parasols notice how warm November sunlight pools on the sill.",
        ], { look: AT_LOOK("#784828", "#ffe8b0") }),
      ],
      doors: [],
    },
    at_teacup_parlor: {
      name: "Teacup Foxes · Porcelain Shelf",
      room: 1, w: 17, h: 10, base: "marble", bg: "#1c1016",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("at_teacup_keeper", "Potter Mei-Teacup", 8, 5, "orig-teacup-foxes", [
          "Three teacup-sized foxes guard the chamomile tin—never whistle louder than a spoon clink.",
        ], { look: AT_LOOK("#6a3a42", "#ffd8e8") }),
      ],
      doors: [],
    },
    at_sugar_stair: {
      name: "The Sugar-Cube Stair Landing",
      room: 1, w: 17, h: 10, base: "white", bg: "#181410",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 6]],
      npcs: [
        npc("at_stair_fox", "Sugar-Stair Fox Pip", 8, 5, "orig-teacup-foxes-2", [
          "We stacked forty-two sugar cubes up to the top shelf just to inspect the good honey jar.",
        ], { look: AT_LOOK("#5a4e3c", "#ffe8b0") }),
      ],
      doors: [],
    },
    at_cedar_roost: {
      name: "Cedar & Crow · Acorn Winter",
      room: 1, w: 19, h: 11, base: "marble", bg: "#101a12",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("at_boss_npc", "The Acorn Winter Rook", 9, 4, "orig-cedar-and-crow-2", [
          "A cedar-crowned winter crow hoarding golden acorns high above Teacup Cobbles.",
        ], { art: "monument", verb: "Share Acorn", boss: "at_acorn_crow" }),
        npc("at_end_lin", "Lin-Cedar", 14, 6, "orig-cedar-and-crow", [
          "Every teacup fox and cedar crow shares the sunny windowsill calmly together.",
        ], { look: AT_LOOK("#2e4632", "#d8ffe8") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "at_q1", title: "Dry Afternoon Shade", who: "at_host", goal: "Meet Member Lin in Teacup Cobbles.", say: "Claim the Amber Rapier north and visit The Dry Afternoon Terrace.", btn: "Open parasol", story: "orig-amber-umbrella-club" },
    { id: "at_q2", title: "Teacup Foxes", who: "at_teacup_keeper", goal: "Visit Teacup Foxes Parlor northeast.", say: "Climb The Sugar-Cube Stair southwest before meeting Cedar & Crow.", btn: "Clink spoon", story: "orig-teacup-foxes" },
    { id: "at_q3", title: "The Sugar-Cube Climb", who: "at_stair_fox", goal: "Greet Sugar-Stair Fox Pip.", say: "Walk east into Cedar & Crow Winter with a pocket acorn.", btn: "Step lightly", story: "orig-teacup-foxes-2" },
    { id: "at_q4", title: "Acorn Winter", who: "at_boss_npc", goal: "Calm The Acorn Winter Rook in Cedar & Crow Winter.", say: "Share the winter acorn hoard fairly so every shelf settles.", btn: "Toss acorn", story: "orig-cedar-and-crow-2" },
  ],
  relics: [
    { id: "r_at_rib", s: "at_lane", x: 19, y: 12, name: "Amber Umbrella Rib", text: "Glows warm honey even under grey cloud.", story: "orig-amber-umbrella-club" },
    { id: "r_at_sun", s: "at_dry_afternoon", x: 12, y: 6, name: "Dry Afternoon Token", text: "Always marks three o'clock on sunny porches.", story: "orig-amber-umbrella-club-2" },
    { id: "r_at_cup", s: "at_teacup_parlor", x: 12, y: 6, name: "Porcelain Fox Saucer", text: "Fits one very small sleeping fox tail.", story: "orig-teacup-foxes" },
    { id: "r_at_cube", s: "at_sugar_stair", x: 12, y: 6, name: "Crystallized Sugar Step", text: "Never melts inside warm tea mist.", story: "orig-teacup-foxes-2" },
    { id: "r_at_twig", s: "at_cedar_roost", x: 5, y: 6, name: "Cedar Roost Twig", text: "Smells crisp as winter needles.", story: "orig-cedar-and-crow" },
    { id: "r_at_acorn", s: "at_cedar_roost", x: 13, y: 4, name: "Gilded Winter Acorn", text: "Shared peacefully between crow and fox.", story: "orig-cedar-and-crow-2" },
  ],
};
