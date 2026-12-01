// Moon Repair Club — Crater Choir, Borrowed Tide & Moonseed Post Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const MOON_LOOK = (c, a, h = "#1d2238") => ({ c, a, st: 4, sk: 2, h, e: "#232", f: "coat" });

function workshopArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2a3556"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#101628"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#141d34";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#52321e"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#dfefff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,18,36,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#eaf4ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const MOONREPAIR = {
  title: "Moon Repair Club",
  series: "moon-repair-club",
  start: ["mrc_plaza", 18, 22],
  respawn: ["mrc_stitchloft", 9, 8],
  building: workshopArt,
  deathWord: "Thread snapped mid-seam",
  endStory: "orig-moon-repair-club-11",
  doneGoal: "Every crescent crack is darning-stitched cleanly and the Moonseed Postbox sends silver letters down.",
  deathBy: npc("mrc_death", "Club President Maren", 0, 0, "", [], { look: MOON_LOOK("#2f3e66", "#dfefff") }),
  deathLine: (n, t) => `${t} Stitch #${n + 1}. Wax the silver thread twice before climbing near the crater lip.`,
  intro: "Six club members meet on Thursday evenings in silver thimbles to patch chipped craters, sagging tides, and torn crescent rims.",
  ending: "You knot the final moon-gold thread at the Crater Postbox. Every crescent shines round and steady over Hollow Pine.",
  scenes: {
    mrc_plaza: {
      name: "Moonlight Club Yard · Seamstress Deck",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0a1020",
      tint: "rgba(195,220,255,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "An Unspun Shadow Seam curls off a torn crater edge and pulls your spool loose.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Sky-Stitch Studio", to: "mrc_stitchloft", c: "#2f406a", roof: "#141d34" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Crater Choir", to: "mrc_craterchoir", c: "#453a68", roof: "#1e1730" },
        { x: 24, y: 4, w: 8, h: 5, name: "Borrowed Tide Vat", to: "mrc_tidetank", c: "#2a4e5e", roof: "#12242c" },
        { x: 5, y: 18, w: 8, h: 5, name: "The Lunar Garden", to: "mrc_lunargarden", c: "#2d5246", roof: "#132620" },
        { x: 23, y: 18, w: 9, h: 5, name: "Moonseed Postbox", to: "mrc_craterpost", c: "#3c425e", roof: "#181c2c" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("mrc_maren", "President Maren-Moon", 17, 14, "orig-moon-repair-club", [
          "Tonight's eclipse left a hairline crack across the third crater. Check Sky-Stitch Studio for a waxed moon-needle blade.",
        ], { look: MOON_LOOK("#2f3e66", "#dfefff") }),
      ],
      doors: [],
    },
    mrc_stitchloft: {
      name: "Sky-Stitch Studio · Wax & Spools",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#0e1526",
      props: [["desk", 8, 2], ["shelf", 3, 2], ["shelf", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("mrc_weaver_ren", "Seamster Ren-Lunar", 7, 4, "orig-moon-repair-club-3", [
          "Clip this silver moon-repair darning blade to your cuff—cuts loose shadow seams clean in one stroke.",
        ], { giveWeapon: "moonrepair_needle_blade", look: MOON_LOOK("#384a70", "#e8f2ff") }),
      ],
      doors: [],
    },
    mrc_craterchoir: {
      name: "The Crater Choir · Acoustic Basin",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#121022",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 3, 6], ["lampost", 13, 6]],
      npcs: [
        npc("mrc_cantor_faye", "Choirmaster Faye", 8, 4, "orig-moon-repair-club-2", [
          "Every repaired crater holds three clear notes of hummed moonlight until dawn.",
        ], { look: MOON_LOOK("#4c3c72", "#f0e4ff") }),
      ],
      doors: [],
    },
    mrc_tidetank: {
      name: "Borrowed Tide Vat · Waxed Gauges",
      room: 1,
      w: 17,
      h: 10,
      base: "lino",
      bg: "#0c1922",
      props: [["screen", 4, 2], ["screen", 12, 2], ["table", 8, 3], ["bench", 4, 7]],
      npcs: [
        npc("mrc_gauger_pip", "Tide-Keeper Arlo", 8, 5, "orig-moon-repair-club-4", [
          "Two thimbles of borrowed sea-tide keep the smallest moon balanced while its daylight patch dries.",
        ], { look: MOON_LOOK("#2f5866", "#d8f6ff") }),
      ],
      doors: [],
    },
    mrc_lunargarden: {
      name: "The Lunar Garden · Quiet Side",
      room: 1,
      w: 17,
      h: 10,
      base: "moss",
      bg: "#0d1a16",
      props: [["plant", 3, 2], ["plant", 13, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("mrc_gardener_tamsin", "Seedkeeper Tamsin", 8, 4, "orig-moon-repair-club-8", [
          "Silver clover roots stitch crater dust better than mortar—pluck a sprig before crossing to the Postbox.",
        ], { look: MOON_LOOK("#32584c", "#dcfff0") }),
      ],
      doors: [],
    },
    mrc_craterpost: {
      name: "Crater Postbox · Waxed Ridge",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0a0e1b",
      tint: "rgba(195,220,255,.1)",
      props: [["statue", 9, 2], ["lampost", 3, 2], ["lampost", 15, 2], ["table", 4, 7]],
      npcs: [
        npc("mrc_boss_npc", "The Unstitched Shadow", 9, 4, "orig-moon-repair-club-7", [
          "A billowing patch of frayed eclipse-velvet unravelling the Moonseed Postbox from the quiet side.",
        ], { art: "statue", verb: "Face", boss: "moonrepair_crater_boss" }),
        npc("mrc_post_maren", "President Maren (Post)", 14, 6, "orig-moon-repair-club-11", [
          "Drop the Moonseed Post letters in once the last shadow seam lies flat.",
        ], { look: MOON_LOOK("#2f3e66", "#dfefff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "mrc_q1", title: "A Stitch in the Sky", who: "mrc_maren", goal: "Greet President Maren-Moon in the Moonlight Club Yard.", say: "Step into Sky-Stitch Studio first to claim your moon-needle blade from Seamster Ren-Lunar.", btn: "Thread thimble", story: "orig-moon-repair-club" },
    { id: "mrc_q2", title: "Tide Balance Check", who: "mrc_gauger_pip", goal: "Inspect the Borrowed Tide Vat with Tide-Keeper Arlo.", say: "Visit the Lunar Garden to pick silver clover before crossing to the Moonseed Postbox.", btn: "Balance tide", story: "orig-moon-repair-club-4" },
    { id: "mrc_q3", title: "Rooting the Quiet Side", who: "mrc_gardener_tamsin", goal: "Meet Seedkeeper Tamsin in the Lunar Garden.", say: "Cross east to the Crater Postbox and mend the Unstitched Shadow.", btn: "Take moonseed", story: "orig-moon-repair-club-9" },
    { id: "mrc_q4", title: "The Moonseed Post", who: "mrc_boss_npc", goal: "Subdue the Unstitched Shadow at Moonseed Postbox.", say: "Knot the final thread and post the bright silver letters back to earth.", btn: "Seal postbox", story: "orig-moon-repair-club-11" },
  ],
  relics: [
    { id: "r_mrc_thimble", s: "mrc_plaza", x: 18, y: 12, name: "Hallmarked Silver Thimble", text: "Stamped THURSDAY CLUB · MOON SECTION 3.", story: "orig-moon-repair-club" },
    { id: "r_mrc_spool", s: "mrc_stitchloft", x: 12, y: 6, name: "Waxed Crescent Spool", text: "Spun from spider-silk that reflects porch light from forty leagues.", story: "orig-moon-repair-club-3" },
    { id: "r_mrc_tuning", s: "mrc_craterchoir", x: 12, y: 6, name: "Crater Choir Tuning Fork", text: "Hums softly when held near open bedroom curtains.", story: "orig-moon-repair-club-2" },
    { id: "r_mrc_vial", s: "mrc_tidetank", x: 12, y: 6, name: "Borrowed Tide Flask", text: "Rises and ebbs silently on a teak desk.", story: "orig-moon-repair-club-6" },
    { id: "r_mrc_clover", s: "mrc_lunargarden", x: 12, y: 6, name: "Pressed Moonseed Leaf", text: "Rooted in pale basalt dust along the quiet side.", story: "orig-moon-repair-club-8" },
    { id: "r_mrc_stamp", s: "mrc_craterpost", x: 13, y: 4, name: "Lunar Wax Signet", text: "Leaves the crater's true name beside every stamped envelope.", story: "orig-moon-repair-club-10" },
  ],
};
